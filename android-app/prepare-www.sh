#!/usr/bin/env bash
# Copies the web app into www/ for the Android build and adds the Android bridge.
# sw.js is left out on purpose: the app ships its files inside the APK.
set -euo pipefail
rm -rf www && mkdir www
cp index.html manifest.webmanifest icon.svg icon-192.png icon-512.png www/
cp android-app/bridge.js www/bridge.js
sed -i 's#</body>#<script src="bridge.js"></script></body>#' www/index.html
grep -q 'bridge.js' www/index.html
