---
'@speedernet/ui': minor
---

`speed-dialog` is now 640px wide at most instead of 480px, enough for two columns of fields, and `--speed-dialog-max-width` sets this width for the whole application (`:root`) or one dialog; `speed-confirm-dialog` keeps 480px, and `:root { --speed-dialog-max-width: 480px; }` brings back the former width everywhere.
