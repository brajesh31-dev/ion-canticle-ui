# Architecture 🧩

The six independent demos and the gallery use the same browser-native components. The engine is a delivery folder for the shared implementation and flag­ship; visual SVG/CSS and event rules stay in the component. The runtime needs no server logic, package service, data feed, font kit or physical control.

~~~mermaid
flowchart LR
  Input["Native control or captured pointer"] --> Draft["Component-local draft"]
  Draft -->|Release or supported input| Commit["Accept value or milestone"]
  Draft -->|Cancelled| Restore["Restore last committed state"]
  Commit --> Presentation["Render geometry and text"]
  Commit --> Boundary["Emit the instrument-specific event"]
  Preference["Reduced motion"] --> Presentation
  Boundary --> Host["Optional host note"]
~~~

The runtime registers tags idempotently. The isolated Counterforce entry imports the flagship only. A host can place multiple controls without shared settings. Listen for the component-specific event; there is no public setter or back channel for host state. Timers/frames live inside the relevant element and are canceled when disconnected.

The static build copies HTML routes, local JavaScript, styles, and all linked project guides. The version manifest identifies the precise commit. The package check tests the umbrella and isolated flagship export offline. These are distinct verification paths. See [API](API.md), [Choreography](CHOREOGRAPHY.md) and [Verification](VERIFICATION.md).
