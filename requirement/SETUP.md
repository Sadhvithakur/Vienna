# Vienna Project Setup

## Requirements

- Python 3 (for a local development server)
- Node.js and npm (for JavaScript dependencies)

## Install all dependencies

Run these commands from the project root:

```powershell
python -m pip install -r requirements.txt
npm install
```

`requirements.txt` is also available as `requirement/requirements.txt`.

The Python requirements file contains no third-party packages because this is a static frontend project. Node.js dependencies are installed from `package.json` with npm.

## Run locally

```powershell
python -m http.server 5500
```

Then open `http://localhost:5500` in a browser.

## Frontend dependencies

- `gsap` — installed with npm through `package.json`
- EmailJS — loaded from its CDN in the HTML files
