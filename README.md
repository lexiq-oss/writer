<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/logo-on-dark.svg">
  <img src=".github/images/logo.svg" width="360" alt="Lexiq Writer">
</picture>

# Lexiq Writer

A free LaTeX editor for Mac, Windows and Linux. You write, read the PDF, look up references and check the paper in one window. Each project is an ordinary folder on your computer.

Website: [writer.lexiq.app](https://writer.lexiq.app). Guides: [writer.lexiq.app/guides](https://writer.lexiq.app/guides/).

Writer is in beta. Keep backups of important work.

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

## Use

The [setup guide](https://writer.lexiq.app/guide/) goes from the download to your first PDF. Our acronym package, [fastacro](https://github.com/lexiq-oss/fastacro), is built in.

Found a problem? Please [open an issue](https://github.com/lexiq-oss/writer/issues/new/choose) with your app version and system.

## Source code

The app's source is not public. This repository holds the installers, the issues and the [launch check](tests) that every release passes on Windows, Linux and Mac before it is published.

## License

Lexiq Writer is free to use but is not open source. See [LICENSE](LICENSE). The open source components inside it are listed in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt). To report a security problem, see [SECURITY.md](SECURITY.md).
