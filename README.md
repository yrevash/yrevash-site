# yrevash.com

Next.js (App Router), React, plain CSS. Hosted on Vercel.

    npm install
    npm run dev

## Add an article

Finish it in the articles folder with a `cover.png`, then run one command. It copies the text, pictures and clips, and the page, sitemap, feed and link image follow by themselves.

    npm run add-post -- <article folder>/final --topic "AI agents" --title "..." --description "..."

Each post is one file, `content/<slug>.md`, with its page at `/blog/<slug>`. The lines at the top hold its title, date and search text. The list under "Coming up" is in `lib/post-types.ts`.

Two things help search engines and AI tools quote a post. Both are optional:

- `short:` at the top: the whole post in two sentences. It shows as "In short".
- A last section called `## Quick answers`: each one is a `**question**` on its own line, then one paragraph.

A clip whose name ends in `-sound.mp4` (1920 x 1080) keeps its sound and gets a "Play with sound" button. Every other clip is silent.

Every article ends with the Buy me a coffee box and a link to Medium by itself. Once the Medium copy is out, add `medium:` at the top with the 12 letters and numbers at the end of its link, and link back to the site from the Medium copy.

When the text changes later, set `updated:` to that day. After the new version is live, run `npm run tell-bing -- /blog/<slug>`.

## Pages

| Page | Text lives in |
|---|---|
| `/` | `components/home/` |
| `/about` | `app/about/page.tsx` |
| `/projects` | `lib/projects.ts` |
| `/projects/<id>` | `lib/project-pages.ts` |
| `/games` | `lib/games.ts` |
| `/skills` | `lib/skills.ts` |
| `/blog` and `/blog/<slug>` | `content/<slug>.md` |
| `/contact` | `app/contact/page.tsx`, links in `lib/site.ts` |

After changing a page's text, move `pagesUpdated` in `app/sitemap.ts` to that day.

## Pictures

Put a picture in `public/images` and show it with `<Picture src="/images/name.png" ... />`. Small, fast copies are made by `scripts/images.mjs` before every `npm run dev` and build. After adding one while `npm run dev` is running, run `npm run images`.

## The Without Ticket game

`/without-ticket` is `app/without-ticket/game.html` plus the files in `public/without-ticket/v2`. The game itself is made in `~/personal/yrevash/games/master`. To put a change online: run `bash tools/ship.sh v3` there, set `version` in `app/without-ticket/route.ts` to the new name and delete the old folder.

## Instagram video (optional, free)

The home page can show your newest Instagram video. It checks every hour and keeps the last good answer if Instagram is down. Without a key there is no Videos column.

Set these in Vercel, under Settings, Environment Variables (never in the code):

| Name | What it is |
|---|---|
| `INSTAGRAM_ACCESS_TOKEN` | Key from your Meta app. It lasts 60 days and renews itself every week |
| `CRON_SECRET` | Protects the weekly renewal |

The renewed Instagram key is kept in the private Vercel Blob store connected to the project.
