# Long Vigil

A calm, one-thumb fantasy roguelike for phones. Draw runes to load a chain, tap to cast them together, and hold the town wall until the moon sets.

**Play:** https://thsovine-code.github.io/long-vigil/

## How it plays

- Draw a rune in one stroke, anywhere. Two or three together make a bigger spell, and any mix works.
- Tap where the spell should land. Most are small, so aim matters.
- Break seals with a spell that holds every rune on them.
- The light you keep draws settlers, who build the town. Every building helps later vigils.
- Fell the boss of night 8 to win the winter, then go on into endless or begin the next one.
- Or rest in winter 0, a zen mode where the wall cannot fall.
- Past winter 10 lies dread, where every winter's rule counts twice, then three times, and on.

The Guide on the title screen covers the rest.

## Saves

This copy keeps progress in the browser it is played in, with no account. Clearing the browser's site data clears the save.

To move to another device or copy of the game, open Settings from the title screen, choose **Copy or bring in progress**, and paste the code in the other one. Bringing a code in keeps whichever is further along and loses nothing.

## The daily board

Everyone gets the same daily vigil, and the first try of the day sets your mark. The shared board runs on a small score server in [`server/`](server): one Cloudflare Worker and a D1 database. For the board it keeps the day, the name a player typed, their light, nights and seconds, and a hash of a random key made on their device. It keeps no addresses.

A web page cannot prove its own score, so the server turns away impossible marks but not clever ones.

To run your own, deploy `server/`, put your page's address in `ORIGINS` in `worker.js`, and set `BOARD_URL` in `src/4-share.js`. While `BOARD_URL` is empty the daily still works, with only your own marks.

## Where vigils end

After a vigil the game asks once whether it may send where vigils end, and Settings can change the answer. Nothing is sent without a yes. Each vigil sends the game's version, the keeper, winter, night, how it ended, minutes, town size, whether it was the daily, and the foe that did the most harm. The server adds the day and keeps it for about a year. No name or address is kept, and nothing ties two vigils together. Winter 0 is left out, and the claude.ai copy does not ask or send.

To see how often each night ends a vigil, run [`server/curve.sql`](server/curve.sql):

```sh
npx wrangler d1 execute long-vigil-board --remote --file server/curve.sql
```

## Working on it

The page is one file, `index.html`, with no libraries. It is joined from the parts in `src/`, so change those and rebuild:

```sh
sh tools/build.sh
```

| Part | What is in it |
| --- | --- |
| `0-head.html` | Styles and the markup of every sheet |
| `1-base.js`, `2-runes.js` | Helpers, palettes, reading a drawn rune |
| `3-content.js` | Spells, foes, gifts, paths, winters, keepers, goals and the numbers to tune |
| `3-tree.js` | The town's buildings and what each one does |
| `4-state.js` | Saves and the rules of a night |
| `4-share.js` | Progress codes, and talking to the score server |
| `5-sound.js`, `5-town.js`, `5-wall.js` | Sound, the town's art, layout, map and wall |
| `6-draw.js`, `6-fly.js` | The field, foes and spells, and the opening flight |
| `7-screens.js`, `8-input.js` | Menus, touch, and the main loop |
| `9-end.html` | Closes the page |

The code is laid out by [Prettier](https://prettier.io), with its settings in `.prettierrc`. Run it before you build:

```sh
npx prettier --write "src/*.js" "tools/*.js"
```

To see how a change moves the difficulty, build first, then let a simulated player try it:

```sh
node tools/simulate.js 40 mid:1:hazel:25 ace:5:sorrel:33
```

To compare a round of endless with the same winter begun fresh:

```sh
node tools/rounds.js 60 ace:hazel:33 3 4 5
```

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).
