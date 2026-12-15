# ⚡ Ion Canticle UI

![Six instruments wired across an engraved energy plate](docs/ion-cover.svg)

[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-4E397B)](https://brajesh31-dev.github.io/ion-canticle-ui/) [![License](https://img.shields.io/badge/license-MIT-98703D)](LICENSE)

Six native browser instruments that make a value visible through material motion. Counterforce pulls two unlike structures against a shared junction; Transfer carries one signal through four gates; Reservoir lets a gauge settle as a valve opens. Original SVG and CSS by Brajesh Kumar. These are fictional interactions, not simulations or controllers for real equipment.

[Open the gallery](https://brajesh31-dev.github.io/ion-canticle-ui/) · [Quickstart](QUICKSTART.md) · [Architecture](docs/ARCHITECTURE.md) · [Motion choreography](docs/CHOREOGRAPHY.md)

## Contents

1. [Instrument collection](#instrument-collection)
2. [Integrate a control](#integrate-a-control)
3. [Motion and accessibility](#motion-and-accessibility)
4. [Test the original controls](#test-the-original-controls)
5. [Documentation and licensing](#documentation-and-licensing)

## Instrument collection

| Instrument | What to try | Runtime tag |
| --- | --- | --- |
| [Counterforce](https://brajesh31-dev.github.io/ion-canticle-ui/counterforce/) | Drag between a violet filament and a copper lattice, then release or cancel. | `ion-counterforce` |
| [Charge](https://brajesh31-dev.github.io/ion-canticle-ui/charge/) | Hold the native input or use the untimed alternative. | `ion-charge` |
| [Transfer](https://brajesh31-dev.github.io/ion-canticle-ui/transfer/) | Advance through the four named stages and pause the carrier. | `ion-transfer` |
| [Chain](https://brajesh31-dev.github.io/ion-canticle-ui/chain/) | Grow a contiguous chain from either edge rather than jumping through nodes. | `ion-chain` |
| [Polarity](https://brajesh31-dev.github.io/ion-canticle-ui/polarity/) | Switch between three native radio choices and watch paired surfaces respond. | `ion-polarity` |
| [Reservoir](https://brajesh31-dev.github.io/ion-canticle-ui/reservoir/) | Open the drain, observe a named low band, and refill. | `ion-reservoir` |

## Integrate a control

Serve this checkout over HTTP. To define only the flagship instrument, load `engine/counterforce.js` with its adjacent stylesheet. For all six, use `engine/ion.js`. Both can use custom element registration within a browser without a framework.

~~~html
<script type="module" src="./engine/counterforce.js"></script>
<ion-counterforce></ion-counterforce>
~~~

The [event contract](docs/API.md) distinguishes committed input from transient motion. Attach event listeners only to the controls your host embeds. See [Quickstart](QUICKSTART.md) for local installs and [Release](docs/RELEASE.md) for why a compatible tarball is not a public registry publication.

## Motion and accessibility

The flagship updates visible strain while the user drags, but an Escape or canceled touch restores its previous accepted split. Its native labeled range still works with a keyboard. Charge has a native untimed action; Transfer and Reservoir announce semantic changes instead of live frame noise. The original art remains usable without decorative motion. Review the [accessibility notes](docs/ACCESSIBILITY.md) and [timing diagrams](docs/CHOREOGRAPHY.md).

## Test the original controls

Node 20+ runs the runtime contracts, the local package check and static build. The separate Chromium suite exercises the deployed build, keyboard and pointer behavior, touch cancellation where applicable, authored thresholds, six isolated routes and reduced motion. Run the commands and see what they prove in [Verification](docs/VERIFICATION.md). Neither the preview nor the local pack test publishes a package.

## Documentation and licensing

- [Docs index](docs/README.md), [architecture](docs/ARCHITECTURE.md) and [asset pipeline](docs/ASSET_PIPELINE.md) show how the original visuals and native controls fit together.
- Review [Contributing](CONTRIBUTING.md), [Code of conduct](CODE_OF_CONDUCT.md), [Support](SUPPORT.md), and [Security](SECURITY.md) before collaborating or reporting an issue.
- [Privacy](PRIVACY.md), [Compatibility](COMPATIBILITY.md), and [Limits of use](DISCLAIMER.md) describe what the demonstration does and does not claim.
- Original code and illustration: © Brajesh Kumar. [MIT](LICENSE) · [Provenance](NOTICE).
