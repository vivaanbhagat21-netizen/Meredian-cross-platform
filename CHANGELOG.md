# Changelog

## 1.0.1 — Local AI and crawler improvements

- Added Ollama setup, local model downloads, and optional review of uncertain crawl results.
- Distinguished assignments from announcements and shared resources using LMS types, links, and submission evidence.
- Added a transparent title bar with a white Meredian logo and a timer display toggle.

## 1.0.0 — Cross-platform release

- Added macOS Intel and Apple silicon packaging and a cross-platform release workflow.
- Added a macOS menu bar Pomodoro timer with focus and break presets, pause, and reset.
- Added optional OS-encrypted remembered sign-in and sign-out cleanup.
- Added a macOS open shortcut and platform-specific desktop integration.

## 1.1.0 — Interactive Tutorial, Auto-Launch & Release Build
- **Onboarding:** Replaced the passive video/slideshow tour with a 5-step interactive sandbox walkthrough covering Helm, Study Browser crawler, Deep Focus, Calendar, and Saved Logins.
- **Windows Integration:** Switched Startup auto-launch and Start Menu shortcut creation to native `shell.writeShortcutLink` with `AppUserModelId` stamping and portable `.exe` support; unpacked tray/toast icons (`asarUnpack`) and retained active toast references to prevent premature GC.
- **LMS Crawler:** Upgraded background SPA crawling retries, fixed numeric date regex escaping and mojibake, added numeric slash/dash date parsing, and expanded crawler unit tests.
- **Release Readiness:** Added `electron-updater` with GitHub Releases publishing (`vihaanbokil/Meredianwindowsv2`), bumped version to `1.1.0`, and removed the empty `backend/` directory.

## 1.0.0 — Release Readiness Hardening
- **Security:** Added strict IPC channel allowlists in `electron/preload.cjs`, fixed `isDomainPermitted` substring matching, moved `crawl:background` script execution to main-process trusted source, validated `setWindowOpenHandler` URLs, hardened production CSP, and replaced PowerShell hotkey spawning with native `globalShortcut`.
- **Reliability:** Added React `ErrorBoundary`, rotating file logging (`logs/meredian.log`), exact `.exe` matching for Deep Focus app sealing, master password rotation (with Tide Vault re-encryption), and JSON workspace backup import.
- **Cleanup & Docs:** Removed unused Revision Atelier dependencies/handlers, updated `README.md`, and added `PRIVACY.md`, `TERMS.md`, `LICENSE`, automated tests, and CI release workflow.
