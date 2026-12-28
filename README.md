<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/header-dark.png">
  <img src=".github/images/header.png" alt="Lexiq Writer">
</picture>

# Lexiq Writer

A desktop app for writing papers in LaTeX. Source and PDF sit side by side, your references and submission checks are in the same window, and every project is an ordinary folder on your computer.

[Website](https://writer.lexiq.app) · [Download](https://github.com/lexiq-oss/writer/releases/latest) · [Setup guide](https://writer.lexiq.app/guide/) · [Report a problem](https://github.com/lexiq-oss/writer/issues/new/choose)

> Lexiq Writer is in beta. Keep backups of important work.

## Download

Get the file for your system from the [latest release](https://github.com/lexiq-oss/writer/releases/latest).

| System | File ending in |
|---|---|
| Mac with Apple silicon (M1 or later) | `arm64.dmg` |
| Mac with Intel | `x64.dmg` |
| Windows 10 or 11, 64-bit | `windows-x64.exe` |
| Ubuntu or Debian, 64-bit | `linux-amd64.deb` |
| Other Linux, 64-bit | `linux-x64.tar.gz` |

To compile, you also need TeX Live, MacTeX, MiKTeX or TinyTeX. The app checks for one and tells you what to install if it is missing.

### Opening the beta the first time

The beta is not signed by Apple or Microsoft yet, so your system asks before opening it.

- **Mac:** open the app once and close the warning. Then go to System Settings > Privacy & Security and choose **Open Anyway**.
- **Windows:** choose **More info**, then **Run anyway**.

You can check a download against `SHA256SUMS.txt` in the same release:

```sh
shasum -a 256 -c SHA256SUMS.txt --ignore-missing
```

## What is in this repository

This repository holds the installers, the issue tracker and the website. The app's source code is not public.

| Where | What |
|---|---|
| [Releases](https://github.com/lexiq-oss/writer/releases) | Installers, checksums and release notes |
| [Issues](https://github.com/lexiq-oss/writer/issues) | Bug reports and requests |
| [`tests/`](tests) | The check every release passes on Windows, Linux and Mac before it is published |
| [`gh-pages`](https://github.com/lexiq-oss/writer/tree/gh-pages) | The source of [writer.lexiq.app](https://writer.lexiq.app) |

## License

Lexiq Writer is free to use but is not open source. See [LICENSE](LICENSE). The open source components inside it are listed in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt). To report a security problem, see [SECURITY.md](SECURITY.md).
