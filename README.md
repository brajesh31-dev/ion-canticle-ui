# Ion Canticle UI

Six browser-native controls with original vector mechanisms for energy transfer. Each control has its own state and no third-party runtime, downloaded font, or copied artwork.

## Try it

Run `python3 -m http.server 8080` from this repository and open `http://localhost:8080/`. The gallery links to a separate page for each control. The GitHub Pages URL is `https://brajesh31-dev.github.io/Ion-Canticle-UI/` after a successful deployment.

## Embed a component

Serve the `engine/` directory unchanged from your static host. Load the ES module and add one of the custom elements:

```html
<script type="module" src="./engine/ion.js"></script>
<ion-counterforce></ion-counterforce>
<ion-charge></ion-charge>
```

A bundler can import `ion-canticle-ui`; configure it to serve the colocated CSS URLs resolved through `import.meta.url`. The narrower `ion-canticle-ui/counterforce` entry registers only the flagship. An npm-format tarball does not imply publication to npmjs.com.

| Element | Mechanism |
| --- | --- |
| `ion-counterforce` | Two distinct force paths, responsive junction, threshold fracture and recoil |
| `ion-charge` | Real hold threshold, copper jaws, tension coil, and firing pulse |
| `ion-transfer` | Traversing carrier and physical gates at 24%, 56%, 84%, and completion |
| `ion-chain` | Extend or retract a contiguous five-node chain at its edges |
| `ion-polarity` | Opposing door leaves and field lines respond to a three-way value |
| `ion-reservoir` | A falling meniscus, gauge, drain valve, and usable/low/empty reserve |

Run `npm run check`, `npm run verify:pack`, and `npm run build` for the source, import and package contracts. Browser verification and release are documented in [API](docs/API.md), [Accessibility](docs/ACCESSIBILITY.md), and [Release](docs/RELEASE.md).

MIT © 2026 Brajesh Kumar; original implementation and vector artwork.
