import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { parseBuffer } from "music-metadata";
import sharp from "sharp";
import { collectionCover } from "./collection-art.mjs";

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
const albumKey = (value) => compare(value).replace(/\s+-\s+(?:single|ep)$/, "");
const albumCovers = new Map([
  ["partynextdoor/partypack", "assets/art-partypack.jpg"],
]);
const albumLookupIds = new Map([
  ["don toliver/nitrous", "6842594048"],
]);
const inferEffect = (filename, title = "") =>
  /\(\s*s\s*\+\s*r\s*\)\s*$/i.test(title) ||
  /(?:^|[\s_-])(?:sr|s[\s_+&-]+r)\.mp3$/i.test(filename) ||
  /\(\s*s\s*\+\s*r\s*\)\.mp3$/i.test(filename)
    ? "slowed+reverb" : "";
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const timeout = () => ({ signal: AbortSignal.timeout(20000) });

function parseTrackNumber(value) {
  if (value && typeof value === "object") value = value.no ?? value.text ?? value.value;
  if (typeof value === "number") return Number.isSafeInteger(value) && value > 0 ? value : null;
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d+)(?:\s*\/\s*\d+)?$/);
  if (!match) return null;
  const number = Number(match[1]);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function metadataTrackNumber(metadata) {
  const candidates = [metadata?.common?.track?.no];
  const trackTagIds = new Set(["TRCK", "TRK", "TRACK", "TRACKNUMBER", "TRKN", "ITRK", "IPRT", "WM/TRACKNUMBER"]);
  for (const tags of Object.values(metadata?.native ?? {})) {
    for (const tag of tags) {
      const id = String(tag.id ?? "").toUpperCase();
      const value = tag.value;
      const description = String(value?.description ?? "").trim().toUpperCase();
      if (trackTagIds.has(id) ||
          (id === "TXXX" && ["TRACK", "TRACKNUMBER", "TRACK NUMBER"].includes(description))) {
        const raw = value && typeof value === "object" ? value.no ?? value.text ?? value.value : value;
        candidates.push(...(Array.isArray(raw) ? raw : [raw]));
      }
    }
  }
  for (const candidate of candidates) {
    const number = parseTrackNumber(candidate);
    if (number != null) return number;
  }
  return null;
}

function trackType(album = "") {
  if (/^leaks?$/i.test(album.trim())) return "leak";
  if (/^singles?$/i.test(album.trim()) || /\s+-\s+single$/i.test(album.trim())) return "single";
  return "released";
}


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

function splitTitleCredits(value) {
  const guests = [];
  const collect = (_, names) => {
    guests.push(...names.split(/\s*(?:,|\s+&\s+|\s+and\s+)\s*/i).map((name) => name.trim()).filter(Boolean));
    return "";
  };
  const title = bareTitle(value)
    .replace(/\s*(?:\(\s*(?:feat|ft)\.?\s+([^()]*)\)|\[\s*(?:feat|ft)\.?\s+([^\[\]]*)\])/gi,
      (match, parens, brackets) => collect(match, parens ?? brackets))
    .replace(/\s+(?:feat|ft)\.?\s+(.+)$/i, collect)
    .trim();
  return { title, guests };
}

const withoutFeature = (title) => splitTitleCredits(title).title;

async function storeResults(endpoint, params, options = timeout()) {
  const response = await fetch(`https://itunes.apple.com/${endpoint}?${new URLSearchParams(params)}`, options);
  if (!response.ok) throw new Error(`Apple release lookup returned HTTP ${response.status}.`);
  return (await response.json()).results;
}

async function officialTrackNumber(artist, album, title, releaseLink) {
  const linkedRelease = /^https:\/\/music\.apple\.com\/([a-z]{2})\/album\/(?:[^/?#]+\/)?(\d+)\/?(?:[?#].*)?$/i.exec(releaseLink ?? "");
  const id = linkedRelease?.[2] ?? albumLookupIds.get(`${compare(artist)}/${albumKey(album)}`);
  const matches = (item) => item.trackName && albumKey(item.collectionName) === albumKey(album) &&
    compare(withoutFeature(item.trackName)) === compare(title);
  const numbers = (items) => new Set(items.map((item) => parseTrackNumber(item.trackNumber)).filter(Boolean));
  const options = { signal: AbortSignal.timeout(5000) };
  if (id) {
    const release = await storeResults("lookup", {
      id, country: linkedRelease?.[1]?.toUpperCase() ?? "US", entity: "song",
    }, options).catch(() => []);
    const positions = numbers(release.filter((item) => String(item.collectionId) === id && matches(item)));
    if (positions.size === 1) return [...positions][0];
  }
  const results = await storeResults("search", {
    term: `${artist} ${title}`, country: "US", media: "music", entity: "song", limit: "50",
  }, options).catch(() => []);
  const positions = numbers(results.filter((item) => matches(item) &&
    (compare(item.artistName) === compare(artist) || compare(item.collectionArtistName) === compare(artist))));
  return positions.size === 1 ? [...positions][0] : null;
}

function matchesTaggedAlbum(item, artist, album) {
  return item.collectionName && item.artworkUrl100 &&
    compare(item.artistName) === compare(artist) &&
    (!album || albumKey(item.collectionName) === albumKey(album));
}

async function lookupAlbum({ id, country, artist, album }) {
  const results = await storeResults("lookup", { id, country });
  return results.find((item) => item.wrapperType === "collection" &&
    String(item.collectionId) === id && matchesTaggedAlbum(item, artist, album));
}

async function albumFromLink(link, artist, album) {
  const match = /^https:\/\/music\.apple\.com\/([a-z]{2})\/album\/(?:[^/?#]+\/)?(\d+)\/?(?:[?#].*)?$/i.exec(link);
  if (!match) throw new Error("Paste the Apple Music album link, or use Choose cover.");
  const [, country, id] = match;
  const release = await lookupAlbum({ id, country: country.toUpperCase(), artist, album });
  if (!release) throw new Error("Apple’s lookup could not confirm this album and artist from the link. Use Choose cover to add the artwork.");
  return release;
}

async function findRelease({ artist, title, album, single = false }) {
  const searchTitle = single ? withoutFeature(title) : title;
  const query = { term: `${artist} ${searchTitle}`, country: "US", media: "music", entity: "song", limit: "50" };
  const id = album && albumLookupIds.get(`${compare(artist)}/${albumKey(album)}`);
  if (id && !single) {
    const known = await lookupAlbum({ id, country: "US", artist, album }).catch(() => null);
    if (known) return known;
  }
  let songError;
  const results = await storeResults("search", query).catch((error) => {
    if (single || !album) throw error;
    songError = error;
    return [];
  });
  if (single) {
    const credits = artists(artist).map(compare);
    const matches = results.filter((item) => item.trackName && item.artworkUrl100 &&
      /\s+-\s+single$/i.test(item.collectionName ?? "") &&
      compare(withoutFeature(item.trackName)) === compare(searchTitle) &&
      credits.every((credit) => artists(item.artistName ?? "").map(compare).includes(credit)));
    if (matches.length && new Set(matches.map((item) => item.artworkUrl100)).size === 1) return matches[0];
    throw new Error("Could not confirm an official single cover. Use Choose cover to select one.");
  }
  const matches = results.filter((item) =>
    item.trackName && matchesTaggedAlbum(item, artist, album) &&
    compare(withoutFeature(item.trackName)) === compare(withoutFeature(title)));
  const releases = new Map(matches.map((item) => [compare(item.collectionName), item]));
  if (releases.size === 0 && album) {
    // Tags often contain a valid album name while the track title is a remix,
    // edit, or otherwise absent from the store's song index. Look up the album
    // itself so the importer can still find its official artwork.
    const storefronts = await Promise.allSettled(["US", "CA"].map((country) =>
      storeResults("search", { ...query, term: `${artist} ${album}`, country, entity: "album" })));
    for (const result of storefronts) {
      if (result.status !== "fulfilled") continue;
      const match = result.value.find((item) => matchesTaggedAlbum(item, artist, album));
      if (match) return match;
    }
    if (songError && storefronts.every((result) => result.status === "rejected")) throw songError;
  }
  if (releases.size !== 1) {
    const options = [...releases.values()];
    if (options.length > 1) {
      const error = new Error(`Multiple releases found (${options.map(({ collectionName }) => collectionName).join(", ")}).`);
      error.releases = options.map(({ collectionName, artistName, artworkUrl100 }) => ({
        album: collectionName, artist: artistName, artwork: artworkUrl100,
      }));
      throw error;
    }
    throw new Error("No matching release found. Set album and cover in overrides.json if needed.");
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
  metadata ??= await parseBuffer(bytes, "audio/mpeg");
  const { common, format } = metadata;
  if (!/^MPEG/i.test(format.container ?? "")) throw new Error("The file is not MPEG audio.");
  const baseTitle = override.title ?? common.title;
  const albumArtist = compare(common.albumartist) === "various artists" ? null : common.albumartist;
  let artist = (override.artist ?? albumArtist ?? common.artist ?? "").trim();
  let album = (override.album ?? common.album ?? "").trim();
  if ([filename, baseTitle, album].some(excluded) || /^(remove|remove this|delete this)$/i.test(album)) return null;
  const { title, guests } = splitTitleCredits(baseTitle);
  const tagged = splitTitleCredits(common.title);
  const featured = new Map();
  const primaryCredits = new Set(artists(artist).map(compare));
  for (const name of [...guests, ...(override.featured_artists?.split(",").map((name) => name.trim()) ??
    (compare(tagged.title) === compare(title) ? tagged.guests : []))]) {
    if (name && !primaryCredits.has(compare(name))) featured.set(compare(name), name);
  }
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

  const effect = override.effect ?? inferEffect(filename, baseTitle);
  if (effect !== "" && effect !== "slowed+reverb") throw new Error("Effect must be blank or slowed+reverb.");
  let release;
  if (override.type === "leak") album = "Leaks";
  if (override.type === "single") album = "Singles";
  if (override.releaseLink && override.type !== "leak" && override.type !== "single" &&
      trackType(album) === "released" && !override.coverPath && !override.cover) {
    release = await albumFromLink(override.releaseLink, artist, album);
  }
  if (!album) {
    release ??= await findRelease({ artist, title });
    album = release.collectionName;
  }
  const type = override.type ?? trackType(album);
  if (type === "single") album = "Singles";
  if (type === "leak") album = "Leaks";
  const special = album === "Singles" || album === "Leaks";
  const artistNames = artists(artist);
  const credits = new Set(artistNames.map(compare));
  const oldAlbum = catalog.find((track) => albumKey(track.album) === albumKey(album) &&
    artists(track.artist).some((name) => credits.has(compare(name))));
  if (oldAlbum) album = oldAlbum.album;
  const picture = common.picture?.find((item) => item.type === "Cover (front)") ?? common.picture?.[0];
  const fromTaggedAlbum = albumKey(album) === albumKey(common.album ?? "");
  const embedded = fromTaggedAlbum ? picture : null;
  let art;
  if (album !== "Singles" && !override.coverPath && !override.cover && !override.releaseLink) {
    art = oldAlbum?.art;
    if (!art && !embedded) art = albumCovers.get(`${compare(artist)}/${albumKey(album)}`);
  }
  let cover;
  if (!art && album !== "Leaks") {
    let image;
    if (override.coverPath) {
      image = await readFile(override.coverPath);
    } else if (album === "Singles" && !override.cover) {
      const taggedSingle = picture && albumKey(withoutFeature(common.album ?? "")) === compare(withoutFeature(title));
      if (!taggedSingle) release = await findRelease({ artist, title, single: true });
      image = await coverBytes(undefined, taggedSingle ? picture : null, release);
    } else {
      if (!override.cover && !embedded && !release) release = await findRelease({ artist, title, album });
      image = await coverBytes(override.cover, override.releaseLink ? null : embedded, release);
    }
    cover = await sharp(image).rotate().resize(600, 600, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
    const slug = compare(`${artist}-${album}`).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    art = `assets/art-${slug || "album"}-${sha256(cover).slice(0, 8)}.jpg`;
  }
  const explicitTrackNo = override.track_no != null && override.track_no !== "";
  const trackNo = explicitTrackNo
    ? parseTrackNumber(override.track_no)
    : (!special ? parseTrackNumber(release?.trackNumber) ??
      await officialTrackNumber(artist, album, title, override.releaseLink) : null) ?? metadataTrackNumber(metadata);
  if (explicitTrackNo && trackNo == null) throw new Error("track_no must be a positive integer.");
  const track = { title, artist, album, art, src, addedAt: new Date().toISOString() };
  if (featured.size) track.featuredArtists = [...featured.values()];
  const collectionCovers = [];
  if (special) {
    const entries = [];
    for (const name of artistNames) {
      const match = catalog.find((item) => item.album === album && Object.hasOwn(item.collectionArt ?? {}, name));
      if (match) {
        entries.push([name, match.collectionArt[name]]);
      } else {
        const generated = await collectionCover(name, album);
        entries.push([name, generated.path]);
        collectionCovers.push(generated);
      }
    }
    track.collectionArt = Object.fromEntries(entries);
  }
  if (effect) track.effect = effect;
  if (trackNo != null) track.tn = trackNo;
  return { track, cover, collectionCovers };
}

export async function previewDesktopTrack(path, override = {}) {
  const bytes = await readFile(path);
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  const metadata = await parseBuffer(bytes, "audio/mpeg");
  const { common } = metadata;
  const suggested = {
    title: withoutFeature(common.title),
    featuredArtists: splitTitleCredits(common.title).guests,
    artist: compare(common.albumartist) === "various artists" ? common.artist : common.albumartist ?? common.artist,
    album: common.album,
    effect: inferEffect(basename(path), common.title),
    track_no: metadataTrackNumber(metadata),
  };
  try {
    const prepared = await prepare(basename(path), bytes, override, catalog, metadata);
    if (!prepared) return { suggested, error: "This track is excluded by the catalog rules." };
    const { track, cover, collectionCovers, existing } = prepared;
    const folderArt = Object.values(track.collectionArt ?? {})[0];
    const art = (track.album === "Leaks" ? folderArt : track.art) ?? folderArt ?? track.art;
    const image = cover ?? collectionCovers?.find((item) => item.path === art)?.art ??
      (art ? await readFile(resolve(root, "public", art)).catch(() => null) : null);
    const type = existing ? trackType(track.album) : override.type ?? trackType(track.album);
    return { track, suggested, type, existing, artwork: image ? "data:image/jpeg;base64," + image.toString("base64") : null };
  } catch (error) {
    return {
      suggested,
      type: override.type ?? trackType(common.album),
      choices: error.releases,
      error: error.releases ? "Choose the album release to use for this track." : error.message
        .replace("Set album and cover in overrides.json if needed.", "If it just released, paste its Apple Music album link or use Choose cover."),
    };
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
        const { track, cover, collectionCovers, existing } = prepared;
        if (!dryRun) {
          desktop?.progress(`Uploading ${filename} to R2…`);
          await upload(storage, filename, bytes, track.src);
          if (cover) await writeFile(resolve(root, "public", track.art), cover);
          for (const item of collectionCovers ?? []) await writeFile(resolve(root, "public", item.path), item.art);
          if (track.art && /^assets\/art-[^/]+\.jpg$/.test(track.art)) artPaths.add("public/" + track.art);
          for (const art of Object.values(track.collectionArt ?? {})) artPaths.add("public/" + art);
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
