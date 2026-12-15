# Component API

Each component owns its native controls and visual state in open shadow DOM. Two instances do not share values. Custom events bubble and cross the shadow boundary. There are no current public setters; use the visible control, and listen to its events.

| Element | Event | Detail | When |
| --- | --- | --- | --- |
| ion-counterforce | `ion-counterforce` | `{value: number, threshold: "balanced" or "filament" or "lattice"}` | Committed release or slider change only; not cancelled drags |
| ion-charge | `ion-charge` | `{method: "pointer", "keyboard", "alternative" or "assistive"}` | Fired discharge only |
| ion-transfer | `ion-transfer` | `{value: number, stage: number}` | Stage changes; breakpoints at 24, 56, 84, and 100 |
| ion-chain | `ion-chain` | `{first, last, count}` | Effective chain change, one-based endpoints |
| ion-polarity | `ion-polarity` | `{polarity: "attract", "neutral" or "repel"}` | Native radio selection |
| ion-reservoir | `ion-reservoir` | `{value: number, level: "empty", "low", "reserve" or "full"}` | Changes of named reserve band, not every frame |

Counterforce: 26% or below fractures the violet filament, 74% or above fractures the copper lattice, and the range between balances. Touch cancellation or Escape restores the previously committed split. The filament and lattice use independent path geometry; the visual junction is driven by the same value as the native slider.

Charge: the hold threshold is 650ms for both pointer and keyboard. The optional native alternative action fires without a timed gesture to support users who cannot hold a button. Pressing Escape or losing capture does not commit a discharge.

Transfer runs only while explicitly active. The reservoir decays only while the drain is open. Disconnecting an element cancels owned timers and scheduled frames. Controls dispatch no network requests or analytics.
