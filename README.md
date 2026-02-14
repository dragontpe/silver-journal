# Silver Journal

A development results and learning tracker for analog film photographers. Log your development sessions, track what worked, and refine your recipes over time.

<!-- ![Silver Journal screenshot](screenshot.png) -->

## Features

- **Session logging** — Record every development session: film, developer, dilution, time, temperature, agitation, and more
- **Results tracking** — Rate results, assess contrast, grain, shadow/highlight detail, and sharpness after scanning
- **"Next Time" notes** — The core learning loop. Write what you'd change, and it surfaces automatically next time you use the same film+developer combo
- **Smart recipe pre-fill** — When you develop the same film+developer combination again, one click copies the recipe from your last session
- **Lookup & Compare** — Filter sessions by any field, then select 2-3 to compare side-by-side with differences highlighted
- **Gear management** — Track your cameras, lenses, film stocks, and developers with usage counts
- **Insights** — See your most-used combos, best-rated films and developers, development frequency over time
- **Data export/import** — Full JSON backup and restore
- **Dark theme** — Default dark UI with light theme toggle
- **Fully offline** — All data stored locally in SQLite. No cloud, no accounts, no telemetry

## Build from Source

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Rust toolchain](https://rustup.rs/) (via rustup)
- Tauri CLI: `cargo install tauri-cli --version "^2"`
- macOS: Xcode command line tools (`xcode-select --install`)
- Windows: Visual Studio Build Tools with C++ workload

### Development

```bash
git clone https://github.com/dragontpe/silver-journal.git
cd silver-journal
npm install
cargo tauri dev
```

### Production Build

```bash
cargo tauri build
```

Output:
- macOS: `src-tauri/target/release/bundle/dmg/`
- Windows: `src-tauri/target/release/bundle/msi/`

## Tech Stack

- **Tauri v2** (Rust backend, web frontend)
- **React + TypeScript + Vite**
- **Tailwind CSS**
- **SQLite** via rusqlite (bundled)

## License

MIT
