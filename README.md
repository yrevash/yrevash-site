# yrevash.com

Next.js (App Router), React, plain CSS. Hosted on Vercel.

    npm install
    npm run dev

## Add an article

Finish it in the articles folder with a `cover.png`, then run one command. It copies the text, pictures and clips, and the page, sitemap, feed and link image follow by themselves.

    npm run add-post -- <article folder>/final --topic "AI agents" --title "..." --description "..."

Each post is one file, `content/<slug>.md`, with its page at `/blog/<slug>`. The lines at the top hold its title, date and search text. The list under "Coming up" is in `lib/post-types.ts`.

## Pages

| Page | Text lives in |
|---|---|
| `/` | `components/home/` |
| `/about` | `app/about/page.tsx` |
| `/projects` | `lib/projects.ts` |
| `/skills` | `lib/skills.ts` |
| `/blog` and `/blog/<slug>` | `content/<slug>.md` |
| `/contact` | `app/contact/page.tsx`, links in `lib/site.ts` |

After changing a page's text, move `pagesUpdated` in `app/sitemap.ts` to that day.

## Pictures

Put a picture in `public/images` and show it with `<Picture src="/images/name.png" ... />`. Small, fast copies are made by `scripts/images.mjs` before every `npm run dev` and build. After adding one while `npm run dev` is running, run `npm run images`.

## Instagram video (optional, free)

The home page can show your newest Instagram video. It checks every hour and keeps the last good answer if Instagram is down. Without a key there is no Videos column.

Set these in Vercel, under Settings, Environment Variables (never in the code):

| Name | What it is |
|---|---|
| `INSTAGRAM_ACCESS_TOKEN` | Key from your Meta app. It lasts 60 days and renews itself every week |
| `CRON_SECRET` | Protects the weekly renewal |

The renewed Instagram key is kept in the private Vercel Blob store connected to the project.
