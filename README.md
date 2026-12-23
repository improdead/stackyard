# Stackyard

Your stack, laid out in a yard. Isometric maps of what a system is made of and
what talks to what. A skill for Claude Code and Cursor.

![A small booking app, drawn as a stackyard](examples/pictures/infra-map.png)

That one was drawn from a [docker-compose file](examples/infra-map/docker-compose.yml).
It can also draw a system as a place people walk through:

![A sign-in, drawn as a gate, a barrier and rooms](examples/pictures/sign-in.png)

Everything in these pictures is made up.

## Install

```bash
git clone https://github.com/improdead/stackyard.git ~/.claude/skills/stackyard
```

Claude Code picks it up from there. Cursor's docs say it reads the same folder.

## Use

Type `/stackyard`, or just ask:

> Make a map of what we run on, from this docker-compose file.

## Draw by hand

The scripts need Node 22 and Chrome, and install nothing.

```bash
cd ~/.claude/skills/stackyard
node scripts/new.mjs ~/my-map            # then edit build.mjs
node ~/my-map/build.mjs                  # writes figure.html and figure.svg
node scripts/check.mjs ~/my-map          # overlaps, loose wires, small letters
node scripts/export.mjs ~/my-map         # a sharp PNG
```

## What's inside

- [SKILL.md](SKILL.md): the process, and the rules with the reason for each
- [references/drawing.md](references/drawing.md): the space, the parts, wires and layout
- [kit/](kit): the drawing code, with [every ready-made part](examples/pictures/parts.png)
- [react/Figure.tsx](react/Figure.tsx): the same figure in a React app, following live data
- [examples/](examples) and [scripts/](scripts)

The font, icons and logos belong to their makers. See [LICENSES.md](LICENSES.md).

For what happens step by step, there is
[Wobbleboard](https://github.com/improdead/wobbleboard).
