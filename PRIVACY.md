# Meredian privacy

Meredian stores data locally in the operating system's application data directory. It has no Meredian cloud account or analytics service.

- Account profiles and salted scrypt password hashes are stored in `users.json`.
- Tasks, notes, and preferences are stored in local workspace and settings files.
- Tide Vault credentials are encrypted with AES-256-GCM using a key derived from the master password.
- If you choose to stay signed in, `remembered-session.json` contains the user ID and master password encrypted by the OS encryption service. On macOS this uses Keychain. Signing out removes the saved session.
- Study Browser uses a persistent Chromium profile. Website providers control the validity and expiry of their sessions.
- Local diagnostic logs may be written for troubleshooting.

Opening websites, crawling permitted school portals, and checking for updates make network requests to those services. Exported workspace backups may contain personal academic information.
