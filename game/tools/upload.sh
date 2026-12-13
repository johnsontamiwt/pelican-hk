#!/usr/bin/env bash
# 將 index.html 用加密 FTP 傳上公司 hosting，再核對網上版。密碼只由環境變數 FTP_PASSWORD 攞；冇就即場問，唔會寫入檔案或者顯示。
set -euo pipefail
host=ftp.2gether.com.hk user=pelican site=pelicanride.hk
file="$(cd "$(dirname "$0")/../.." && pwd)/index.html"
[ "$(wc -c < "$file")" -gt 500000 ] && grep -q '</html>' "$file" || { echo 'index.html 唔完整，唔上載'; exit 1; }
[ -n "${FTP_PASSWORD:-}" ] || { read -rsp "FTP 密碼（$user）：" FTP_PASSWORD; echo; }
# 密碼經 stdin 交俾 curl，唔會出現喺程序列表。先傳做暫存名，傳齊先換名，玩家唔會撞到半個檔案。
p=${FTP_PASSWORD//\\/\\\\}; p=${p//\"/\\\"}
printf 'user = "%s:%s"\n' "$user" "$p" | curl --config - --ssl-reqd --silent --show-error --connect-timeout 20 --max-time 300 \
  -T "$file" -Q '-RNFR index.html.new' -Q '-RNTO index.html' "ftp://$host/public_html/index.html.new"
echo '上載完成，核對緊'
sum() { if command -v sha256sum >/dev/null; then sha256sum; else shasum -a 256; fi | cut -d' ' -f1; }
# 域名未生效都核對到：直接搵返部機。
ip=$(curl -so /dev/null --connect-timeout 20 -w '%{remote_ip}' "http://$host/")
want=$(sum < "$file")
for _ in 1 2 3 4 5 6; do
  got=$(curl -sL --max-time 60 --resolve "$site:80:$ip" --resolve "$site:443:$ip" "http://$site/" | sum) || true
  [ "$got" = "$want" ] && { echo "網上版一致：$want"; exit 0; }; sleep 5
done
echo "網上版唔一致：$got，應該係 $want"; exit 1
