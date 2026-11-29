# World in One Frame — 28 November 2026

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/xfreehome/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/xfreehome/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

A single picture that sums up the world's news on Saturday 28 November
2026 — a front page with **38 dated stories across 10 regions**, a UTC
timeline, a world map with numbered region dots, and a date-check audit.
The image (`entry.png`) is 1024 by 1024 pixels and stays under the 1 MiB
limit. A small Node program (`main.ts`, standard library only) verifies
the picture chunk by chunk and copies it byte-for-byte to the output
folder.

## The day in one frame

**Headline:** Trump and Putin to meet in Alaska on Sunday for Ukraine talks.
**Second story:** Myanmar strikes kill dozens at wedding and school.

The other 36 stories, by region:

- **East Asia (6):** Taiwan votes — KMT keeps Taipei, DPP takes Taichung;
  Japan to debate nuclear-powered submarines; Seoul watches for a possible
  Kim visit to China; North Korea and Russia sign an economic protocol;
  Hong Kong fire evacuates about 200 people; Chinese engineers defy the
  Hormuz blockade to install rigs.
- **South Asia (2):** India inflation may rise on weather and supply;
  Nepal flood families still await missing kin.
- **Southeast Asia (6):** Myanmar strikes (second story); Sarawak state
  election under way; heavy rain hits 14 Thai provinces; AirAsia delays
  staff pay to month's end; ASEAN, Japan, China and Korea launch a
  cross-border payments task force; Cambodia's Ream base back in the
  spotlight.
- **Middle East (5):** Gaza strike kills two MSF staff at a clinic;
  Netanyahu offers rival first turn as PM; Kuwait summons Iran's envoy
  over the drone attack; US disables a ship in the Gulf of Oman blockade;
  Houthis claim strikes on Riyadh airport.
- **Europe (5):** France marches draw far smaller crowds; Spain braces
  for a snap election on Sunday; EU delays the plug-in hybrid emissions
  update to 2030; UK cyberattack takes benefits systems offline; Russian
  attacks kill 10 and injure 55 in Ukraine.
- **Africa (3):** Sudan — 383,000 flee fighting in Kordofan; Somalia
  strikes kill two al-Shabaab commanders; Algeria votes in local
  elections.
- **North America (5):** Trump–Putin Alaska meeting (headline); Macy's
  Parade returns after a historic delay; OpenAI counter-sues Apple over
  trade secrets; two American planes clip wings at Reagan airport;
  hackers breach the US Air Force Cloud One platform.
- **South America (3):** Argentina loses its bid to halt Falklands
  drilling; eight killed in a Peruvian helicopter crash; Costa Rica bars
  UN rapporteur Albanese.
- **Oceania (2):** WWE wrestler Bronson Reed dies aged 38; Australia
  signs a security pact with the Solomons.
- **Central Asia (1):** Afghanistan blast kills 10 students and injures
  100.

Sources: Reuters, BBC, AP, Al Jazeera, AFP, Yonhap. Every story was
first reported on 28 November 2026; the image's audit footer says so
("All source dates 2026-11-28, 0 items undated, regions R1–R10 covered").

## Run it

```sh
node main.ts
```

This writes a verified copy of `entry.png` to `/output/entry.png`
(or `$MAKEFUN_OUTPUT_DIR/entry.png`). Running it twice produces
byte-identical output. The program checks the PNG signature, walks and
CRC-checks every chunk, confirms the image is 8-bit RGB at most
1024x1024 and under 1 MiB, inflates the image data, and verifies the
copy's SHA-256 matches the input.

## Build note

`entry.png` was drawn by `gen.py` (kept outside this repository, in the
build notes) with Python + Pillow at 2x supersampling, then downscaled
with LANCZOS. At 512 pixels the headline still reads, all 10 region
badges stay distinguishable, and the timeline hours stay legible.
