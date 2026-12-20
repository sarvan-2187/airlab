# Prompt: rebuild the Android APK (v0.2.0)

Run this last, after the experiment branches are reviewed and merged, so the APK holds everything that is live. v0.1.0 had only the pendulum. Today `main` has six experiments, Ask AirLab, voice questions, the Mini model and the NCERT-ordered Lab home.

Paste into Codex (or any coding agent), opened in the AirLab repo on the machine that has the Android SDK:

```text
Read docs/prompts/apk-v0.2.0-prompt.md in this repo and do exactly what it says.
```

---

```text
You are rebuilding the Android APK of AirLab, an offline phone app (React + Vite PWA wrapped with Capacitor 6, appId com.weloveiqoo.airlab). The last release is v0.1.0 on GitHub (sarvan-2187/airlab). Build v0.2.0 from the current main. Other agents are working in the repo, so touch only the files listed.

SET UP
git checkout main && git pull origin main && npm install
git checkout -b release/apk-v0.2.0
npm run typecheck && npm run lint && npm test && npm run build -w apps/web   # must all pass first; if not, stop and report which fails

TOOLS NEEDED (check each; if one is missing say exactly what to install and stop)
- JDK 21 (java -version). Gradle 8.2 does not run on newer JDKs; set JAVA_HOME to a JDK 21 if several are installed.
- Android SDK with build-tools (zipalign, apksigner, aapt2). ANDROID_HOME, or apps/web/android/local.properties pointing to it.
- adb, if a phone is plugged in.

YOU MAY ONLY EDIT
- apps/web/android/app/src/main/AndroidManifest.xml
- apps/web/android/app/build.gradle (version lines only)
- docs/release-v0.2.0.md (new: the release notes)
Nothing else. No code changes in apps/web/src or packages. No new npm dependencies.

STEPS
1. Microphone permission. The app records audio now (Ask AirLab voice questions, the sonometer and the resonance tube). Add next to the CAMERA permission:
     <uses-permission android:name="android.permission.RECORD_AUDIO" />
     <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
     <uses-feature android:name="android.hardware.microphone" android:required="false" />
   Capacitor's WebView asks for the runtime permission when the page calls getUserMedia, as long as the manifest declares it. Add no other permission. INTERNET stays (the model downloads need it).
2. Version. In apps/web/android/app/build.gradle set versionCode 2 and versionName "0.2.0". The higher versionCode lets it install over v0.1.0.
3. Build.
     npm run build -w apps/web
     cd apps/web && npx cap sync android
     cd android && ./gradlew clean assembleRelease
   Output: app/build/outputs/apk/release/app-release-unsigned.apk
4. Sign with the team's release key, the same one as v0.1.0, so it installs as an update. The human gives you four environment variables: AIRLAB_KEYSTORE (path), AIRLAB_KEY_ALIAS, AIRLAB_STORE_PASS, AIRLAB_KEY_PASS. If they are not set, stop and ask. NEVER create a new key without asking: a new key means everyone must uninstall v0.1.0 first.
     zipalign -p -f 4 app-release-unsigned.apk aligned.apk
     apksigner sign --ks "$AIRLAB_KEYSTORE" --ks-key-alias "$AIRLAB_KEY_ALIAS" --ks-pass env:AIRLAB_STORE_PASS --key-pass env:AIRLAB_KEY_PASS --out airlab-v0.2.0.apk aligned.apk
     apksigner verify --verbose --print-certs airlab-v0.2.0.apk
   Keep the APK outside the repo, or in apps/web/android/release-out/ added to .git/info/exclude. Never commit the APK, the keystore, key.properties or any password, and never print a password.
5. Check the APK.
   - aapt2 dump badging airlab-v0.2.0.apk: versionCode 2, versionName 0.2.0, RECORD_AUDIO and CAMERA present, minSdk unchanged.
   - Size in MB, and v0.1.0's size for comparison (download it from the release). The speech and AI runtimes are bundled now (about 27 MB of WebAssembly before compression), so the APK will be larger. If it is above 80 MB, report it; do not change anything.
   - Compare the signing certificate SHA-256 with v0.1.0's (apksigner verify --print-certs on both). They must match.
   - If a phone is connected (adb devices): adb install -r airlab-v0.2.0.apk, then check and screenshot each (adb exec-out screencap -p > file.png):
       a. the Lab home loads: Ready now shows the six live experiments; the rest are Coming soon in NCERT order
       b. the pendulum demo finishes and shows g; the spring demo shows k
       c. one of vernier, screw gauge, Ohm's law and sonometer opens and its demo finishes; its 2D and 3D views both draw
       d. Learn with the professor plays on one of them
       e. the chat button opens Ask AirLab; "Why is my g low?" answers after a demo run
       f. the microphone button asks for the microphone permission (the speech model download needs Wi-Fi; just check the offer appears)
       g. airplane mode on, force-stop and reopen the app: it opens and a demo runs
       h. dark mode (adb shell cmd uimode night yes; set it back to no afterwards): the Lab home and one result screen are readable
6. Release notes: docs/release-v0.2.0.md in the style of the v0.1.0 notes (install steps, what is in this build, notes). Plain words, short sentences, no em dashes, no hype. List only what a student can see, from the build you tested and from git log v0.1.0..main --oneline. Name the six ready experiments and say the rest of the list is Coming soon. Say the on-device AI model and the 50 MB speech model are optional downloads inside the app; without them the app uses the Basic tier. Do not claim anything you did not see.

GIT
- Commit messages start with "release: ". One commit for the manifest and version, one for the notes.
- Push only the branch release/apk-v0.2.0. Never push to main, never force-push, never merge.
- Do not create the GitHub release. The human reviews and publishes it.

WHEN YOU STOP
Report: the branch and last commit; the APK path, size and SHA-256 (sha256sum); whether the signing certificate matches v0.1.0; the phone checks a to h as PASS or FAIL with screenshot names; anything you could not do and why.
```

## After it finishes

Tell Sarvan's Claude: "review release/apk-v0.2.0". It merges the manifest, version and notes. You then draft a GitHub release `v0.2.0` and upload `airlab-v0.2.0.apk` to it by hand. The README's APK button already points to the latest release.
