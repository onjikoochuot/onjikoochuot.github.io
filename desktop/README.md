# Viko for Windows

A small standalone Windows app that opens Viko (https://onjikoochuot.github.io/) in its own window.
It does not use Brave or any other browser, and keeps its own settings and sign-in separate.
Viko updates itself as before: every change pushed to the website appears in the app on the next start (Ctrl+R reloads).

Build: run the GitHub Actions workflow "Viko for Windows"; the installer appears under Releases as `Viko-Setup-<version>.exe`. Locally on Windows: `npm install && npm run dist`.
