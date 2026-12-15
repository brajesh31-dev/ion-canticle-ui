# Choreography 🎛️

The painted mechanism should tell you when an action has happened without inventing a second source of truth. Do not force all six instruments into one transition.

| Instrument | Original material cue | Accepted state |
| --- | --- | --- |
| Counterforce | Light filament moves differently from rigid copper lattice; the junction responds to live strain. | Release or native input sets its split. Cancel restores the previous split. |
| Charge | Closure and a tense coil prepare the visible pulse. | A timed hold or an untimed alternative, not a mid-hold frame. |
| Transfer | A carrier travels through gates at discrete points. | Named milestones at 24%, 56%, 84% and completion. |
| Chain | Node connectivity changes at an exposed edge. | Only contiguous changes update the count. |
| Polarity | Paired leaves and directional lines represent the selected field. | Native radio choice. |
| Reservoir | Valve opening drives the declining painted fill while the gauge follows. | Announce named bands, not continuous frames. |

~~~mermaid
sequenceDiagram
 participant User
 participant Control
 participant Art
 participant Host
 User->>Control: Drag Counterforce
 Control->>Art: Show a transient strained pose
 alt Completed release
 Control->>Host: Event with accepted split and band
 else Cancel or Escape
 Control->>Art: Restore prior split
 Note over Host: No accepted event
 end
~~~

Reduced motion removes decorative flashing, recoil and transition travel but leaves actions, timing constraints and labels meaningful. See the [accessibility guide](ACCESSIBILITY.md) and use [verification](VERIFICATION.md) when changing how a control looks or responds.
