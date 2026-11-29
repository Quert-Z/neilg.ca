# neilg.ca

The site uses the Next.js App Router and runs on Node.js 24.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Run `pnpm build` followed by `pnpm start` to test a production build locally.

Import the existing GitHub repository into Vercel using the Next.js framework and the repository root. Vercel builds pushes to the branch configured under **Environments → Production → Branch Tracking** as production deployments. The stock refresh workflow commits updated dashboard data from `public/` on the default GitHub branch.

## Add music

On Windows, double-click **Open Music Importer.vbs** in the project folder to open the desktop app. Choose or drop MP3s, review their details and cover art, then click **Upload & Publish**. The app uses this checkout and its local R2 and Git setup. If the folder watcher is running, stop it before publishing from the app.

1. Create an [R2 S3 API token](https://developers.cloudflare.com/r2/get-started/s3/) with **Object Read & Write** scoped to `neil-music`. Save these values in `.env.music.local` in the project root:

   ```dotenv
   R2_ACCOUNT_ID=84cbbb7ae4c495ce0428cc3642e09dc5
   R2_ACCESS_KEY_ID=your_r2_access_key_id
   R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
   ```

2. Authenticate GitHub pushes from this computer, then start the folder watcher in PowerShell from the project root:

   ```powershell
   pnpm music:watch
   ```

3. Leave the watcher running and drop MP3 files into [`music-import/`](music-import/). It waits until each file finishes copying, reads the MP3 metadata, uploads the audio to R2 under the exact filename, updates `data/music-tracks.json` and any new covers in `public/assets/`, then commits and pushes the music changes to `main` and `neil-origin`. Vercel deploys production from `main`. Start the watcher again after signing in to Windows or restarting the computer.

To preview an import before uploading, stop the watcher and run `pnpm music:import --dry-run`. If metadata is missing or the album match is ambiguous, use `music-import/overrides.json` as described below, then add the MP3 to the folder again. Failed imports leave the MP3 in place so it can be corrected and retried.

The importer reads the MP3 tags and reuses art for existing albums. For a new album it uses matching embedded art or looks up the release and cover. It reports ambiguous matches and continues with the other files. Use `music-import/overrides.json` to supply missing fields or select a release explicitly. All fields are optional, and the keys must be the exact MP3 filenames:

```json
{
  "Example sr.mp3": {
    "artist": "Artist",
    "album": "Album",
    "title": "Example",
    "track_no": 4,
    "effect": "slowed+reverb",
    "cover": "example-cover.jpg"
  }
}
```

Put override covers in the import folder. Use `single` or `Leaks` for those groups, or set `effect` to an empty string to suppress the suffix. The import folder and credentials are ignored by Git. Importing the same file again verifies the existing object without overwriting it or adding a second catalog entry. You can move imported files out of the inbox when finished.
