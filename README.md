# Jewelry

Gold maple leaf earrings: 3D models, drawings and a site in Russian (the default), English and Turkish for jewelers.

- `index.html`, `style.css`, `app.min.js`: the site. Plain static files, so it runs on GitHub Pages, Cloudflare Pages or any web host.
- `models/<design>/<size>/`: STEP, STL, OBJ, FBX, GLB, DXF, SVG, PNG and PDF for each ring size, in mm. `models.json` holds the volumes that the weights come from.
- `renders/`: photo-like pictures of the 30 mm pair.
- `source/`: the parametric CAD source (3D Builds in Claude).
- `web/`: the site's script and its texts in all three languages.
- `tools/`: the scripts that made the files.

## Change the site

`npm install`, edit `web/`, then `npm run build`. To try it: `python3 -m http.server`, then open http://localhost:8000.

## Host it on Cloudflare Pages

Connect this repo, leave the build command empty and set the output folder to `/`.

## Prices

The page reads gold and silver from gold-api.com and exchange rates from open.er-api.com in the visitor's browser. If they can't be reached, it shows `prices.json` and says when that was saved.

## Before making a piece

Weights are calculated and exclude casting waste. No earring has been made or worn yet, so have a jeweler check the design first. Use a nickel-free alloy.
