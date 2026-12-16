# SMP Season 1

Rules page for the SMP. **Live:** https://minecraft.sawyerpham.dev

## Change the rules

Edit [`site/rules.md`](site/rules.md) and commit to `main`. The server pulls every 30 seconds and open pages check every 15, so everyone sees it in under a minute. No redeploy.

https://minecraft.sawyerpham.dev/edit.html previews the page as you type. It asks for a password, and it can't save. Saving is a commit here.

Blocks that draw something special, one `name: value` per line:

| Block | Draws |
| --- | --- |
| `facts` | The boxes at the top |
| `days` | The week strip, listing the play days |
| `nametags` | `green`, `yellow` and `red` nametags |
| `items` | Banned items. The name is a picture in `site/items/` |
| `border` | The map and the size table, as Overworld, Nether, End |

## Deploy, once

1. DNS: an A record for `minecraft` with the same IP as `poker`.
2. On the server: copy `compose.yml` to `~/minecraft` and run `docker compose up -d`.
3. Add [`Caddyfile.snippet`](Caddyfile.snippet) to the shared Caddyfile with a real password hash, then validate and reload Caddy. Never commit the hash.

Item icons are from [Mojang/bedrock-samples](https://github.com/Mojang/bedrock-samples).
