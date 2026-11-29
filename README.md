# neilg.ca

The site uses the Next.js App Router and runs on Node.js 24.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Run `pnpm build` followed by `pnpm start` to test a production build locally.

Import the existing GitHub repository into Vercel using the Next.js framework and the repository root. Vercel builds pushes to the branch configured under **Environments → Production → Branch Tracking** as production deployments. The stock refresh workflow commits updated dashboard data from `public/` on the default GitHub branch.
