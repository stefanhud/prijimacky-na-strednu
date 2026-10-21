#!/bin/sh
# Publish the website (test9.stevoserver.work) to the Unraid server.
#
#   ./deploy.sh          copy site/ to the server – live immediately, the container mounts it
#   ./deploy.sh --setup  first time only: also create the nginx container (port 3090)
#
# Same setup as stevoserver.work: a stock nginx container mounts site/ and nginx.conf read-only,
# so page edits need no rebuild. After changing nginx.conf run: ssh $HOST docker restart prijimacky-web
set -e

HOST="${HOST:-root@192.168.1.168}"
DEST="/mnt/user/appdata/prijimacky-web"
# rsync ≥ 3.5 refuses to follow /mnt/user/appdata (a symlink owned by nobody), so upload to the real path.
RSYNC_DEST="/mnt/cache/appdata/prijimacky-web"
NAME="prijimacky-web"
PORT=3090

cd "$(dirname "$0")"

# style.css is cached for a week (browsers + Cloudflare), so tie its URL to its contents
v=$(md5 -q site/style.css | cut -c1-8)
for f in site/index.html site/ochrana-sukromia/index.html; do
  sed -i '' "s|style\.css?v=[0-9a-z]*|style.css?v=$v|" "$f"
done

# sitemap.xml: the two pages, each with the date of its last commit (today if it has none yet)
lastmod() { d=$(git log -1 --format=%cs -- "$1" 2>/dev/null); echo "${d:-$(date +%F)}"; }
cat > site/sitemap.xml <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://test9.stevoserver.work/</loc><lastmod>$(lastmod site/index.html)</lastmod></url>
  <url><loc>https://test9.stevoserver.work/ochrana-sukromia/</loc><lastmod>$(lastmod site/ochrana-sukromia/index.html)</lastmod></url>
</urlset>
EOF

rsync -avz --delete --exclude .DS_Store site nginx.conf "$HOST:$RSYNC_DEST/"

if [ "$1" = "--setup" ]; then
  ssh "$HOST" "docker inspect $NAME >/dev/null 2>&1 && echo 'container $NAME already exists' || docker run -d \
    --name $NAME --restart unless-stopped --memory 64m -p $PORT:3090 \
    -v $DEST/site:/usr/share/nginx/html:ro \
    -v $DEST/nginx.conf:/etc/nginx/conf.d/default.conf:ro \
    -l net.unraid.docker.webui=https://test9.stevoserver.work \
    nginx:1.27-alpine"
fi

ssh "$HOST" "curl -fsS -o /dev/null -w 'site answers: HTTP %{http_code}\n' http://127.0.0.1:$PORT/"
echo "Deployed to $HOST:$DEST"
