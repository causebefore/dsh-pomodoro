<div align="center">

<h1>🍅 dsh-pomodoro</h1>

<p>Start focus sessions and breaks from the DeepSeek Harness sidebar on desktop or web.</p>

<p>
  <strong>English</strong> ·
  <a href="./README.zh.md">简体中文</a>
</p>

<p>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="npm version" src="https://img.shields.io/npm/v/dsh-pomodoro.svg?logo=npm"></a>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="npm monthly downloads" src="https://img.shields.io/npm/d18m/dsh-pomodoro.svg"></a>
  <a href="https://www.npmjs.com/package/dsh-pomodoro"><img alt="Node.js version" src="https://img.shields.io/node/v/dsh-pomodoro.svg?logo=node.js"></a>
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img alt="DSH rc releases" src="https://img.shields.io/badge/DSH-rc%20releases-4B8BF5"></a>
  <a href="https://github.com/awesome-dsh-plugin/awesome-dsh-plugin"><img alt="Awesome DSH Plugin" src="https://awesome-dsh-plugin.com/badge.svg"></a>
  <a href="https://github.com/causebefore/dsh-pomodoro/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/npm/l/dsh-pomodoro.svg"></a>
</p>

<p>
  <a href="#interface-preview">Interface Preview</a> ·
  <a href="#highlights">Highlights</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#usage">Usage</a> ·
  <a href="#settings-and-notifications">Settings and Notifications</a> ·
  <a href="#troubleshooting">Troubleshooting</a>
</p>

</div>

> **Compatibility:** DeepSeek Harness is evolving quickly, so this plugin tracks rc releases only: development and verification target rc baselines, with no commitment to intermediate prereleases such as alpha. The DSH version each release targets is noted in its [Releases](https://github.com/causebefore/dsh-pomodoro/releases) notes; after upgrading DSH, confirm compatibility against the release notes.

## Interface Preview

Supports light and dark themes, a compact mini mode, and configuration through DSH plugin settings.

<table>
  <tr>
    <th align="center">Light theme</th>
    <th align="center">Dark theme</th>
  </tr>
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-light-en.png" alt="Pomodoro floating panel in the light theme" width="280"></td>
    <td align="center"><img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-dark-en.png" alt="Pomodoro floating panel in the dark theme" width="280"></td>
  </tr>
</table>

### Mini mode

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-mini-en.png" alt="Mini Pomodoro panel showing only the phase, countdown, and primary control" width="240">
</p>

### Settings

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-settings-light-en.jpg" alt="Pomodoro settings in the DSH plugin detail page, light theme" width="800">
</p>

<details>
<summary>Settings in the dark theme</summary>

<p align="center">
  <img src="https://raw.githubusercontent.com/causebefore/dsh-pomodoro/main/docs/images/pomodoro-settings-dark-en.jpg" alt="Pomodoro plugin settings in the dark theme" width="800">
</p>

</details>

## Highlights

- **Native DSH integration:** Open Pomodoro from the sidebar and manage its options from the DSH plugin settings page.
- **Complete timer controls:** Start, pause, reset, or skip a phase, with a circular progress indicator, phase status, and completed-focus count.
- **Cross-session recovery:** Reloading DSH—or reopening it after closing a tab or restarting the browser—resumes from the original deadline. If the active phase expired while DSH was closed, it is settled once.
- **Low-distraction mini mode:** Collapse the panel to the phase, countdown, and primary control while retaining drag, expand, and close actions.
- **Configurable cycles:** Choose separate focus, short break and long break durations. By default, every fourth completed focus session earns a long break.
- **Focus statistics:** See today’s completed sessions and time, a year of activity and a breakdown by project and session.
- **Completion feedback:** Always receive an in-app DSH reminder when a phase ends, with optional sound and background system notifications.
- **DSH language support:** Follows the DSH global locale for Chinese and English. Switching languages updates the mounted plugin UI without resetting the timer or unsaved settings draft.
- **Interface-aware:** Adapts to DSH light and dark themes, keyboard operation, and the reduced-motion preference.

## Requirements

| Component | Requirement |
|---|---|
| DeepSeek Harness | v0.6.0 targets `0.3.0-rc.1` and `0.3.0-rc.2` and retains support for older hosts |
| Node.js | DSH 0.3.0-rc.2 from npm requires `^24.22.3` or `>=26.13.1` |
| DSH profile | `web` for browsers or `desktop` for the desktop app |
| pnpm | Available from the command line |

## Quick Start

Install the plugin into the `web` profile.

```powershell
dsh plugin --profile web add dsh-pomodoro
```

Then start or restart DSH Web.

```powershell
dsh web
```

The plugin is loaded when the 🍅 button appears at the bottom of the sidebar.

On hosts with a More menu, Pomodoro still opens from the 🍅 button at the bottom of the sidebar. Panel pinning options in More do not move this button.

### macOS desktop app

On macOS, launch the desktop app once to initialize its profile and quit it. Install with the bundled CLI, then reopen the app.

```sh
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add dsh-pomodoro
```

### Install from the DSH UI

Prefer staying in the Web UI? Two community companions can install this plugin for you:

- **[dsh-market](https://github.com/dsh-market/dsh-market)** — install it once with `dsh plugin --profile web add dshmarket` and restart `dsh web`, then open **Settings → Plugin Market**, search for `dsh-pomodoro`, and install it with one click. The plugin goes live after a page refresh.
- **[dsh-find-plugin](https://github.com/awesome-dsh-plugin/dsh-find-plugin)** — install it once with `dsh plugin --profile web add dsh-find-plugin` and restart `dsh web`, then just tell the agent: "install the dsh-pomodoro plugin for DSH". It finds the plugin and runs the install for you; refresh the browser when it finishes.

## Usage

Click the sidebar 🍅 button to open or close the panel. Drag the title bar to reposition it. Narrow windows use mini mode by default. If the sidebar opens as a drawer, it closes when you open the timer. Your layout choice and drag position persist across reloads. Press Esc inside the panel to close it and return focus to the sidebar. The timer keeps running.

The expanded timer shows your place in the current cycle on this device. For example, “Focus · 3/4” means you’re on the third session and will get a long break after completing the fourth.

| Control | Behavior |
|---|---|
| Start / Pause / Resume | Pause and resume the current phase without losing time |
| Reset | Restore the current phase to its full duration and pause it. Available once the phase starts |
| Skip | Switch from focus to a short break or from a break to focus, then wait for a manual start. Skipped sessions do not count toward the cycle or statistics |
| Mini / Expand | Switch between the low-obstruction layout and full controls |

### Focus statistics

[Light theme](docs/images/pomodoro-stats-light.png) · [Dark theme](docs/images/pomodoro-stats-dark.png)

After completing a focus session, select **Stats** at the bottom of the expanded timer to see today's totals, the last 7 days and all-time totals. Hover over or tap a date in the 365-day calendar to see its details. Scroll horizontally on narrow screens. Filter by day, week or year, then expand a project to see its sessions.

Each focus period belongs to the DSH session and workspace selected when it starts. Switching workspaces or resuming a paused timer preserves that choice. Only completed focus periods count, using the local date of the original deadline. Pauses, breaks, resets and skips add no time. The timer also works without an active session.

Desktop and web share statistics when both run the updated plugin with the same `DSH_HOME`. Opening the timer or statistics panel refreshes the totals from the host. Each client keeps its own timer and long-break cycle.

The host saves statistics in `$DSH_HOME/storages/pomodoro/stats.sqlite`, under `~/.dsh/storages/pomodoro/` by default. It groups counts and durations by day and session, retaining dates, session IDs, titles and project names for 365 days. All-time counts and durations persist. The plugin does not read chat messages.

After upgrading, reopen the desktop app and each web address in the browser you previously used. Existing statistics are imported automatically. Older counts without recorded durations add no time. If syncing fails, the client keeps pending records and retries on reconnection or when you reopen the panel. **Wait for sync before clearing site data.** Synced statistics stay on the host.

## Settings and Notifications

Click the gear in the expanded timer to open settings. If your host does not offer this shortcut, use **Plugins → Pomodoro** in the sidebar or **Settings → Plugins → Plugin configuration → Pomodoro** on older hosts.

| Setting | Default | Behavior |
|---|---:|---|
| Focus duration | 25 minutes | Full duration of each focus phase; accepts an integer from 1 to 240 minutes |
| Short break | 5 minutes | Choose 1 to 240 minutes |
| Long break | 15 minutes | Choose 1 to 240 minutes |
| Focus sessions per long break | 4 | A long break replaces the short break after every 1 to 12 completed sessions |
| Start breaks automatically | On | Start the break when a focus phase ends naturally |
| Start the next focus session automatically | Off | Start the next focus session when a break ends naturally |
| Play a sound when a phase ends | Off | Play the completion sound three times; a preview is available |
| Send system notifications in the background | Off | Send a browser notification while the DSH page is in the background |

If the current phase has not started, a new duration takes effect immediately. Running or paused timers keep their original duration.

On newer DSH hosts that persist remote settings, authenticated remote browsers can also save settings or restore defaults. On initial page load, Pomodoro waits for the host settings before starting a timer or settling a phase that expired while the page was closed, avoiding default durations or automatic-start options. Older hosts without remote settings continue to use the defaults.

### Migrating older settings

On hosts with the newer settings system, the plugin automatically reads the `dsh-pomodoro` section of `$DSH_HOME/settings.yaml`, falling back to `settings.yaml.imported` when the original is absent. It imports only the eight valid fields listed above and only fills fields that are not explicitly configured in the newer configuration. The original file is preserved; invalid fields are skipped with a diagnostic in the host log.

The host saves the imported values and an internal completion marker in one write. Select **Restore defaults** to use the settings inherited from the host. Restarting DSH will not import the old values again. If reading or writing fails, existing configuration is preserved. Fix the old file format or permissions and restart to retry, or configure the plugin from its detail page.

On newer hosts, saving settings and restoring defaults each use one atomic update. A concurrent change or failed write displays an error and preserves your draft; review the current settings before retrying.

### Completion feedback

- **In-app DSH reminder:** When a phase ends naturally, DSH shows a reminder even if the panel is closed. Select **Start break**, **Start long break**, or **Start focus** in the reminder to begin the next phase. If the phase starts automatically, the reminder shows what started.
- **Sound:** Off by default. After enabling and saving it, each naturally completed phase plays the sound three times. **Preview** works without saving first.
- **System notification:** Off by default. When enabling it for the first time, allow notifications in the browser prompt and then select **Save**. Notifications are sent only while the DSH page is in the background or does not have focus.
- **Test notification:** Select **Test notification** under **Reminders** to request a silent notification without enabling or saving background notifications. Clicking a system notification asks DSH to come to the foreground and opens the Pomodoro panel.

When every DSH page is closed, the browser cannot play the sound or send a notification at the exact deadline. The next DSH launch restores the timer and settles and reports the expired active phase once.

System notifications require DSH to be served from `localhost`, `127.0.0.1`, or HTTPS, and the DSH page must remain open. The in-app reminder continues to work if sound or system notifications are unavailable.

## Updating and Removing

```powershell
# Update the plugin
dsh plugin --profile web update dsh-pomodoro

# Remove the plugin
dsh plugin --profile web remove dsh-pomodoro
```

Restart `dsh web` after either command.

The plugin declares its compatibility range through `engines.dsh` for newer hosts and retains peer dependency declarations for older hosts. Each Release lists the rc versions actually tested and the scope of that verification.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `'pnpm' is not recognized` during install or update | `dsh plugin` forwards to pnpm on PATH: run `npm install -g pnpm` and retry |
| `dsh web` fails to start because port 3080 is in use | A previous instance is still running: find the PID with `netstat -ano \| findstr :3080`, end it with `taskkill /PID <pid> /F`, then restart |
| No 🍅 button in the sidebar | Confirm you are on the `web` profile and ran `dsh plugin --profile web add dsh-pomodoro`, then restart `dsh web` |
| The previous settings entry is missing | On newer hosts, use sidebar **Plugins → dsh-pomodoro**; older hosts retain **Settings → Plugins → Plugin configuration** |
| Older settings were not imported | Check the `dsh-pomodoro` migration diagnostic in the host log; fix the old file format or permissions and restart, or configure the plugin from its detail page |
| System notifications never arrive | Check browser notification permission and keep the DSH page open; see [Completion feedback](#completion-feedback) |

## Links

- [npm package](https://www.npmjs.com/package/dsh-pomodoro)
- [Releases](https://github.com/causebefore/dsh-pomodoro/releases)
- [Issue tracker](https://github.com/causebefore/dsh-pomodoro/issues)
- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)

## License

[MIT](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the licenses covering React/ReactDOM and third-party assets such as the CC0 completion sound.

## Development and Maintenance

<details>
<summary><strong>Show local development, project structure, and release workflow</strong></summary>

### Local development

```powershell
git clone https://github.com/causebefore/dsh-pomodoro.git
Set-Location dsh-pomodoro
dsh plugin --profile web add .
npm run check
npm pack --dry-run
```

The project has no build step: `lib/client.js` is the browser bundle that is published directly. Daily development happens on `dev`; `main` only receives versions that have completed release checks.

### Project structure

| Path | Responsibility |
|---|---|
| `lib/index.js` | Node/Cordis entry point, official settings section, read-only config fallback and statistics sync |
| `lib/focus-stats.js` | Host SQLite storage, deduplication and daily totals for the last 365 days |
| `lib/migrate-settings.js` | Restricted legacy settings reads, validation, and one-time migration |
| `lib/client.js` | Browser timer engine, React UI, slot registration, locale messages, and settings synchronization |
| `assets/sounds/deep-ding.mp3` | Source for the CC0 completion sound; its runtime bytes are embedded in the client bundle |
| `docs/plugin/` | English and Chinese plugin descriptions included in the npm package |
| `docs/images/` | Chinese and English README screenshots plus the GitHub Social Preview image |
| `docs/security-review.zh.md` | Pre-release security checks and notes on false positives |
| `cordis.patch.yml` | Inserts the plugin service into the DSH Web composition |
| `package.json` | Exports, peer ranges, bundle declaration, and npm publication allowlist |
| `.github/workflows/publish.yml` | Trusted Publishing workflow from a GitHub Release to npm |

### Release workflow

Keep validation reports, review results, and test screenshots for each version in `docs/local/`. Git ignores this directory.

1. Complete development and validation on `dev`, then update the version in `package.json`.
2. Merge `dev` into `main` through a release pull request.
3. Create a stable GitHub Release from the corresponding `main` commit with a name matching `vX.Y.Z`.
4. The publish workflow validates the version, tag, and `main` ancestry, runs syntax and package checks, and publishes through npm Trusted Publishing.

</details>
