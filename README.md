# Kindled Vigil

A calm, one-thumb fantasy roguelike for phones. Draw runes to load a chain, tap to cast them together, and hold the town wall until the moon sets.

**Play:** https://thsovine-code.github.io/long-vigil/

## How it plays

- On the title screen, swipe sideways to change your mage, and up or down to change the winter.
- Draw a rune in one stroke, anywhere. Two or three together make a bigger spell, and any mix works.
- With practice, draw two runes in one stroke: the same rune twice, or a loop for Sun.
- Tap where the spell should land. Most are small, so aim matters.
- With no rune drawn, a tap is a spark: a little harm to the one foe under your finger, whatever its mark. It breaks a mote and is good for finishing a foe off, and hurried taps do next to nothing.
- Each mage after Hazel has a rule of their own. Rook's runes burn out, Bram starts every spell with a rune found by chance, Yarrow taps runes in place of drawing, Sorrel only takes clean ones, and Wren's spells lie in wait as snares that hit harder the longer they wait.
- Win winter 10 to make a mage of your own: their name, the three runes they begin with, and up to three spells to cast in another way.
- Every spell is stronger on one kind of foe and weaker on another. The grimoire shows both.
- Quick foes slip large spells and fall to short ones, unless you slow them first. Heavy foes shrug off short spells and need large ones.
- Winters 2 to 4 each bring a new foe with a trick of its own: one that drifts when struck, one behind a door, and one whose drum hurries the rest.
- Spells leave tags on foes: Burning, Wet, Charged, Grounded, Dazzled, Shadowed, Seeded or Magnetized. Each different spell of the same element adds a stack, and the third sets off something stronger, such as freezing a Wet foe. Another element may react with the tag: lightning runs between Wet foes, and wind spreads fire. A tag glows when the runes in your hand would set it off.
- A small explosion over a fallen foe means the last hit did more than twice its whole health, so a smaller spell would have done.
- Change spells from cast to cast and they hit a little harder, reach farther and last longer. A spell cast again and again goes stale, and needs about two casts of other spells for each repeat to recover.
- Lean too much on a spell with Sun in it and it draws the Sunless, which it cannot touch at all, until the winter ends.
- From winter 6, a few foes wear crossed runes. Keep those off them: they shake motes out of a Soot pot and do next to nothing to a Rune snail.
- Some foes stay back and shoot. Hedge witches send motes, from winter 5 Boulder badgers roll stones that a wall will break, and from winter 7 any hit spoils a Nightjar's shot while it takes aim. In fog they are rare and come closer.
- Watch for rare night events, such as a blizzard or a full moon, that make two runes stronger.
- Each night starts at sunset, darkens and ends at sunrise, and the nights get darker as the moon wanes from full on night 1 to none on night 8. Foes and spells never dim, and Lighter nights in Settings keeps the field brighter.
- Watch the moon. A spell of Sun alone is strongest at dusk and dawn and weakest at midnight, and a spell of Moon alone is the other way round.
- From winter 2, watch for nights when one group gathers, such as walkers, flyers or foes in armor. The evening before tells you which. From winter 5 the group wears no marks and has less health, so choose by what its kind minds most. Varied spells hit it up to 20% harder, and one spell over and over up to 45% less.
- Foes are fewer but sturdy, so slowing, burning or holding them pays. The larger one is than the rest of its kind, the more health it has and the slower it goes.
- Cast a wall again while it stands and it moves. Delvers tunnel beneath walls of ice and light, but not stone. Foes that walk slide on Glacier's ice for a while, so wind and pulls carry them farther.
- About half of the waves wear no marks, fewer on night 2 and none on night 1. They have less health but no rune does double harm, so choose by what suits their kind.
- A few spells of three or four runes need them drawn in one order, and do more than strike. They leave a rune in your hand for taps to throw, raise turrets that throw one by themselves, throw two runes at once to break seals of two, open a gate between two places you tap, make flyers walk, or make walkers fly.
- Open a Canyon with Stone, Stone and Gale. Delvers cannot pass it, and foes that walk stop at the edge before they leap. Cast a spell of one rune alone into it and it fills with that element, which goes on harming whoever stops there. A second Gale makes it a Great Canyon, across the whole field.
- Larger spells can help you for a while: an Iron Golem walks to the largest foes and strikes them, and an Hourglass renews the time of all you have standing or in hand.
- The game opens up winter by winter. Relics and tags come once winter 1 is won, Plant, night events and gatherings after winter 2, requests, ribbons and the daily after winter 3, Metal after winter 4, and spells that mind their order after winter 5. The victory screen tells of each. `OPENS` in `src/3-content.js` holds the list, and players from before it keep everything.
- A vigil holds six of the nine runes. After every other night you learn one of two, on top of that night's gift, and the runes you never pick stay out of that vigil. Yarrow knows six from the start, and has one of them raised instead. Plant can be learned once winter 2 is won, and Metal once winter 4 is.
- Metal builds: turrets, fans, pylons, mirrors and more stand where you put them and work by themselves. Three can stand at once, and heavy foes knock down what they reach.
- Plant hardly harms. It roots foes, puts them to sleep, or readies the ground for your next spell, such as Tinder for a spell with Ember or a Bloom that makes one reach farther.
- Break seals with a spell that holds every rune on them.
- Each night, seals and the marks on foes keep to a few of the runes you know, and the next night to others.
- The light you keep draws settlers, who build the town. Every building helps later vigils. Six cross streets join neighboring districts, and their buildings suit ways of playing, such as tapping often or setting off tags.
- Three buildings in the middle of a district open the customization menu: the Tailor in The Market (outfits), the Pet house in Song Green (friends and their clothes) and the Storehouse in Old Gate (one thing every vigil begins with). The first two cost no settlers and open once their district has grown. Once one has opened, Customize on the mage screen leads to the same menu, with a tab for each.
- When the wall falls, see which foes broke it and the runes that would have answered them.
- Fell the boss of night 8 to win the winter, then go on into endless or begin the next one.
- Every boss you fell leaves a relic in place of that night's gift, and you pick one of its three versions. Picking one you have makes it stronger, and faster the further it is behind your best. Begin a vigil with one of those you have won, and wear up to three.
- Answer requests from the townsfolk. Each one met leaves a keepsake, then comes back a little harder. Set up to four keepsakes beside the buildings they suit: some make them stronger, others allow a further level, save settlers, or give light, mending or harmony.
- Nightly goals and requests also bring ribbons. Spend them on scarves, colors, hats, lights and robes for each mage at the Tailor, and on small friends, with hats and bows of their own, at the Pet house. They change nothing but the look.
- Earn feats, lasting badges for skilled play, each marked with the highest winter you have done it in. They share a page with the requests.
- Or rest in winter 0, a zen mode where the wall cannot fall.
- Past winter 10 lies the deep winter, where every winter's rule counts twice, then three times, and on. A switch beside the winters goes there.
- Choose a winter to see which mages have won it, and open the list below it for all that makes it harder.

The Guide on the title screen covers the rest. **Practice**, beside it, is a calm place to train each rune, or two in one stroke, and see how cleanly you draw them. Bosses you have met can be faced again there too, with a wall that cannot fall.

## Saves

This copy keeps progress in the browser it is played in, with no account. Clearing the browser's site data clears the save, and Safari clears it by itself after seven days of use without a visit. A copy on the home screen is spared that.

To add it to the home screen, open Settings and choose **Add to your home screen**. It then plays offline too. On an iPhone the home screen copy has a save of its own, so carry your progress over with a code as below.

To move to another device or copy of the game, open Settings from the title screen, choose **Copy or bring in progress**, and paste the code in the other one. Bringing a code in keeps whichever is further along and loses nothing. Practice results stay on each device.

## The daily board

Everyone gets the same daily vigil, with the same fully built district and landmark for a town, and the first try of the day sets your mark. The shared board runs on a small score server in [`server/`](server): one Cloudflare Worker and a D1 database. For the board it keeps the day, the name a player typed, their light, nights and seconds, and a hash of a random key made on their device. It keeps no addresses.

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
| `3-content.js` | Spells and their variations, foes, gifts, paths, night events, gatherings, winters, keepers, goals, relics, feats, requests, outfits and the numbers to tune |
| `3-tree.js` | The town's buildings and what each one does |
| `4-state.js` | Saves and the rules of a night |
| `4-share.js` | Progress codes, and talking to the score server |
| `5-paint.js` | Pictures drawn once and kept, light that fades evenly, and small motions |
| `5-sound.js`, `5-town.js`, `5-wall.js` | Sound and vibration, the town's art, layout, map and wall |
| `6-spells.js` | What each rune's magic is made of: bursts, lightning, wind and falling stones |
| `6-light.js` | The dark that falls each night, the sun, and how lights and spells cut through it, and the lit sides and shadows of foes |
| `6-outfit.js` | What the pieces of an outfit look like on a mage, and how they move |
| `6-draw.js`, `6-events.js` | The field, and spells that linger, and the look of night events |
| `6-foes.js`, `6-fly.js` | The foes, and the opening flight |
| `7-screens.js`, `8-input.js` | Menus, touch, and the main loop |
| `7-install.js` | Adding to the home screen, and when to suggest a backup |
| `7-practice.js` | Practising runes, and bosses already met |
| `9-end.html` | Closes the page |

Anything detailed that holds still, such as a foe's body or the stones of the wall, goes through `kept` in `5-paint.js`: it is drawn once and then copied each frame. Only what moves is drawn live.

Three things sit beside the page and are not built: `manifest.webmanifest` and `icons/` describe the installed game, and `sw.js` keeps a copy of the page for playing offline. The page is always fetched from the network first, so a release needs no change to `sw.js`.

The game was called Long Vigil until version 71. The web address, the save key in `4-state.js`, the cache in `sw.js`, the `id` in the manifest and the score server keep the old name on purpose: changing any of them would break links, lose saves or split installs and boards.

The code is laid out by [Prettier](https://prettier.io), with its settings in `.prettierrc`. Run it before you build:

```sh
npx prettier --write "src/*.js" "tools/*.js" sw.js
```

To see how a change moves the difficulty, build first, then let a simulated player try it:

```sh
node tools/simulate.js 40 mid:1:hazel:25 ace:5:sorrel:33
```

To try a player who leans on one spell, name it and how often they reach for it:

```sh
node tools/simulate.js 40 ace:4:hazel:33:::EEE:0.5
```

To give that player's town its best keepsakes, end with the level they have reached:

```sh
node tools/simulate.js 40 mid:3:hazel:40:::::3
```

To have that player begin with a relic, give its name in `RELICS` and end with the level:

```sh
node tools/simulate.js 40 ace:8:hazel:40::::::stag:2
```

To play your own mage, give their runes and then the spells to vary:

```sh
node tools/simulate.js 40 ace:8:made+FMO+FO+OO:40
```

To compare a round of endless with the same winter begun fresh:

```sh
node tools/rounds.js 60 ace:hazel:33 3 4 5
```

What changed in each version is in [CHANGELOG.md](CHANGELOG.md).
