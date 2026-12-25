# S1SEVEN homepage redesign

Nine homepage concepts for [S1SEVEN](https://www.s1seven.com/), which replaces material test certificates with signed, verifiable data that is checked against the buyer's requirements before it is issued. This is an unofficial design study, not the S1SEVEN website.

| Design | Idea |
| --- | --- |
| `#heat` | A glowing beam that cools as you scroll |
| `#coil` | A steel coil that unrolls its own record |
| `#tensile` | A test bar pulled until it breaks |
| `#inspect` | A wall of bars with one fault to find |
| `#flow` | Loose paper certificates become one signed record. Mostly GSAP, with one 3D moment |
| `#gauge` | The buyer's specification is a steel ring gauge. Change a value and see if the bar fits |
| `#spark` | The sparks of a steel on a grinding wheel become its spectrum, then its signature |
| `#tonnes` | A 20-tonne coil stands on one sheet of paper. Add one typo and it falls |
| `#mill` | A walk through a steel mill, following one heat from the arc furnace to the coil yard |

## Run it

```
npm install
npm run dev
```

Then open the address it prints and switch designs with the bar at the bottom, or add the name to the address, for example `/#flow`.

The `site` folder is a plain website with no build step, so it can go on any static host as it is.

## What is where

- `site/main.js` switches between the designs
- `site/heat.js`, `coil.js`, `tensile.js`, `inspect.js`, `gauge.js`, `spark.js`, `tonnes.js`, `mill.js` are the 3D scenes, built on `stage.js`
- `site/flow.js`, with `flow.css` and `motion.js`, is the GSAP-led design
- `site/designs.js` and `sections.js` hold the text and the shared page sections
- `site/check.js` is the live certificate check that every design uses
- `site/mill/` holds the steel mill: the packed model with its baked light, 4K and 2K textures, and reflections. The scripts that made it are in `build/mill/` (Python, Blender's `bpy` and one C file)
- `site/vendor.js` is three.js and GSAP in one file. Run `npm run vendor` to rebuild it from `build/vendor.js`

## Credits

Deliveries, measurements and supplier figures are made-up examples. The S1SEVEN name and logo, the customer logos, the quotes and the industry photos come from S1SEVEN and belong to their owners. Built with [three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) (its standard licence) and [Geist](https://github.com/vercel/geist-font) (OFL).
