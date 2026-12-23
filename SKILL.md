---
name: stackyard
description: Draw what a system is made of as a crafted isometric figure, with solid blocks on white plates, names lying on the plates, real logos, and thin wires for what talks to what. Use this whenever someone wants a map of a system, an architecture or infrastructure picture, a cloud or server map, "what do we run on", "what talks to what", a drawing from a docker-compose, Terraform or config file, an isometric or 3D-looking illustration or graph, a system shown as a place people walk through (a gate, rooms, a barrier), or a figure inside an app that follows live data. Also when an architecture diagram looks bad, generic or crowded, even if they never say "isometric" or "stackyard". It holds the process, the taste rules, the drawing kit, React parts, and a script that finds overlaps, loose wires and unreadable names. Not for what happens step by step (use wobbleboard, if installed), charts of numbers (dataviz) or one richly detailed machine (anatomy).
---

# Stackyard

A picture here has one job: someone who knows nothing about the system looks at
it for ten seconds and can say how it works. This style comes from real work that
went through many rounds of "this looks bad" and "this is confusing"; the
rules below are what those rounds taught.

Look at these before you draw, they are the quality bar:

- `examples/pictures/infra-map.png`, a map, built by `examples/infra-map/build.mjs` from the docker-compose file beside it
- `examples/pictures/sign-in.png`, a scene, built by `examples/sign-in/build.mjs`
- `examples/pictures/parts.png`: every ready-made part, with its name

Then read `references/drawing.md`: the space, the parts, wires and layout.

## Is this the right skill?

| The reader asks | Use |
|---|---|
| "What is this made of, and what talks to what?" | this one, as a **map**: rows of things on plates |
| "What happens to someone who comes in?" and it works as a place, or it belongs inside an app | this one, as a **scene**: a gate, rooms, a barrier |
| "What happens, step by step? What when it goes wrong?" with more detail one click deeper | the `wobbleboard` skill, if installed |
| "How much, how many, over time?" | the `dataviz` skill |
| "How does this one mechanism work?" and it deserves a real machine with moving parts | the `anatomy` skill, if installed |

If the better one isn't installed, draw it here. If the person named this skill
or sent a reference in this style, that decides it.

## The process

**1. Write down the questions.** Before drawing, list the three to five
questions the reader has. For most systems they are: what are the parts, how does
someone get in, what talks to what, where does the data live, and what is ours
and what is someone else's. The figure has to answer them at a glance. If a part
of the picture answers none of them, leave it out.

**2. Collect facts, with their source.** Read the code, the config, the docs or
the live data, and write each fact as a line with where it came from. Every
name, number, logo and arrow in the picture must be on that list. People act on
these pictures and send them to customers, so an invented arrow is worse than a
missing one. Something that doesn't exist yet may be drawn, dashed and marked
"Planned". Something you could not check is left out, or you ask.

**3. Say it in one sentence.** Write the sentence the picture proves, in plain
words. It becomes the caption at the bottom left. If you can't write it, the
picture isn't ready to be drawn.

**4. Lay it out on paper first.** List the plates, from the top left where
things come in to the bottom right, and what stands on each. Work out positions
with numbers before you write any drawing code. `references/drawing.md` has the
sizes.

**5. Build from the kit.**

```bash
node <skill>/scripts/new.mjs <folder>          # then edit build.mjs and run it
node <skill>/scripts/add.mjs icon truck <folder>
node <skill>/scripts/add.mjs logo stripe <folder>
```

Use the ready-made parts, and make a new one when something important has none.
Don't replace the kit's look with your own: the consistency is what makes a set
of pictures feel made by one hand.

**6. Check until it is clean, then look.**

```bash
node <skill>/scripts/check.mjs <folder>      # names over edges, loose wires, wires through things, small letters
```

The checker finds what is measurably wrong. It can't see that a picture is dull,
lopsided or hard to follow, so open the PNGs it saves and look at them: whole,
at phone width, and zoomed into the busiest corner
(`scripts/shot.mjs <folder> out.png --zoom x,y,w,h`). Go through "What to look
for" below. Fix, run again.

**7. Show it, then polish in place.** Give the person the picture itself, not a
description. When they ask for changes, edit what they already liked. Keep a
copy of the folder before a big change, so going back is easy.

## Rules, and why

**Meaning**

- **One short plain note under each name.** A thing with only a name was called
  confusing; one with a paragraph was called overload. "API, 3 copies" is the
  right amount.
- **More detail goes in a close-up**, a second figure of one plate in the same
  style. Side drawers, tooltips full of text and footnotes were all rejected:
  they turn a picture back into a document.
- **Simplify means fewer words, not less truth.** Keep the data, move it to the
  close-up. On a summary show the counts and the one item that matters most.
- **Show the way in.** Start with who comes and the one door they use; the eye
  needs a place to begin.
- **Show the bad case** in a scene: who gets stopped, and where.
- **Say whose it is.** What is ours has a colour, what is someone else's is grey
  and stands on its own plate, named "OUTSIDE" or after its owner.

**Look**

- **A real logo or a shape instead of a word** wherever one exists: the
  nginx logo on the gate, a bell for the thing that sends reminders.
  People recognise a thing faster than they read its name.
- **Colour tells the groups apart.** One colour per plate in a map, and grey for
  what is outside. A scene has one strong colour, for its subject. When
  everything is coloured, nothing is.
- **Colour always means the same thing**: green for data, red only for a problem,
  ink for an attacker or a terminal, dashed for what isn't there yet or can't be
  read.
- **A small title, a legend, one sentence.** No subtitle, no intro, no paragraphs
  around it. Always light, never a dark version. The whole figure fits one screen.
- **A thing looks like what it is.** A database is disks, three copies are three
  servers on top of each other, files are in a bucket. A map of identical cubes
  is only a tidier box diagram.
- **No generic diagram look.** Rounded boxes joined by curves, tables dressed as
  diagrams, plain Excalidraw shapes and gradient cards were each called bad. If
  a screenshot could come from any tool, it isn't done.
- **Take a reference's finish, not its subject.** From a picture someone sends,
  copy line weight, spacing, type and how much is on it. Don't copy its layout
  onto a system that works differently.

**Words**

- Plain words a customer would use: "sends reminders", not "asynchronous
  notification service". Names in capitals, notes in lower case. No jargon, no
  marketing, no "seamless".
- Names, addresses and times in a picture are obviously made up (`shop.com`,
  `10:00:04`) unless they are the reader's own. Never put a secret, a real
  customer's data or an account number in one.

**When the feedback is short**

- "Looks bad" or "generic": change the finish (line, type, spacing, real logos),
  not the story.
- "Confusing": the way in or the groups aren't visible. Regroup the plates, or
  add a note per thing, before adding more things.
- "Too much": cut words and wires first, then move parts into a close-up.
- "Make it look better" about something they approved: polish that one. Moving
  things around or adding numbered badges was rejected as "worse design".

## What to look for

Read the PNG as someone who has never seen the system.

1. Cover the title. Is it still clear what the subject is?
2. Follow each wire with a finger. Does it start and end on something, and is
   there one obvious way in?
3. Is any plate half empty, or much fuller than its neighbours?
4. Are the gaps between plates alike? Do things that belong together share one?
5. Is there a big empty corner? Tighten the picture instead of filling it.
6. Read every word aloud. Would you say it like that?
7. Is each fact on your list, and is each important fact in the picture?

## Hand it over

| Wanted | Do |
|---|---|
| A picture for a deck, a chat, a document, a phone | `scripts/export.mjs <folder>`: a sharp PNG |
| A page to open or attach | `figure.html`, one file with everything in it. On a phone it scrolls sideways |
| An SVG | `figure.svg`. It carries its own font |
| A public link | Only when the person asks for one. Use their usual host, and check the page contains nothing private |
| A design tool (Paper, Figma) | Place the exported PNG. Pasted SVG loses fonts and styles. Use a new file name for each version, because these tools cache pictures by path |
| Inside a React app | `react/Figure.tsx`, explained at the end of `references/drawing.md` |

In a narrow chat window the names become unreadable, so attach the PNG, or cut
out close-ups.

Finish by telling the person what the picture shows, where the files are, what
you checked, and every fact you inferred or could not confirm.

## Files

- `kit/`: what `new.mjs` copies. `iso.mjs` draws, `parts.mjs` holds the ready-made parts, `build.mjs` is yours to edit
- `react/Figure.tsx`: the parts for a live figure
- `references/drawing.md`: how to draw
- `scripts/`: `new`, `add`, `check`, `shot`, `export`. They need Node 22 and any Chrome, and install nothing. Set `CHROME_PATH` if Chrome isn't found
- `LICENSES.md`: font, icons and logos
