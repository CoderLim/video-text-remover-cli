# video-text-remover-cli

Command-line client for [Video Text Remover](https://videotextremover.org). Remove burned-in text, subtitles, and watermarks from videos through the hosted API.

## Install

```bash
npm install -g video-text-remover-cli
```

Or run from source:

```bash
git clone https://github.com/CoderLim/video-text-remover-cli.git
cd video-text-remover-cli
npm install
npm run build
npm link
```

## Setup

1. Create an API key at **Settings → API Keys** on [videotextremover.org](https://videotextremover.org/settings/apikeys).
2. Save it locally:

```bash
video-text-remover config set --api-key sk_your_key_here
```

Or export environment variables:

```bash
export VIDEO_TEXT_REMOVER_API_KEY=sk_your_key_here
export VIDEO_TEXT_REMOVER_BASE_URL=https://videotextremover.org
```

## Usage

Remove text automatically:

```bash
video-text-remover remove demo.mp4 --mode auto
```

Remove a watermark region (normalized coordinates):

```bash
video-text-remover remove clip.mp4 \
  --target watermark \
  --mode select \
  --box 0.8,0.05,0.15,0.1 \
  --output clean.mp4
```

Poll a job:

```bash
video-text-remover status <jobId> --watch
```

List recent jobs:

```bash
video-text-remover history --json
```

## Commands

| Command | Description |
| --- | --- |
| `remove <file>` | Upload, process, and download the cleaned video |
| `status <jobId>` | Check job status (`--watch` to block until done) |
| `history` | List previous removal jobs |
| `config show` | Show resolved configuration |
| `config set` | Persist API key / base URL |

## Options

### `remove`

- `--target text|watermark` — default `text`
- `--mode auto|select|subtitles`
- `--quality standard|advanced`
- `--box x,y,w,h` — normalized region, repeatable
- `--output <path>` — output file path
- `--quiet` — hide progress logs

### Global

- `--api-key <key>`
- `--base-url <url>`
- `--json`

## Development

```bash
npm run build
npm test
```

## License

MIT
