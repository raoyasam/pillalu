#!/bin/sh
# Serve the prototype locally. By default only this computer can open it (127.0.0.1).
# Add --lan to let phones on the same Wi-Fi open it too. That shares this whole folder (docs, deploy scripts) with everyone on the network, so use --lan only on a network you trust.
cd "$(dirname "$0")"
PORT=8080; BIND=127.0.0.1
for a in "$@"; do
  case "$a" in
    --lan) BIND=0.0.0.0 ;;
    [0-9]*) PORT="$a" ;;
  esac
done
echo "MathBridge prototype:  http://localhost:$PORT"
if [ "$BIND" = "0.0.0.0" ]; then
  IP=$(ipconfig getifaddr en0 2>/dev/null || hostname -I 2>/dev/null | cut -d' ' -f1)
  [ -n "$IP" ] && echo "On your phone (same Wi-Fi): http://$IP:$PORT   (whole folder is visible on this network)"
fi
python3 -m http.server "$PORT" --bind "$BIND"
