# zekt-demo-consumer

The second of the two repositories behind the live demo on
[www.zekt.dev](https://www.zekt.dev/zekt-demo.html#dispatch).

[zekt-demo-provider](https://github.com/zekt-dev-org/zekt-demo-provider) builds a small web page and sends it, as one
event, to Zekt. This repository subscribes to that event and publishes the page. It has no token for the other
repository, and the other has none for this one.

```
visitor → zekt-demo-provider → Zekt → this repository → GitHub Pages
```

## What to look at

| File | What it shows |
|---|---|
| [`zekt-ship-it-consumer.yml`](.github/workflows/zekt-ship-it-consumer.yml) | Receiving an event: a plain `repository_dispatch`, with the payload at `github.event.client_payload.zekt.payload` |
| [`commit-pages.sh`](.github/scripts/commit-pages.sh) | Publishing when somebody else publishes at the same moment |
| [`wait-until-online.sh`](.github/scripts/wait-until-online.sh) | Reporting success only when the page answers |
| [`report-progress.mjs`](.github/scripts/report-progress.mjs) | How the demo page knows how far the run is. Only the demo needs this |

What the event carries reaches a script through `env:`, never as an expression inside `run:`. Copy that part too.

## Pages

Pages are served from `docs/` on `main`, at
`https://zekt-dev-org.github.io/zekt-demo-consumer/demo-<demo id>/`. A page is removed once it is more than 24 hours
old, by the nightly cleanup and by every new deploy.

## Variables

| Variable | Value |
|---|---|
| `ZEKT_DEMO_API` | Where progress is reported: `https://www.zekt.dev` |
