# Prompt for Santhosh: build the AirLab APK (v0.2.0) from today's main

Paste the block below into your coding agent (Claude Code, Codex or similar), opened in the AirLab repo on the laptop that has the Android SDK. It follows `docs/prompts/apk-v0.2.0-prompt.md`, updated for main as of Dec 20: the microphone permission and version 0.2.0 are already merged (PR 27), the native speech plugin is in (PR 37), and nine experiments are ready. Sarvan chose a new release key on Dec 20, so v0.2.0 does not install over v0.1.0.

```text
You are building the Android APK of AirLab, an offline phone app (React + Vite PWA wrapped with Capacitor 6, appId com.weloveiqoo.airlab, repo sarvan-2187/airlab). The last release is v0.1.0. Build v0.2.0, signed with a new release key, from the current main. Other people and agents are working in the repo, so touch only the files listed below.

READ FIRST
README.md (section "Repository", the Android APK lines), AGENTS.md (rules), docs/prompts/apk-v0.2.0-prompt.md (the earlier plan; this prompt replaces its steps 1 and 2, which are already on main).

SET UP FROM A FRESH CLONE
git clone https://github.com/sarvan-2187/airlab && cd airlab      # or: git checkout main && git pull origin main
npm install
git checkout -b release/apk-v0.2.0
npm run typecheck && npm run lint && npm test && npm run build -w apps/web
All four must pass before you go on. If one fails, stop and report which one and its first error.

TOOLS (check each; if one is missing, say exactly what to install and stop)
- JDK 21 (java -version). The project uses Gradle 8.2.1, which does not run on newer JDKs. If several JDKs are installed, set JAVA_HOME to JDK 21.
- Android SDK with platform 35 and build-tools (zipalign, apksigner, aapt2). Set ANDROID_HOME, or create apps/web/android/local.properties with sdk.dir=<path> (it is git-ignored).
- adb, for the phone checks.

YOU MAY ONLY CREATE OR EDIT
- apps/web/android/app/build.gradle: version lines only, and only if a step below says so
- apps/web/android/app/src/main/AndroidManifest.xml: only if check 1 fails
- docs/release-v0.2.0.md (new: the release notes)
Nothing else. No changes in apps/web/src, packages/, the Java files or package.json. No new npm dependencies, no new Capacitor plugins.

STEP 1. CHECK WHAT IS ALREADY ON MAIN
- AndroidManifest.xml must have INTERNET, CAMERA, RECORD_AUDIO, MODIFY_AUDIO_SETTINGS and VIBRATE, the camera and microphone uses-feature lines with required="false", and the TTS_SERVICE query (for the native speech plugin). Report it. Add nothing else.
- build.gradle must say versionCode 2 and versionName "0.2.0". Leave it unless it says something else; then set those two values.
The experiments need: camera (pendulum, spring, viscosity), microphone (sonometer, resonance tube, Ask AirLab voice questions), vibration (feedback). Capacitor's WebView asks for camera and microphone at runtime when the page calls getUserMedia, as long as the manifest declares them.

STEP 2. BUILD
npm run build -w apps/web
cd apps/web && npx cap sync android
cd android && ./gradlew clean assembleRelease
Output: apps/web/android/app/build/outputs/apk/release/app-release-unsigned.apk

STEP 3. SIGN WITH A NEW RELEASE KEY
Sarvan decided on Dec 20 that v0.2.0 gets a new release key; the v0.1.0 key is not available. So v0.2.0 will not install over v0.1.0: anyone with v0.1.0 uninstalls it first.
a. Santhosh makes the key once, himself, in his own terminal, outside the repo. Do not run this yourself, because keytool asks for the passwords and they must not pass through you:
  mkdir -p ~/airlab-keys
  keytool -genkeypair -v -keystore ~/airlab-keys/airlab-release.jks -alias airlab -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=AirLab, O=WeLoveIQOO, C=IN"
  He keeps that file and both passwords safe (a password manager, not the repo or a chat), because every later update must be signed with the same key.
b. He then sets four environment variables in the terminal you run in: AIRLAB_KEYSTORE=~/airlab-keys/airlab-release.jks (full path), AIRLAB_KEY_ALIAS=airlab, AIRLAB_STORE_PASS, AIRLAB_KEY_PASS. If they are not set, stop and ask him. Never make a second key.
c. Sign and verify:
  zipalign -p -f 4 app-release-unsigned.apk aligned.apk
  apksigner sign --ks "$AIRLAB_KEYSTORE" --ks-key-alias "$AIRLAB_KEY_ALIAS" --ks-pass env:AIRLAB_STORE_PASS --key-pass env:AIRLAB_KEY_PASS --out airlab-v0.2.0.apk aligned.apk
  apksigner verify --verbose --print-certs airlab-v0.2.0.apk
Where the APK goes: outside the repo, or in apps/web/android/release-out/ with that folder added to .git/info/exclude. Never commit an APK, the keystore, key.properties or any password, and never print a password.

STEP 4. CHECK THE APK
- aapt2 dump badging airlab-v0.2.0.apk: versionCode 2, versionName 0.2.0, minSdk 22, the permissions from step 1.
- Size in MB, with v0.1.0's size for comparison (download it from the v0.1.0 release). The AI and speech runtimes are bundled, so it will be bigger. Report it if above 80 MB; change nothing.
- The signing certificate's owner (CN=AirLab, O=WeLoveIQOO, C=IN) and its SHA-256, from apksigner verify --print-certs. It will differ from v0.1.0's; that is expected.
- sha256sum of the APK.

STEP 5. TEST ON A PHONE (adb devices; Android 8 or newer; screenshot each with adb exec-out screencap -p > name.png)
  a. adb uninstall com.weloveiqoo.airlab (if v0.1.0 is on the phone), then adb install airlab-v0.2.0.apk installs cleanly.
  b. The Lab home opens. Ready now shows nine experiments: pendulum, spring, sonometer, resonance tube, viscosity, Ohm's law, tangent galvanometer, Vernier calipers, screw gauge. The rest of the manual list says Coming soon.
  c. The pendulum demo finishes and shows g, with the Lab Coach card; the spring demo shows k. Open the practical record of each: it shows the NCERT aim and precautions, and the L-T and L-T² graphs once there are three lengths.
  d. The camera opens for a real pendulum run (allow the permission when asked).
  e. The sonometer or resonance tube asks for the microphone and shows a live reading.
  f. Screw gauge: "Practise on a drawn screw gauge" draws, the thimble turns with a drag, and Check my answer marks each part.
  g. Read aloud speaks with the phone's voice (the native speech plugin); Ask AirLab answers "Why is my g low?" after a demo run.
  h. Settings > AI level: the model download offer appears (it needs Wi-Fi; you need not download). Without a model, the app runs on the Basic tier and every number and mistake still shows.
  i. Airplane mode on, force-stop and reopen: the app opens and a demo runs. Models and the speech model are never bundled in the APK; they download inside the app and stay in the WebView's storage.
  j. Dark mode (adb shell cmd uimode night yes, then no afterwards): the Lab home and one result screen are readable.

STEP 6. RELEASE NOTES
docs/release-v0.2.0.md, in the style of the v0.1.0 release notes: how to install, what is in this build, notes. Plain words, short sentences, no em dashes, no hype words. List only what a student can see, from the build you tested and from git log v0.1.0..main --oneline. Name the nine ready experiments. Under how to install, say that anyone with v0.1.0 uninstalls it first, because v0.2.0 has a new signing key. Say the AI model and the speech model are optional downloads inside the app, and without them the app uses written explanations. Claim nothing you did not see.

GIT
- Commit under your own name and email, with no AI co-author line (no Co-Authored-By trailer).
- Commit messages start with "release: ". One commit for any manifest or version fix (skip it if none was needed), one for the notes.
- Push only release/apk-v0.2.0. Never push to main, never force-push, never merge.
- Do not create the GitHub release. Sarvan reviews it and publishes v0.2.0 with the APK.

WHEN YOU STOP
Report: the branch and last commit; the APK path, size and SHA-256; the new signing certificate's SHA-256; the phone checks a to j as PASS or FAIL with screenshot names; anything you could not do and why.
```

## After it finishes

Santhosh sends Sarvan the report. Sarvan reviews release/apk-v0.2.0, merges the notes, and publishes a GitHub release `v0.2.0` with `airlab-v0.2.0.apk` attached by hand. The README's APK button already points to the latest release.
