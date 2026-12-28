#!/bin/sh
# Makes stroke-test.html: the game with a practice pad for joined strokes in front. It keeps its own save, and git leaves it out.
set -e
cd "$(dirname "$0")/../.."
sh tools/build.sh
python3 - <<'P'
import re
s = open('index.html').read()
def swap(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
swap("'long-vigil-v1'", "'long-vigil-stroke-test-save'")
swap('<title>Long Vigil</title>', '<title>Stroke test</title>')
s = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1A test page for a phone game about drawing runes. Nine two-rune spells can each be drawn in one stroke, such as two peaks, a spiral or a figure eight. A practice pad asks for each spell in one stroke and as two runes, times both, and shows what the game read. Test nights let you use the strokes in a fight on a paper-cut hillside in dusk colors.', s)
i = s.rindex('<script>')
s = s[:i] + open('tools/stroke-test/page.html').read() + s[i:]
swap('/*TEST*/', open('tools/stroke-test/page.js').read())
open('stroke-test.html', 'w').write(s)
P
