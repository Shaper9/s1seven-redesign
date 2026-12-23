# S1SEVEN homepage redesign

Five homepage concepts for [S1SEVEN](https://www.s1seven.com/), software that checks steel and material certificates. This is an unofficial design study, not the S1SEVEN website.

| Design | Idea |
| --- | --- |
| `#heat` | A glowing beam that cools as you scroll |
| `#coil` | A steel coil that unrolls its own record |
| `#tensile` | A test bar pulled until it breaks |
| `#inspect` | A wall of bars with one fault to find |
| `#flow` | Loose certificates gather into one clean record. Mostly GSAP, with one 3D moment |

## Run it

```
npm install
npm run dev
```

Then open the address it prints and switch designs with the bar at the bottom, or add the name to the address, for example `/#flow`.

The `site` folder is a plain website with no build step, so it can go on any static host as it is.

## What is where

- `site/main.js` switches between the designs
- `site/heat.js`, `coil.js`, `tensile.js`, `inspect.js` are the 3D scenes, built on `stage.js`
- `site/flow.js` and `flow.css` are the fifth design
- `site/designs.js` and `sections.js` hold the text and the shared page sections
- `site/vendor.js` is three.js and GSAP in one file. Run `npm run vendor` to rebuild it from `build/vendor.js`

## Credits

Deliveries, measurements and supplier figures are made-up examples. The S1SEVEN name and logo, the customer logos and the quotes come from the S1SEVEN website and belong to their owners. Built with [three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) (its standard licence) and [Geist](https://github.com/vercel/geist-font) (OFL).
