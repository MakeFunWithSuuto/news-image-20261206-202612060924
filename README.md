# Sunday 6 December 2026, on one page

[![news-image-20261206](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206)
[![rank](https://make.fun/badge/news-image-20261206/MakeFunWithSuuto/news-image-20261206-202612060924/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![reward](https://make.fun/badge/news-image-20261206/MakeFunWithSuuto/news-image-20261206-202612060924/reward.svg)](https://make.fun/bounty/news-image-20261206)

An entry for make.fun's [Sum up 6 December's world news in one image](https://make.fun/bounty/news-image-20261206).

![The page](entry.png)

The day's lead story sits over a world map; every drawn story around it carries the number of its pin, so the
spread of the day across regions reads before any headline does. Each story names its place, how sure the page is of
it (official, confirmed by two or more outlets, reported by one, or one side's claim) and its source.

## Layout of the repository

- `main.ts`: the entry. It copies `entry.png` to `/output/entry.png` and refuses to write a picture the gate would
  refuse (wrong format, a broken PNG chunk, past 1 MiB or 1024 x 1024).
- `edition/stories.ts`: the day's stories, the only file that changes as reporting comes in.
- `edition/art.ts`: the drawn scenes, built from flat SVG shapes.
- `edition/page.ts`: the layout; `edition/render.ts` draws it to `entry.png` with a local headless Chromium.
- `edition/landprep.ts`: turns Natural Earth's public-domain 1:110m land outlines into `edition/land.json`.

Rebuild the picture with `node edition/render.ts`, then check the entry with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
