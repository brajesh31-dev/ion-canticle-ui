# Compatibility

The browser runtime uses custom elements, open Shadow DOM, SVG, modern CSS and ES modules. Serve the engine and relative styles over HTTP. A server-rendered app should register components on the client; imports don't register a tag where there is no DOM. Node 20+ runs build and package verification. The project targets modern browsers and validates behavior using Chromium.

Keyboard and pointer interactions are both first-class, and reduced motion preserves semantic state. Test the final embedding context with your own zoom, high-contrast settings and assistive technology before claiming support. The [verification guide](docs/VERIFICATION.md) lists automated checks and explains what they don't cover.
