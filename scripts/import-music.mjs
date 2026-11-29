import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { parseBuffer } from "music-metadata";
import sharp from "sharp";

const root = fileURLToPath(new URL("../", import.meta.url));
const inbox = join(root, "music-import");
const catalogPath = join(root, "data/music-tracks.json");
const bucket = "neil-music";
const publicBase = "https://pub-310c4716cfa349e883e267dd989c95a3.r2.dev/";
const dryRun = process.argv.includes("--dry-run");
const deployChanged = process.argv.includes("--deploy");
const watch = process.argv.includes("--watch");
const compare = (value = "") => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const bareTitle = (value = "") => value.replace(/\s*\(\s*s\s*\+\s*r\s*\)\s*$/i, "").trim();
const excluded = (value = "") => /\bbass[\s_-]*boost(?:ed)?\b/i.test(value);
const artists = (value) => /\bjackboys\b/i.test(value) ? ["JACKBOYS"] : value.split(/\s*[&,]\s*/).filter(Boolean);
const albumKey = (value) => compare(value).replace(/\s+-\s+single$/, "");
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const timeout = () => ({ signal: AbortSignal.timeout(20000) });

function runGit(args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn("git", args, { cwd: root, stdio: "inherit" });
    child.once("error", rejectRun);
    child.once("close", (code) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`git ${args[0]} failed with exit code ${code}`));
    });
  });
}

async function publishCatalog(artPaths) {
  const staged = await new Promise((resolveDiff, rejectDiff) => {
    const child = spawn("git", ["diff", "--cached", "--name-only"], { cwd: root, stdio: ["ignore", "pipe", "inherit"] });
    let output = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => { output += chunk; });
    child.once("error", rejectDiff);
    child.once("close", (code) => {
      if (code === 0) resolveDiff(output.trim());
      else rejectDiff(new Error("Unable to inspect staged Git changes."));
    });
  });
  const allowed = staged.split(/\r?\n/).filter(Boolean);
  if (allowed.some((file) => file !== "data/music-tracks.json" && !/^public\/assets\/art-[^/]+\.jpg$/.test(file))) {
    throw new Error("The Git index contains staged changes outside the music catalog and album art. Commit or unstage them, then rerun the importer.");
  }
  const paths = ["data/music-tracks.json", ...(artPaths ?? [])];
  if (artPaths && allowed.some((file) => !paths.includes(file))) {
    throw new Error("Other artwork is staged. Commit or unstage it before publishing this batch.");
  }
  await runGit(["add", "--", ...paths]);
  if (!artPaths) {
    await runGit(["add", "--", ":(glob)public/assets/art-*.jpg"]);
  }
  const changed = await new Promise((done, fail) => {
    const child = spawn("git", ["diff", "--cached", "--quiet"], { cwd: root });
    child.once("error", fail);
    child.once("close", (code) => code === 0 || code === 1
      ? done(code === 1) : fail(new Error("Unable to check staged music changes.")));
  });
  if (changed) {
    await runGit([
      "-c", `user.name=${process.env.MUSIC_GIT_NAME || "Quert-Z"}`,
      "-c", `user.email=${process.env.MUSIC_GIT_EMAIL || "350913682+Quert-Z@users.noreply.github.com"}`,
      "commit", "-m", "Add imported music tracks",
    ]);
  } else {
    console.log("No catalog or cover changes to commit.");
  }
  await runGit(["push", "--atomic", "origin", "HEAD:refs/heads/main", "HEAD:refs/heads/neil-origin"]);
}

function storageClient() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!/^[\da-f]{32}$/i.test(R2_ACCOUNT_ID ?? "") || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in .env.music.local. Use --dry-run to preview without credentials.");
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    forcePathStyle: true,
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
}

async function findRelease({ artist, title, album }) {
  const query = new URLSearchParams({ term: `${artist} ${title}`, country: "US", media: "music", entity: "song", limit: "50" });
  const response = await fetch(`https://itunes.apple.com/search?${query}`, timeout());
  if (!response.ok) throw new Error(`Release lookup returned HTTP ${response.status}`);
  const { results } = await response.json();
  const matches = results.filter((item) =>
    item.collectionName && compare(item.trackName) === compare(title) &&
    compare(item.artistName) === compare(artist) &&
    (!album || albumKey(item.collectionName) === albumKey(album)));
  const releases = new Map(matches.map((item) => [compare(item.collectionName), item]));
  if (releases.size !== 1) {
    const options = [...releases.values()].map(({ collectionName }) => collectionName).join(", ");
    throw new Error(options ? `Multiple releases found (${options}). Set album in overrides.json.` :
      "No matching release found. Set album and cover in overrides.json if needed.");
  }
  return [...releases.values()][0];
}

async function coverBytes(cover, picture, release) {
  if (cover) {
    if (basename(cover) !== cover) throw new Error("Use a cover filename in the import folder.");
    return readFile(join(inbox, cover));
  }
  if (picture) return picture.data;
  const artwork = release?.artworkUrl100;
  if (!artwork || new URL(artwork).protocol !== "https:") {
    throw new Error("No cover found. Add a cover file and set cover in overrides.json.");
  }
  const response = await fetch(artwork.replace(/\/100x100bb\./, "/600x600bb."), timeout());
  if (!response.ok) throw new Error(`Cover download returned HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function prepare(filename, bytes, override, catalog, metadata) {
  const { common, format } = metadata ?? await parseBuffer(bytes, "audio/mpeg");
  if (!/^MPEG/i.test(format.container ?? "")) throw new Error("The file is not MPEG audio.");
  const baseTitle = override.title ?? common.title;
  const albumArtist = compare(common.albumartist) === "various artists" ? null : common.albumartist;
  let artist = (override.artist ?? albumArtist ?? common.artist ?? "").trim();
  let album = (override.album ?? common.album ?? "").trim();
  if ([filename, baseTitle, album].some(excluded) || /^(remove|remove this|delete this)$/i.test(album)) return null;
  const title = bareTitle(baseTitle);
  if (!artist || !title) throw new Error("Set missing artist or title in overrides.json.");
  const knownArtists = new Map(catalog.flatMap((track) => artists(track.artist)).map((name) => [compare(name), name]));
  artist = artists(artist).map((name) => knownArtists.get(compare(name)) ?? name.trim()).join(" & ");
  const src = publicBase + encodeURIComponent(filename);
  const existing = catalog.find((track) => {
    if (!track.src.startsWith(publicBase)) return false;
    try { return decodeURIComponent(track.src.slice(publicBase.length)) === filename; }
    catch { return false; }
  });
  if (existing) return { track: existing, existing: true };

  const effect = override.effect ?? (/\(\s*s\s*\+\s*r\s*\)\s*$/i.test(baseTitle) ||
    /(?:^|[\s_-])(?:sr|s[\s_+&-]+r)\.mp3$/i.test(filename) || /\(\s*s\s*\+\s*r\s*\)\.mp3$/i.test(filename)
    ? "slowed+reverb" : "");
  if (effect !== "" && effect !== "slowed+reverb") throw new Error("Effect must be blank or slowed+reverb.");
  let release;
  if (!album) {
    release = await findRelease({ artist, title });
    album = release.collectionName;
  }
  if (/^singles?$/i.test(album) || /\s+-\s+single$/i.test(album)) album = "Singles";
  if (/^leaks$/i.test(album)) album = "Leaks";
  const special = album === "Singles" || album === "Leaks";
  const credits = new Set(artists(artist).map(compare));
  const oldAlbum = catalog.find((track) => albumKey(track.album) === albumKey(album) &&
    artists(track.artist).some((name) => credits.has(compare(name))));
  if (oldAlbum) album = oldAlbum.album;
  const picture = common.picture?.find((item) => item.type === "Cover (front)") ?? common.picture?.[0];
  const fromTaggedAlbum = albumKey(album) === albumKey(common.album ?? "");
  const embedded = fromTaggedAlbum ? picture : null;
  let art = override.coverPath ? undefined : oldAlbum?.art;
  let cover;
  if (!art) {
    if (!override.coverPath && !override.cover && !embedded && !release) {
      if (album === "Leaks") throw new Error("Add a cover file for this Leaks album and set cover in overrides.json.");
      release = await findRelease({ artist, title, album: album === "Singles" ? common.album : album });
    }
    const image = override.coverPath ? await readFile(override.coverPath) : await coverBytes(override.cover, embedded, release);
    cover = await sharp(image).rotate().resize(600, 600, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
    const slug = compare(`${artist}-${album}`).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    art = `assets/art-${slug || "album"}-${sha256(cover).slice(0, 8)}.jpg`;
  }
  const trackNo = override.track_no ?? common.track?.no ?? release?.trackNumber;
  if (trackNo != null && (!Number.isInteger(trackNo) || trackNo < 1)) throw new Error("track_no must be a positive integer.");
  const track = { title, artist, album, art, src, addedAt: new Date().toISOString() };
  if (effect) track.effect = effect;
  if (!special && trackNo != null) track.tn = trackNo;
  return { track, cover };
}

export async function previewDesktopTrack(path, override = {}) {
  const bytes = await readFile(path);
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const metadata = await parseBuffer(bytes, "audio/mpeg");
  const { common } = metadata;
  const suggested = {
    title: bareTitle(common.title),
    artist: compare(common.albumartist) === "various artists" ? common.artist : common.albumartist ?? common.artist,
    album: common.album,
    track_no: common.track?.no,
  };
  try {
    const prepared = await prepare(basename(path), bytes, override, catalog, metadata);
    if (!prepared) return { suggested, error: "This track is excluded by the catalog rules." };
    const { track, cover, existing } = prepared;
    const pathToArt = resolve(root, "public", track.art ?? "");
    const image = cover ?? (track.art ? await readFile(pathToArt).catch(() => null) : null);
    return { track, existing, artwork: image ? "data:image/jpeg;base64," + image.toString("base64") : null };
  } catch (error) {
    return { suggested, error: error.message };
  }
}

async function upload(storage, filename, bytes, src) {
  try {
    await storage.send(new PutObjectCommand({
      Bucket: bucket, Key: filename, Body: bytes, ContentType: "audio/mpeg", IfNoneMatch: "*",
    }), { abortSignal: AbortSignal.timeout(120000) });
  } catch (error) {
    if (error.$metadata?.httpStatusCode !== 412) throw error;
    const saved = await fetch(src, timeout());
    if (!saved.ok || sha256(Buffer.from(await saved.arrayBuffer())) !== sha256(bytes)) {
      throw new Error("This R2 key already exists and could not be verified as the same file.");
    }
  }
  const response = await fetch(src, { ...timeout(), headers: { Range: "bytes=0-1" } });
  await response.body?.cancel();
  if (response.status !== 206 || !response.headers.get("content-type")?.startsWith("audio/")) {
    throw new Error(`Public audio check failed (HTTP ${response.status}). Leave the file in the inbox and rerun.`);
  }
}

async function importMusic(requestedFiles, desktop) {
  const files = requestedFiles ?? (await readdir(inbox, { withFileTypes: true }))
    .filter((file) => file.isFile() && /\.mp3$/i.test(file.name)).map((file) => file.name).sort();
  if (!files.length) {
    console.log("Drop MP3 files in music-import/ and run this command again.");
    return;
  }
  const lock = join(inbox, ".import.lock");
  let storage;
  if (!dryRun) {
    try {
      await writeFile(lock, String(process.pid), { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      throw new Error("Another import may be running. If it was stopped, remove music-import/.import.lock before retrying.");
    }
  }
  try {
    storage = dryRun ? null : storageClient();
    const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
    const overrides = JSON.parse(await readFile(join(inbox, "overrides.json"), "utf8").catch((error) => {
      if (error.code === "ENOENT") return "{}";
      throw error;
    }));
    const artPaths = new Set();
    let importFailed = false;
    for (const filename of files) {
      try {
        const source = desktop?.entries.get(filename);
        const bytes = await readFile(source?.path ?? join(inbox, filename));
        const prepared = await prepare(filename, bytes, source?.override ?? overrides[filename] ?? {}, catalog);
        if (!prepared) {
          if (desktop) throw new Error("This track is excluded by the catalog rules.");
          console.log(`Skipped excluded track: ${filename}`);
          continue;
        }
        const { track, cover, existing } = prepared;
        if (!dryRun) {
          desktop?.progress(`Uploading ${filename} to R2…`);
          await upload(storage, filename, bytes, track.src);
          if (cover) await writeFile(resolve(root, "public", track.art), cover);
          if (track.art && /^assets\/art-[^/]+\.jpg$/.test(track.art)) artPaths.add("public/" + track.art);
          if (!existing) {
            const next = [...catalog, track];
            const temp = join(inbox, ".music-tracks.next.json");
            await writeFile(temp, JSON.stringify(next, null, 2) + "\n");
            await rename(temp, catalogPath);
          }
        }
        if (!existing) catalog.push(track);
        console.log(`${dryRun ? "Preview" : "Ready"}: ${track.artist} / ${track.album} / ${track.title}${track.effect ? " (S + R)" : ""}${track.tn ? ` (#${track.tn})` : ""} [${track.art ?? "no cover"}]`);
      } catch (error) {
        if (desktop) throw new Error(`${filename}: ${error.message}`);
        console.error(`${filename}: ${error.message}`);
        importFailed = true;
        process.exitCode = 1;
      }
    }
    if (importFailed) throw new Error("Some tracks did not finish. Fix the reported errors and rerun the importer before publishing.");
    if (!dryRun && (deployChanged || desktop)) {
      desktop?.progress("Publishing catalog and artwork to GitHub…");
      await publishCatalog(desktop ? [...artPaths] : undefined);
    }
  } finally {
    storage?.destroy();
    if (!dryRun) await rm(lock);
  }
}

export async function publishDesktopTracks(sources, progress) {
  const entries = new Map(sources.map((source) => [basename(source.path), source]));
  if (entries.size !== sources.length) throw new Error("Select only one MP3 per filename.");
  await importMusic([...entries.keys()], { entries, progress });
}

async function watchInbox() {
  console.log(`Watching ${inbox} for new MP3 files. Leave this window running.`);
  while (true) {
    const files = (await readdir(inbox, { withFileTypes: true }))
      .filter((file) => file.isFile() && /\.mp3$/i.test(file.name)).map((file) => file.name).sort();
    const ready = [];
    for (const filename of files) {
      const first = await stat(join(inbox, filename));
      await new Promise((resolveWait) => setTimeout(resolveWait, 5000));
      const second = await stat(join(inbox, filename)).catch(() => null);
      if (second && first.size === second.size && first.mtimeMs === second.mtimeMs) ready.push(filename);
    }
    if (ready.length) {
      try {
        await importMusic(ready);
        for (const filename of ready) await rm(join(inbox, filename));
        console.log("Import complete. Drop another MP3 whenever you’re ready.");
      } catch (error) {
        console.error(`Import or publish failed: ${error.message}. The MP3s are still in the folder. Will retry shortly.`);
        await new Promise((resolveWait) => setTimeout(resolveWait, 30000));
      }
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 5000));
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const run = watch ? watchInbox() : importMusic();
  run.catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
