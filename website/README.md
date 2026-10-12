# Website – test9.stevoserver.work

Landing page and privacy policy for the app (the App Store needs a public privacy-policy URL).
Same „Zošit“ look as the app (ruled paper, serif headings, sticky note, stamp). Plain HTML + CSS, no build step, no cookies, no analytics, no external fonts – the privacy page
promises that, so keep it true.

```
site/                       index.html, ochrana-sukromia/index.html, style.css, images
nginx.conf                  mounted read-only into a stock nginx:1.27-alpine container
deploy.sh                   rsync to Unraid (/mnt/user/appdata/prijimacky-web), --setup creates the container
```

## Preview locally

    python3 -m http.server 8091 --directory website/site

## Deploy

First time: `./deploy.sh --setup` – copies the files and starts the container `prijimacky-web` on
port 3090. Then in Cloudflare (Zero Trust → Networks → Tunnels → the tunnel → Public Hostnames)
add hostname `test9.stevoserver.work` (and keep the old `prijimacky.stevoserver.work` – older builds and store listings link to it) → service `http://192.168.1.168:3090`.

After that, every change: `./deploy.sh` (live immediately, it also bumps the `style.css?v=…`
stamp because the CSS is cached for a week). A change to `nginx.conf` needs
`ssh root@192.168.1.168 docker restart prijimacky-web`.

`img/screen-*.webp` (the „Ako to vyzerá“ strip) are written by `scripts/make-screenshots.js` from the store's raw
simulator shots. `og.png` (link preview), `img/icon.png`, `apple-touch-icon.png` and `favicon.png` are rendered from
the app icon in `assets/images` (see `scripts/make-icons.js` for the drawing).
