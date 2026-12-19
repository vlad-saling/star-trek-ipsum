Star Trek Ipsum
===============

Star Trek inspired placeholder text

Official page
[http://vlad-saling.github.io/star-trek-ipsum/](http://vlad-saling.github.io/star-trek-ipsum/)


Note: handcrafted paraphs are in content.json file

## Dev notes

Requires Node.js 18 or newer (tested on Node 22 LTS).

1) npm install
2) npm run build   (runs the grunt `production` task, writes the site to `docs/`)
3) npm run serve   (serves `docs/` locally)

`npx grunt watch` rebuilds `docs/` whenever something under `src/` changes.
`docs/` is the published GitHub Pages output, so commit it together with the source change.
