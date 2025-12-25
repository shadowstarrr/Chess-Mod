# Chess Mod

**Chess Mod** is an extension that allows you to use **plugins** on [chess.com](https://www.chess.com)!

---

## Table of Contents

1. [Requirements](#1-requirements)
2. [Installation](#2-installation)
3. [Build](#3-build)
4. [Load in Browser](#4-load-in-browser)
5. [Creating and Adding Plugins](#5-creating-and-adding-plugins)
6. [Creating Themes](#6-creating-themes)
7. [License](#7-license)

---

## 1. Requirements

You need a JavaScript runtime installed:

- [Node.js](https://nodejs.org/)
- [Bun](https://bun.sh/)
- Or any other JavaScript runtime

---

## 2. Installation

Clone this project:

```bash
git clone https://github.com/shadowstarrr/Chess-Mod
```
Or download the ZIP from GitHub and unzip it in your folder.

# 3. Build

# 4. Load in Browser

Follow the steps below (screenshots provided):

![1](/assets/1.png)
![2](/assets/2.png)
![3](/assets/3.png)
![4](/assets/4.png)
![5](/assets/5.png)
![6](/assets/6.png)

* Yay! Chess Mod is now working 🎉

# 5. Creating and Adding Plugins

* 1. Go to ./src/plugins/ — there is an example.ts file to guide you.
* 2. Create your plugin based on the example.
* 3. Import your plugin in index.ts:
```ts
import './yourfile.js';
```

# 6. Creating Themes (for theme.ts)

* 1. Download this [base CSS](/assets/example.css)
* 2. Modify it to your liking.
* 3. Add your theme to the project and import it like a plugin.

# 7. License

- This project is licensed under Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0).

Read the full license [here](/LISCENCE.md).

# 8. Disclaimer

* Any malicious, stolen, or illegal plugin created, distributed, or used with Chess Mod is not the responsibility of this project's author.

* Plugins are the sole responsibility of their respective creators and users.

> ⚠️ This software is provided "as-is", without any warranties. Use at your own risk.