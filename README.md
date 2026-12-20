# ARM6PDF

> Note: The install script currently only works for Debian based systems.

## Installation

This is as easy as cloning the repo and running the install script.

```bash
git clone https://github.com/SayA-Gamestudio/arm6pdf.git
cd arm6pdf
sudo sh ./install.sh
```

## Uninstall

This is very easy, as everything is installed in one place. Remove the files using the included `uninstall.sh` script.

## Layout

```
/var/www/html/arm6pdf/
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   └── app.js
│
├── extract/
│   ├── index.html
│   └── script.js
│
├── merge/
│   ├── index.html
│   └── script.js
│
├── split/
│   ├── index.html
│   └── script.js
│
├── remove/
│   ├── index.html
│   └── script.js
│
├── rotate/
│   ├── index.html
│   └── script.js
│
├── reorder/
│   ├── index.html
│   └── script.js
│
└── vendor/
    ├── pdfjs/
    └── pdf-lib/
```
