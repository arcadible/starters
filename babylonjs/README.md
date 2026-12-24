![Untitled Game banner](.arcadible/banner.png)

# Untitled Game

## A memorable tagline.

A brief, plain-text pitch for your game, in a sentence or two. It's shown in About when there's no description below, and may appear where your game is featured.

---

Tell players about your game here. This section becomes your game's description. It appears in the **About** section on the store page. Expand on your game, highlight its features, embed [PNGs and MP4s](https://developer.arcadible.com/references/arcadible-markdown#media) from the .arcadible/gallery directory, and format your description with [Arcadible Markdown](https://developer.arcadible.com/references/arcadible-markdown).

---

Everything after the last horizontal rule is ignored by Arcadible. Use this section for development notes, build instructions, or other repository documentation.

For larger projects, you can instead create an `arcadible.md` file to keep your store page content separate from your repository's `README.md`.

## Develop

The game is built with [Babylon.js](https://doc.babylonjs.com) and [Vite](https://vite.dev), into `.arcadible-public/`. It needs Node.js 22.12 or later, as Vite does.

A file the game loads by its address, such as a model, a texture, or a sound, goes in a `public/` folder beside `index.html`, which Vite copies into the build: `public/models/ship.glb` loads from `"models/ship.glb"`. Never put one in `.arcadible-public/`: each build empties it.

```sh
npm install
npm run dev     # a local server that reloads as you edit
arc serve       # the game as Arcadible serves it, in the Arcadible sandbox
arc deploy      # validate, build, publish, and wait until it's published
```

The version in `package.json` starts as a prerelease, `0.1.0-beta.1`, so `arc deploy` publishes to staging: a link to play and share. Release `0.1.0` when you're ready to give the game its store page.

The values you publish for the game, such as a daily puzzle or an event's switch, are JSON files in `.arcadible-data/values/`, which `arc serve` reads: `arc value set` writes one, making the folder, and publishes them with `--production` or `--staging` ([arc value](https://developer.arcadible.com/references/arcadible-cli/arc-value)).

### References

- [Arcadible Manifest](https://developer.arcadible.com/references/arcadible-manifest)
  - [game.title](https://developer.arcadible.com/references/arcadible-manifest#game.title)
  - [game.tagline](https://developer.arcadible.com/references/arcadible-manifest#game.tagline)
  - [game.bio](https://developer.arcadible.com/references/arcadible-manifest#game.bio)
  - [game.description](https://developer.arcadible.com/references/arcadible-manifest#game.description)
  - [game.gallery](https://developer.arcadible.com/references/arcadible-manifest#game.gallery)
