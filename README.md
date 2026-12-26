# Meredian

Meredian is a local-first academic workspace for macOS and Windows. It includes a task calendar, Study Browser, encrypted Tide Vault, and Deep Focus timer.

## Run locally

Install Node.js 22 or newer, then run

```sh
npm ci
npm run dev
```

The desktop window opens after Vite starts. Use `npm run typecheck` and `npm test` to verify changes.

## Desktop controls

- On macOS, press **Cmd + Shift + M** to open the app while it is running. On Windows, use **Ctrl + Alt + M** or **Alt + Shift + M**.
- Closing the window hides it to the menu bar or system tray. Use **Quit** to exit completely. The global shortcut works while Meredian is running.
- The macOS menu bar displays the timer and offers start, pause, reset, 25-minute focus, 5-minute short break, and 15-minute long break controls. The menu and Deep Focus screen share one timer.
- **Keep me signed in on this device** saves the Meredian session using the operating system's encryption service. Sign out to remove it. If the OS keychain is unavailable, sign in again after quitting.
- School website sessions depend on each site's own cookies and sign-in policy.
- Launch at sign-in can be enabled in Settings. On macOS this requires an installed packaged app.

## Build and release

Build Windows installers on Windows and macOS installers on a Mac.

```sh
npm run build:win
npm run build:mac
```

Outputs are written to `release/`. macOS builds produce separate Intel and Apple silicon DMGs and ZIPs. Windows builds produce an NSIS installer and portable executable.

The GitHub Actions workflow verifies both platforms on pushes and pull requests. To publish, push a tag matching the package version, such as `v1.2.0`. The workflow builds both platforms and attaches the files to a GitHub Release. Update metadata points to the repository running the workflow.

For trusted macOS distribution, configure the repository secrets `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, and `APPLE_TEAM_ID` with a Developer ID certificate and notarization credentials. Without signing and notarization, Gatekeeper may warn or block the app and macOS automatic updates will not work. Windows signing can use `WIN_CSC_LINK` and `WIN_CSC_KEY_PASSWORD`.

## Data

See [Privacy](PRIVACY.md) and [Terms](TERMS.md). Workspace exports contain academic data. Keep backups somewhere safe. The master password cannot be recovered by Meredian.
