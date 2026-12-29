# Postcards from 2027

**[Open the interactive board](https://wickedbrat.github.io/postcards-from-2027/)** · [Board image](docs/cover.jpg) · [Phone wallpaper](docs/wallpaper.jpg)

What would it feel like to look back on a year we built together? Nine postcards imagine moments from December 2027. Open one to read the memory and stamp a first step toward making it happen.

[![Nine illustrated postcards about a shared future, from spring in Japan to chai on a rainy balcony](docs/cover.jpg)](https://wickedbrat.github.io/postcards-from-2027/)

## Try it together

1. Choose **Read letter**, then **Pick our next two stops**.
2. Pass the screen back and forth. Each person chooses a destination and seals their pick.
3. Open both tickets together. The choices disappear on reload.

The pencil edits a note, caption, first step or the letter. Drag the cards or choose **Arrange cards** to reorder them. **Save board** makes a picture, phone wallpaper or editable offline copy.

The published text is public. Each visitor’s changes and stamps stay in their browser when storage is available. An exported HTML copy includes their edited text and order. It leaves out stamps and destination picks. The board has no backend.

## Run locally

Open [docs/index.html](docs/index.html) from a local checkout in a browser. All illustrations, fonts and code are embedded.

To change the original text, edit [src/moments.js](src/moments.js). With Node.js 22 or newer, run the following from the repository root.

```sh
npm ci
npm run build
npm run artwork
npm test
```

GitHub Pages serves the committed `docs/` directory on `main`. Commit the rebuilt files with any changes to the source.

## Credits

Created with ChatGPT for the Handshake 2027 Vision Board challenge. The scenes and letter imagine a future together. The gouache-style illustrations were generated for this board. Fraunces, DM Sans and Caveat are distributed under the [SIL Open Font License](licenses/).
