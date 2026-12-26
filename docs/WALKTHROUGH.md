# Building My CV as a Windows XP–Style Desktop Program

I wanted my CV to open as a small program instead of a PDF: a window that looks like the classic Windows XP "System Properties" dialog, with tabs for my details, experience, education and skills. This is the full story of how I built it, from the first idea to the finished app pushed to GitHub.

All commands in this walkthrough were typed in Command Prompt (press the Windows key, type `cmd`, press Enter). Nothing here needs PowerShell.

## 1. The idea

A PDF is flat, and a web page is just another web page. I wanted something that feels like opening a program. The plan was one XP-style window with four tabs (General, Experience, Education and Skills), filled with the content of my CV and built with Tauri, which turns plain HTML, CSS and JavaScript into a native desktop app. Keeping it to plain web technologies meant I could focus on the design instead of learning a framework.

> **A quick note on the screenshots:** My Windows setup is customized with **RetroShell** and **OldNewExplorer** to look like Windows XP. Because of that, the window borders, title bars and taskbar in the screenshots below all have the classic XP look—including the installers, Command Prompt and the Tauri app itself. If you're following along on standard Windows 10 or 11, your windows will keep their modern borders while the inner app content stays the same.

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

## 3. The first run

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

Tauri sets the default window title from the project name, so the title bar starts out showing `app`. To change it to `Xavier Mampouya - System Properties`, I opened `app\src-tauri\tauri.conf.json` in Notepad, updated the `"title"` value inside the `"windows"` section, and saved with `Ctrl+S`. Because `npm run tauri dev` was still running, Tauri rebuilt and refreshed the window automatically.

![tauri.conf.json in Notepad](images/tauri.conf.json.png)
*The `"title"` line inside the `windows` section now holds my name.*

![Window with the new title](images/tauri-title-bar-updated.png)  
*After I saved the file, Tauri rebuilt the app on its own, and the title bar now reads "Xavier Mampouya - System Properties".*

## 4. Building the window

The starter project has three files that matter, all inside `app\src`: `index.html` for structure, `styles.css` for looks and `main.js` for behavior. I replaced each one in turn and checked the result after every change.

The routine was the same each time: open the file in Notepad, select everything with `Ctrl+A`, paste the new code over it, and save with `Ctrl+S`. While `npm run tauri dev` is running, the window reloads by itself, so the change shows up right away. The finished versions are in the repository: [`index.html`](../app/src/index.html), [`styles.css`](../app/src/styles.css) and [`main.js`](../app/src/main.js).

### Structure: `index.html`

I replaced the "Welcome to Tauri" page with a section for each tab, plus the OK, Cancel and Apply buttons. Each tab button carries a label, like `education`, that matches the `id` of its section. That link is how the tabs will find their content later.

![The unstyled window](images/page-unstyled.png)  
*With structure only, all the content is in place, but the tabs are plain buttons, the headings are oversized and everything is left-aligned. It looks like an ordinary web page.*

### Looks: `styles.css`

I replaced the starter stylesheet with the XP colors, the tab and button borders, and grid layouts for the coursework and skills. At this stage, the window gets its visual styling, but it only shows the General view and cannot switch tabs yet because `main.js` has not been updated with the click-handling script.

### Behavior: `main.js`

I replaced the starter script, which only handled the "Greet" button, with one that shows the clicked tab's section and hides the others. It also moves the top tab row to the bottom after a click, as real XP dialogs do, so the selected tab always sits against the content.

## 5. The finished tabs

With all three files in place, each tab works. Clicking one swaps the content and raises that tab.

![General tab](images/general-tab.png)  
*General: name and role, a short summary, who the program is registered to, contact details and spoken languages.*

![Experience tab](images/experience-tab.png)  
*Experience: four jobs, newest first, each with company, location, dates and three bullet points.*

![Education tab](images/education-tab.png)  
*Education: the Bachelor's degree at WSB Merito, the 4.81 / 5.00 GPA and the seven relevant courses in two columns.*

![Skills tab](images/skills-tab.png)  
*Skills: six categories, from programming languages to collaboration tools, laid out as a table.*

At this point, the tabs worked in development, but the footer buttons still needed behavior and the app needed a standalone build.

## 6. A standalone program

The next milestone was a release build: a Windows executable that could be opened without starting the development server. I added a copy to the repository's `release` folder and linked it from the README.

The four tabs worked, but their contents were still fixed in the HTML. To let someone adapt the CV without editing source files, I needed to separate the data from the window and add an editing interface.

## 7. Moving the CV into data

I started by creating `data.js` inside `app\src`. Its `defaultCv` object holds the information for all four tabs: general details and sections, jobs, degrees and coursework, and skill categories. These defaults are included in the app.

![Creating data.js in Command Prompt](images/create-data-js.png)  
*A new `data.js` file in the source folder. The CV data would move here from the HTML.*

Before changing the display, I imported the object into `main.js` and temporarily logged it to check that the module loaded correctly.

![Importing and logging the CV object](images/updated-main-js.png)  
*At this intermediate stage, `main.js` imports `defaultCv` and sends it to the console.*

![CV object in DevTools](images/new-js-object-in-dev-tool-console.png)  
*DevTools shows the four parts of the object: education, experience, general and skills.*

Once the data was available, I emptied the tab sections in `index.html` and updated `main.js` to build their contents from the object. The tab buttons and their matching section IDs stayed in place, so tab switching could continue to work.

![Empty tab sections in index.html](images/updated-index-html.png)  
*The sections are empty at this stage because JavaScript will fill them from the CV data. The footer controls were added back later.*

## 8. Adding Edit Mode

### Keeping changes on the computer

I added `storage.js` to load and save the CV through `localStorage`. On launch, the app uses saved data if it is available and passes the basic shape check; otherwise it starts with a copy of the built-in defaults. The app keeps a separate working copy for edits.

![Storage functions in storage.js](images/storage-js-content.png)  
*The `load` and `save` functions keep storage access in one place. Saving reports whether it succeeded, and loading falls back to the defaults when needed.*

The saved data lives in the app's storage on that computer, not inside the executable. That keeps the program distributable as a single `.exe` without putting an extra CV file beside it. The development app and the release executable use separate storage.

### From a button to editable tabs

I first added **Edit** as blue text at the bottom-left. At this stage it was only a visual control: clicking it didn't yet make the CV editable.

![Early Edit button](images/edit-button-non-responsive.png)  
*The first version of Edit appeared in the footer before its behavior was connected.*

I then brought back the **OK**, **Cancel** and **Apply** buttons and connected their states to Edit Mode.

![Footer buttons restored](images/buttons-back.png)  
*In the normal view, Edit and OK are available; Cancel and Apply start disabled.*

The editable fields came next, one tab at a time. General has a required name, an optional role and sections. Experience has jobs and bullets; Education has degrees, sections and coursework; Skills has categories and individual skills. The app checks required names and titles and drops empty optional entries when changes are applied.

![Editable General tab](images/editable-fields.png)  
*Edit Mode replaces the General view with plain-text fields. Cancel is available, while Apply waits for a change.*

**Apply** updates the view and leaves Edit Mode without saving to storage. **OK** saves and closes. **Cancel** restores the last saved CV, including undoing changes that had been applied but not saved.

### Closing with unsaved changes

Closing the window also needs to account for edits. If there are unsaved changes, the app asks whether to save them: **Yes** saves and closes, **No** closes without saving, and **Cancel** returns to the app. Required fields are checked before saving.

![Unsaved changes warning](images/close-warning.png)  
*The warning offers all three choices while preserving the editing window behind it.*

## 9. Building and checking the updated app

With Edit Mode in place, I built a standalone executable again from the `app` folder:

```
npm run tauri -- build --no-bundle
```

Tauri produced `app\src-tauri\target\release\app.exe`. I ran the build and tested the editing and saving flow, including renaming the executable. A user doesn't need to install or run Tauri to open it, although Windows needs the Microsoft Edge WebView2 Runtime.

At this point, the earlier executable in `release` had not yet been replaced. The window title and product name still needed a change before another build and release check.

## 10. Naming Luna

I named the product Luna and changed the window title to "System Properties". I also generated Tauri's icon files from the Luna logo and built the executable again.

![Luna's System Properties window](images/luna-system-properties.png)<br>
*The General tab with the new window title and Luna icon in the title bar.*

I copied the new `app.exe` into `release` and updated the README download link.

## 11. Renaming the executable

To match the product name, I renamed the executable in `release` to `luna.exe` and updated the README download link. I also set `mainBinaryName` to `luna` in `tauri.conf.json`, so that future builds produce `luna.exe` instead of `app.exe`.

## 12. State of affairs

The rebuilt executable shows the Luna icon in File Explorer, but the taskbar still shows the old icon. That issue remains open.
