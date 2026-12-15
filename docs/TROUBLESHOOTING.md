# Troubleshooting

| Symptom | First check |
| --- | --- |
| Controls remain empty | Serve over HTTP and check that the module and adjacent CSS load at the same relative path. |
| Drag appears to work but the app sees no accepted event | For Counterforce, release the gesture or commit through the native range. Escape and touch cancellation intentionally emit nothing. |
| Charge isn't accepted on a tap | Use the hold interaction or the native untimed alternative. |
| Transfer or Reservoir seems quiet | Check the active action and named band; the controls don't emit every render frame. |
| Pages revision seems stale | Read the version marker, then check the exact deployed GitHub Actions run. |
| Local install does not have all tags | Use the umbrella import. The Counterforce export intentionally defines one tag. |

When filing an issue, share a stripped-down HTML fixture with fictional input. Keep private content out of screenshots and logs.
