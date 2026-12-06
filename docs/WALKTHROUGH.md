# Building My CV as a Windows XP–Style Desktop Program

I wanted my CV to open as a small program instead of a PDF: a window that looks like the classic Windows XP "System Properties" dialog, with tabs for my details, experience, education and skills. This is the full story of how I built it, from the first idea to the finished app pushed to GitHub.

All commands in this walkthrough were typed in Command Prompt (press the Windows key, type `cmd`, press Enter). Nothing here needs PowerShell.

## 1. The idea

A PDF is flat, and a web page is just another web page. I wanted something that feels like opening a program. The plan was one XP-style window with four tabs (General, Experience, Education and Skills), filled with the content of my CV and built with Tauri, which turns plain HTML, CSS and JavaScript into a native desktop app. Keeping it to plain web technologies meant I could focus on the design instead of learning a framework.

## 2. Preparing the machine

Tauri builds the native shell with Rust, and Rust on Windows needs Microsoft's C++ build tools. The web part runs on Node.js, so you need that as well. I already had Node.js installed, which I confirmed by running `node -v` and getting a version number back. If that command prints "not recognized", install Node.js first.

### The C++ tools

My first attempt, a separate Build Tools install, stopped with a red error saying Visual Studio could not be installed to a nonempty directory. The cause was that Visual Studio Community 2026 was already installed on my machine, so the installer refused to put a second copy in the same folder. The fix was to stop installing and open the Visual Studio Installer instead, click **Modify** on the existing installation, and add the **Desktop development with C++** workload.

![Visual Studio Installer showing Visual Studio Community 2026](images/vs-installer.png)
*The Visual Studio Installer lists Visual Studio Community 2026 as installed. Its **Modify** button is where the C++ workload gets added.*

![Installer showing Done installing](images/restart-after-installation.png)
*The installation completed successfully. Restart Windows before going any further: the installer recommends it to clean up leftover files, and it's much easier than chasing odd errors later.*

### Rust

Rust comes with an installer called `rustup`. I downloaded it from rust-lang.org and ran it.

![The Install Rust page](images/rust-homepage.png)
*The Install Rust page on rust-lang.org detects Windows and offers `rustup-init.exe` in 32-bit, x64 and ARM64 versions. I downloaded the x64 one.*

![The rustup-init options screen](images/rust-install.png)
*The installer shows where Rust will live (`C:\Users\Admin\.cargo`) and the default settings: the stable toolchain, the default profile, and adding Rust's tools to the PATH. Pressing Enter accepts option 1, the standard installation.*

![Rust installed](images/rust-installed.png)
*"Rust is installed now. Great!" The installer downloaded six components: Cargo, Clippy, rust-docs, rust-std, `rustc` and rustfmt. It also reminds you to open a new shell so the updated PATH is loaded.*

After opening a new Command Prompt, I checked the install with `rustc --version`. It reported version 1.100.1, so Rust was ready.

## 3. The repository

On GitHub, I created a new empty repository called `xp-style-portfolio` with a short description. I left **Add README**, **Add .gitignore** and **Add license** switched off. Starting empty matters here, because my local folder already contained files, and a repo with its own README would have conflicted with them.

Then I connected the folder on my computer to the new repository:

```
cd /d D:\Documents\github\xp-style-portfolio
git init
git branch -M main
git remote add origin https://github.com/xavmamp/xp-style-portfolio
```

The `/d` in the first command is needed to switch to the D: drive. `git init` turned the folder into a Git repository, `git branch -M main` named its branch `main`, and `git remote add` linked it to GitHub. To check the link, I ran `git remote -v`, which listed `origin` pointing at my GitHub repository for both fetch and push.

The folder already held my documentation screenshots in a folder called `snapshot`, so from the start I staged only the project folder and left the screenshots out of the first commit.

## 4. The first run

I created the Tauri project in an `app` subfolder, so it stays separate from the screenshots.

```
npm create tauri-app@latest
```

I named the project `app`, kept the default identifier, then chose TypeScript / JavaScript, npm, the Vanilla template and the JavaScript flavor, which means plain HTML, CSS and JavaScript with no framework.

![Template created](images/tauri-app-created.png)
*Each answer is listed in green, and the tool ends with "Template created!" and the next commands to run.*

Then I installed the dependencies:

```
cd app
npm install
```

![npm install output](images/npm-install.png)
*`npm install` added two packages in two seconds and found no vulnerabilities.*

Then I started the app for the first time:

```
npm run tauri dev
```

The first run compiles all of Tauri's Rust code from scratch, and it took just over three minutes. Later runs only rebuild what changed, so they take seconds.

![app.exe running](images/tauri-running.png)
*The build finished and Cargo launched `target\debug\app.exe`. That opened Tauri's starter window, a "Welcome to Tauri" page with a name field and a Greet button, which confirmed every tool in the chain worked.*

### Naming the window

Program settings live in `src-tauri\tauri.conf.json`. File Explorer hid the `.json` part of the name, so the file showed up as `tauri.conf`. Its Type column still said "JSON File", which is how I knew it was the right one. (Ticking **File name extensions** under the **View** tab shows the full names.) I opened it in Notepad and changed the window title (and later swapped the long dash for a plain hyphen).

![tauri.conf.json in Notepad](images/tauri_conf_json.png)
*The `"title"` line inside the `windows` section now holds my name. Right below it, `"width": 800` and `"height": 600` set the window's starting size.*

![Window with the new title](images/tauri-title-bar-updated.png)
*After I saved the file, Tauri rebuilt the app on its own, and the title bar now reads "Xavier Mampouya - System Properties".*

## 5. Building the window

The starter project has three files that matter, all inside `app\src`: `index.html` for structure, `styles.css` for looks and `main.js` for behavior. I replaced each one in turn and checked the result after every change.

The routine was the same each time: open the file in Notepad, select everything with `Ctrl+A`, paste the new code over it, and save with `Ctrl+S`. While `npm run tauri dev` is running, the window reloads by itself, so the change shows up right away. The finished versions are in the repository: [`index.html`](../app/src/index.html), [`styles.css`](../app/src/styles.css) and [`main.js`](../app/src/main.js).

### Structure: `index.html`

I replaced the "Welcome to Tauri" page with a section for each tab, plus the OK, Cancel and Apply buttons. Each tab button carries a label, like `education`, that matches the `id` of its section. That link is how the tabs will find their content later.

![The unstyled window](images/page-unstyled.png)
*With structure only, all the content is in place, but the tabs are plain buttons, the headings are oversized and everything is left-aligned. It looks like an ordinary web page.*

### Looks: `styles.css`

I replaced the starter stylesheet with the XP colors, the tab and button borders, and grid layouts for the coursework and skills.

![The styled window](images/page-styled.png)
*The same content after styling: two tab rows, an orange line on the active tab, small blue headings, and OK, Cancel and a greyed-out Apply in the bottom corner.*

### Behavior: `main.js`

I replaced the starter script, which only handled the "Greet" button, with one that shows the clicked tab's section and hides the others. It also moves the top tab row to the bottom after a click, as real XP dialogs do, so the selected tab always sits against the content.

## 6. The finished tabs

With all three files in place, each tab works. Clicking one swaps the content and raises that tab.

![General tab](images/general-tab.png)
*General: name and role, a short summary, who the program is registered to, contact details and spoken languages.*

![Experience tab](images/experience-tab.png)
*Experience: four jobs, newest first, each with company, location, dates and three bullet points.*

![Education tab](images/education-tab.png)
*Education: the Bachelor's degree at WSB Merito, the 4.81 / 5.00 GPA and the seven relevant courses in two columns.*

![Skills tab](images/skills-tab.png)
*Skills: six categories, from programming languages to collaboration tools, laid out as a table.*

## 7. Shipping to GitHub

I staged only the project folder, so my screenshots folder stayed out of the commit:

```
git add app
git status
```

`git status` listed 34 project files as staged, with no `node_modules` or `target` among them, because Tauri's own `.gitignore` files exclude those. The `snapshot` folder appeared in red under "Untracked files", which meant Git saw it but would not save it. A warning about line endings (LF and CRLF) also appeared for `Cargo.lock`. It's harmless and only reflects a difference between Windows and Git.

Then I saved a snapshot and uploaded it:

```
git commit -m "feat(app): add XP-style CV window with tabs"
git push -u origin main
```

The push uploaded 44 objects and ended with `branch 'main' set up to track 'origin/main'`, so GitHub now had my project. I follow the Conventional Commits format (`type(scope): description`). `feat` marks a new feature, `docs` is for documentation and `style` is for visual tweaks.

### GitHub Desktop

For the screenshots, I used GitHub Desktop. The repository wasn't in its list, because I had created it from Command Prompt, so I added it with **Add**, then **Add existing repository…**, and chose the `xp-style-portfolio` folder. The Changes tab then listed the `snapshot` files, and I committed them as a separate commit: `docs: add development screenshots`.

## 8. Where it stands

The CV now runs as a desktop program in development mode: an XP-style window with four working tabs, saved and versioned on GitHub. It doesn't yet run as a standalone `.exe`.

Still to do:
- Make the **OK** and **Cancel** buttons close the window.
- Build a release version, so the program runs by double-clicking an `.exe`.
- Add a few finishing touches to the look.
