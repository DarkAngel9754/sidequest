#!/usr/bin/env bash
# Puts the Side Hustle icons and version number into the generated android/ project.
set -euo pipefail
BUILD="${1:-1}"
RES=android/app/src/main/res
cp -r android-app/res/* "$RES/"
cat > "$RES/mipmap-anydpi-v26/ic_launcher.xml" <<'X'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
X
cp "$RES/mipmap-anydpi-v26/ic_launcher.xml" "$RES/mipmap-anydpi-v26/ic_launcher_round.xml"
G=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${BUILD}/; s/versionName \"[^\"]*\"/versionName \"1.${BUILD}\"/" "$G"
grep -E 'versionCode|versionName' "$G"

# Dark launch screen with the app icon instead of the default splash image
find "$RES" -name 'splash.png' -delete
cat > "$RES/drawable/splash.xml" <<'X'
<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#160c1b"/>
</shape>
X
sed -i 's#<item name="android:background">@drawable/splash</item>#<item name="android:background">@drawable/splash</item>\n        <item name="windowSplashScreenBackground">\#160c1b</item>#' "$RES/values/styles.xml"
grep -q windowSplashScreenBackground "$RES/values/styles.xml"
