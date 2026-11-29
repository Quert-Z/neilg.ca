# neilg.ca

The site uses the Next.js App Router and runs on Node.js 24.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Run `pnpm build` followed by `pnpm start` to test a production build locally.

Import the existing GitHub repository into Vercel using the Next.js framework and the repository root. Vercel builds pushes to the branch configured under **Environments → Production → Branch Tracking** as production deployments. The stock refresh workflow commits updated dashboard data from `public/` on the default GitHub branch.

## Add music

1. Drop MP3s into [`music-import/`](music-import/). Each filename becomes the exact object key in `neil-music`.
2. Run `pnpm music:import --dry-run` to review the artist, album, title, track number and cover before uploading.
3. For uploads, create an [R2 S3 API token](https://developers.cloudflare.com/r2/get-started/s3/) with **Object Read & Write** scoped to `neil-music`. Create `.env.music.local` in the project root with these values:

   ```dotenv
   R2_ACCOUNT_ID=84cbbb7ae4c495ce0428cc3642e09dc5
   R2_ACCESS_KEY_ID=your_r2_access_key_id
   R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
   ```

4. Run `pnpm music:import`. It uploads the MP3s, checks that the public URLs support byte ranges, updates `data/music-tracks.json` and any new covers in `public/assets/`, then commits and pushes only those music changes to `nextjs-vercel`. Vercel deploys the update to the live site. The import must run in a Git checkout of `nextjs-vercel` with GitHub push access configured. If any track fails, it reports the error and skips the commit and push so you can fix the issue and retry.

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
