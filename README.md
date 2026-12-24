# Shop catalogue

A plain website: no build step and nothing to install. Open `index.html`, or serve the folder.

- **Shop details, pieces, outfits:** `js/store.js`. The top of the list has an example piece to copy. Details left as `""` stay hidden, and the WhatsApp buttons copy a message until the number is in.
- **Photos:** save an ordinary upright photo in `img/` and name it in the piece, `photo: "blue-shirt.jpg"`. That is all a piece needs. About 1500 pixels tall is plenty. See-through cut-outs, like the samples, are optional and explained in `js/store.js`.
- **After any change:** run `node tools/make-pages.mjs`. It puts the shop's name into link previews, draws the preview pictures (needs Google Chrome) and lists any mistakes. It needs [Node](https://nodejs.org).
- **So returning visitors get the new version:** raise every `?v=` number in the three HTML files and `V` in `js/app.js`.
- **Before launch:** set `sampleNotice` to `false` and delete the `noindex` line in the three HTML files and in `tools/make-pages.mjs`.

Photo credits are in `PHOTOS.md`.
