# Side Hustle

A goofy side-quest tracker for home workouts, errands and self care. Jobs, side hustles, random encounters, fake cash, a Hot Streak and a Mission Passed screen.

The Upkeep tab holds the self care side: morning and bedtime routines, sleep, a 10 minute tidy, grooming on a cooldown, and protein servings. Upkeep never pays cash. It raises the Condition stat and counts as a day for the Hot Streak. The bad day button on the Board shrinks a day to four small things and protects your stats.

It's a plain installable web app (PWA): `index.html` holds everything, `sw.js` makes it work offline, and `manifest.webmanifest` lets Android install it. Progress is saved in the browser on your phone.

Hosted with GitHub Pages from the `main` branch.

Live at https://darkangel9754.github.io/sidequest/

## Android app (APK)

The same app also comes as a real Android app you install from a file. Every push to `main` builds a fresh signed APK with GitHub Actions (`.github/workflows/android.yml`) and posts it on the Releases page.

Download link that always points at the newest build:
https://github.com/DarkAngel9754/sidequest/releases/latest/download/side-hustle.apk

What the app adds over the website version:
- Real phone notifications on job days, for morning and bedtime routines, and for errands, at the reminder times set in the app.
- Saving a backup or the calendar file opens Android's share sheet (Drive, Files, email, Calendar).
- Works fully offline; the web files ship inside the APK.

How it's built: [Capacitor](https://capacitorjs.com) wraps the web files (`android-app/prepare-www.sh` copies them and adds `android-app/bridge.js`), then `android-app/patch-android.sh` adds the icons, dark launch screen and version number. `android-app/side-hustle.jks` is the signing key. It's committed on purpose so every build has the same signature and installs over the last one as an update. This is a personal app, so that's fine here; never install a Side Hustle APK from anywhere except this repo's Releases page.

The app keeps its own progress, separate from the website on your phone. Use Save backup file in one and Load a backup in the other to move progress across.
