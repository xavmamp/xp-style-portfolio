# Luna - System Properties

> My CV as a desktop mini-program styled like a Windows XP "System Properties" window, with tabs for General, Experience, Education and Skills. Built with Tauri.

![General tab of the Luna CV window](docs/images/luna-system-properties.png)

**[Read the build walkthrough](docs/WALKTHROUGH.md)**: how I made it, step by step, with screenshots.

## Download

[Download the Windows program](release/app.exe?raw=true) and make your own CV. The single `.exe` opens the CV with a double-click. You can customize the CV directly in the program: open **Edit**, make your changes, and apply or save them. It runs on Windows 10 and 11. Windows may show a SmartScreen warning because the file isn't code-signed: click **More info**, then **Run anyway**.

## Run locally

You need [Node.js](https://nodejs.org), [Rust](https://www.rust-lang.org/tools/install) and, on Windows, the Visual Studio C++ build tools.

```
git clone https://github.com/xavmamp/xp-style-portfolio.git
cd xp-style-portfolio\app
npm install
npm run tauri dev
```

The first run compiles Tauri's Rust code from scratch, so it takes a few minutes.

In the app, use **Edit** to change the CV, **Apply** to preview
changes, and **OK** to save them on this computer and close the window. Cancel
restores the last saved version.

## Tech

Tauri, with plain HTML, CSS and JavaScript.

## Credits

The Windows XP "System Properties" idea comes from [Saba Burduli's portfolio](https://sababurduli.dev/). This project is my own implementation built from my CV, and it doesn't reuse his code or content.

## License

The code is released under the [MIT License](LICENSE.txt).

The CV content (text, contact details and screenshots of it) is mine and isn't licensed for reuse.
