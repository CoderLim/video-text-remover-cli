# video-text-remover-cli

[![npm version](https://img.shields.io/npm/v/video-text-remover-cli.svg)](https://www.npmjs.com/package/video-text-remover-cli)
[![license](https://img.shields.io/npm/l/video-text-remover-cli.svg)](https://github.com/CoderLim/video-text-remover-cli/blob/main/LICENSE)
[![node](https://img.shields.io/node/v/video-text-remover-cli.svg)](https://nodejs.org)
[![downloads](https://img.shields.io/npm/dm/video-text-remover-cli.svg)](https://www.npmjs.com/package/video-text-remover-cli)

**Remove burned-in text, subtitles, and watermarks from videos — from your terminal.**

Official command-line client for [Video Text Remover](https://videotextremover.org). Upload a video, run AI-powered removal, and download the cleaned result — all without opening a browser.

```bash
npm install -g video-text-remover-cli
video-text-remover remove demo.mp4 --mode auto
```

## Features

- **Auto text removal** — detect and erase burned-in text across the frame
- **Watermark removal** — target specific regions with normalized coordinates
- **Subtitle stripping** — remove hard-coded subtitles in one command
- **Job tracking** — poll status, watch until completion, browse history
- **Scriptable output** — `--json` flag for automation and CI pipelines
- **Zero dependencies** — built on Node.js 20+ with no runtime packages

## Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Commands](#commands)
- [Examples](#examples)
- [Configuration](#configuration)
- [Supported Formats](#supported-formats)
- [Development](#development)
- [Links](#links)
- [License](#license)

## Installation

**Global install (recommended):**

```bash
npm install -g video-text-remover-cli
```

This registers two commands: `video-text-remover` and the short alias `vtr`.

**One-off run with npx:**

```bash
npx video-text-remover-cli remove demo.mp4 --mode auto
```

**From source:**

```bash
git clone https://github.com/CoderLim/video-text-remover-cli.git
cd video-text-remover-cli
npm install && npm run build
npm link
```

## Quick Start

1. **Get an API key** — sign up at [videotextremover.org](https://videotextremover.org) and create a key under **Settings → API Keys**.

2. **Save your key locally:**

   ```bash
   video-text-remover config set --api-key sk_your_key_here
   ```

3. **Remove text from a video:**

   ```bash
   video-text-remover remove demo.mp4 --mode auto
   ```

The cleaned file is saved next to the input as `demo-no-text.mp4`.

## Commands

| Command | Description |
| --- | --- |
| `remove <file>` | Upload, process, and download the cleaned video |
| `status <jobId>` | Check job status (`--watch` to block until done) |
| `history` | List previous removal jobs |
| `config show` | Show resolved configuration |
| `config set` | Persist API key or base URL |

Run `video-text-remover --help` for the full option reference.

## Examples

### Auto-remove all text

```bash
video-text-remover remove demo.mp4 --mode auto
```

### Remove a watermark by region

Coordinates are normalized (0–1) as `x,y,width,height`:

```bash
video-text-remover remove clip.mp4 \
  --target watermark \
  --mode select \
  --box 0.8,0.05,0.15,0.1 \
  --output clean.mp4
```

### Strip hard-coded subtitles

```bash
video-text-remover remove movie.mp4 --mode subtitles --output movie-clean.mp4
```

### Watch a job until it finishes

```bash
video-text-remover status abc123 --watch
```

### List recent jobs as JSON

```bash
video-text-remover history --json
```

## Configuration

### Config file

Settings are stored at `~/.config/video-text-remover-cli/config.json`.

```bash
video-text-remover config set --api-key sk_your_key_here
video-text-remover config set --base-url https://videotextremover.org
video-text-remover config show
```

### Environment variables

| Variable | Description |
| --- | --- |
| `VIDEO_TEXT_REMOVER_API_KEY` | API key (overrides config file) |
| `VIDEO_TEXT_REMOVER_BASE_URL` | API base URL (default: `https://videotextremover.org`) |

CLI flags `--api-key` and `--base-url` take highest priority.

## Options Reference

### `remove`

| Flag | Values | Default | Description |
| --- | --- | --- | --- |
| `--target` | `text`, `watermark` | `text` | What to remove |
| `--mode` | `auto`, `select`, `subtitles` | `auto` | Detection strategy |
| `--quality` | `standard`, `advanced` | `standard` | Processing quality |
| `--box` | `x,y,w,h` | — | Normalized region (repeatable) |
| `--output` | path | auto-generated | Output file path |
| `--quiet` | — | off | Suppress progress logs |

### Global

| Flag | Description |
| --- | --- |
| `--api-key <key>` | API key |
| `--base-url <url>` | API base URL |
| `--json` | Machine-readable JSON output |

## Supported Formats

| Format | Text removal | Watermark removal |
| --- | --- | --- |
| MP4 | ✓ | ✓ |
| MOV | ✓ | — |
| WebM | ✓ | — |

## Development

```bash
npm run build    # compile TypeScript
npm test         # run tests
npm run check    # type-check only
```

## Links

- **Website:** [videotextremover.org](https://videotextremover.org)
- **Repository:** [github.com/CoderLim/video-text-remover-cli](https://github.com/CoderLim/video-text-remover-cli)
- **Issues:** [github.com/CoderLim/video-text-remover-cli/issues](https://github.com/CoderLim/video-text-remover-cli/issues)
- **npm:** [npmjs.com/package/video-text-remover-cli](https://www.npmjs.com/package/video-text-remover-cli)

## License

[MIT](LICENSE) © [CoderLim](https://github.com/CoderLim)
