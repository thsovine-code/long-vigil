# Long Vigil

A calm, one-thumb fantasy roguelike for phones. Draw runes to load a chain, tap to cast them together, and hold the town wall until the moon sets.

**Play:** https://thsovine-code.github.io/long-vigil/

## How it plays

- Draw a rune in one stroke, anywhere. Two or three together make a bigger spell, and any mix works.
- Tap where the spell should land. Most are small, so aim matters.
- Break seals with a spell that holds every rune on them.
- The light you keep draws settlers, who build the town. Every building helps later vigils.

The Guide on the title screen covers the rest.

## Saves

This copy keeps progress in the browser it is played in. It has no account, and the daily vigil has no shared board here. Clearing the browser's site data clears the save.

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
| `5-sound.js`, `5-town.js`, `5-wall.js` | Sound, the town's art, layout, map and wall |
| `6-draw.js`, `6-fly.js` | The field, foes and spells, and the opening flight |
| `7-screens.js`, `8-input.js` | Menus, touch, and the main loop |

To see how a change moves the difficulty, build first, then let a simulated player try it:

```sh
node tools/simulate.js 40 mid:1:hazel:25 ace:5:sorrel:33
```

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).
