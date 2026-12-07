# Xavier Mampouya - System Properties

> My CV as a desktop mini-program styled like a Windows XP "System Properties" window, with tabs for General, Experience, Education and Skills. Built with Tauri.

![General tab of the CV window](docs/images/general-tab.png)

**[Read the build walkthrough](docs/WALKTHROUGH.md)**: how I made it, step by step, with screenshots.

## Run locally

You need [Node.js](https://nodejs.org), [Rust](https://www.rust-lang.org/tools/install) and, on Windows, the Visual Studio C++ build tools.

```
git clone https://github.com/xavmamp/xp-style-portfolio.git
cd xp-style-portfolio\app
npm install
npm run tauri dev
```

The first run compiles Tauri's Rust code from scratch, so it takes a few minutes.

## Tech

Tauri, with plain HTML, CSS and JavaScript.

## Credits

The Windows XP "System Properties" idea comes from [Saba Burduli's portfolio](https://sababurduli.dev/). This project is my own implementation built from my CV, and it doesn't reuse his code or content.

## License

The code is released under the [MIT License](LICENSE.txt).

The CV content (text, contact details and screenshots of it) is mine and isn't licensed for reuse.
