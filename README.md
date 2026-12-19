# BarPOO

**Bar Point of Order.** A small, self-hosted ordering system for a bar at a party or event. Guests order from their phones, the bartender gets a live queue with recipes, and nobody has to shout over the music.

Available in English and Danish, with your own bar's name and logo.

## Features

**For guests**
- Scan a QR code or type a 4-digit PIN to get in. No app and no account.
- Browse the menu by category, or filter by with or without alcohol.
- *Surprise me* picks a random drink from a category.
- See the estimated wait and the number of orders ahead, and get told when the drink is ready.
- One open order per name at a time.

**For the bar**
- A split view made for a tablet: the live order queue on one side, and the recipe for the current order on the other.
- Recipes with steps in Markdown, garnish, the right amount of alcohol, and your own fields such as glass, ice or tool.
- Notes in Markdown for things like how to twist a lemon, which can be opened from the bar.
- A bell sound for new orders, and optional push notifications through [ntfy](https://ntfy.sh).
- Finish or cancel orders, and pause the bar when it gets too busy.
- Kiosk page for taking orders on a tablet at the bar.
- Edit drinks and categories, and turn a drink off when an ingredient runs out.
- Export and import the whole menu as a JSON file.
- Statistics and a log of what each guest has ordered.

## Getting started

You need **Node.js 22.13 or newer** to run the app, because it uses Node's built-in SQLite. The lockfile is for [Bun](https://bun.sh), which is only used to install packages.

```sh
bun install
cp .env.example .env
```

Fill in `.env` (see [Settings](#settings)), then start the development server:

```sh
npm run dev
```

Open <http://localhost:3000/admin> and log in with your admin password.

The menu starts empty. Add drinks under **Drinks**, or press **Import** to load a menu that was exported from another installation.

## Settings

All settings are in `.env`. Restart the server after changing them.

| Name | Required | What it does |
| --- | --- | --- |
| `PIN` | Yes | The 4-digit code guests use to get in |
| `COOKIE_SECRET` | Yes | A long random string, at least 16 characters, used to sign logins |
| `ADMIN_PASSWORD` | For admin | Password for `/admin`, at least 8 characters. Without it, the admin pages are turned off |
| `APP_LANGUAGE` | No | `en` (default) or `da` |
| `APP_TITLE` | No | The name of your bar (`BarPOO` by default) |
| `APP_ICON_SVG` | No | Path to your own icon, see [Your own look](#your-own-look) |
| `APP_BANNER_SVG` | No | Path to your own banner, shown at the top of every page |
| `SITE_URL` | Recommended | The public address, used in the QR code and notifications |
| `PORT` | No | The port the server listens on (3000 by default) |
| `NTFY_URL` | No | ntfy topic for new orders, e.g. `https://ntfy.sh/a-long-random-topic`. Anyone who knows the topic can read along |
| `NTFY_TOKEN` | No | Only needed if the ntfy topic is protected |

Changing the PIN, the admin password or the secret logs out everyone who used it.

### Your own look

The icon and banner are SVG files that can be anywhere on the computer. Use a full path, or a path from the project folder. The `local/` folder is ignored by Git, so it's a good place for them:

```sh
APP_TITLE=My Bar
APP_ICON_SVG=local/icon.svg
APP_BANNER_SVG=local/banner.svg
```

On Windows, use forward slashes: `C:/Pictures/banner.svg`. Without a banner, the title is shown as text. The files are read when the server starts, so restart it after changing them. There's no need to build again.

All texts are in `shared/utils/i18n.ts`. The names and recipes of your drinks aren't translated.

## Pages

| Address | What it's for |
| --- | --- |
| `/` | The guest menu and order status |
| `/admin/bar` | The live order queue |
| `/admin/kiosk` | Ordering on a tablet at the bar |
| `/admin/drinks` | Edit, import and export the menu, categories and recipe fields |
| `/admin/notes` | Notes for the bartender |
| `/admin/statics` | Statistics, and starting a new event |
| `/admin/logs` | What each guest has ordered |
| `/admin/qrcode` | QR code and PIN to show guests |

Press the logo on any admin page to open the menu.

## Running it for real

```sh
npm run build
npm start
```

`npm start` reads `.env` from the project folder. Run the app with Node, not Bun.

To keep it running with [PM2](https://pm2.keymetrics.io), create `ecosystem.config.cjs` in the project folder:

```js
module.exports = {
  apps: [
    {
      name: "barpoo",
      script: ".output/server/index.mjs",
      cwd: __dirname, // .env and tails.db are read from here
      node_args: "--env-file=.env",
      exec_mode: "fork",
      instances: 1, // the live updates only work with one instance
    },
  ],
};
```

```sh
pm2 start ecosystem.config.cjs
pm2 save
```

### Docker

You don't need the code on the server, only Docker and a folder with your `.env` (copy [.env.example](.env.example) and fill it in). Run this from that folder:

```sh
docker run -d --name barpoo --restart unless-stopped --env-file .env -p 3000:3000 -v barpoo-data:/data ghcr.io/bamsen04/barpoo:latest
```

With your own logos in a `local/` folder next to `.env`:

```sh
docker run -d --name barpoo --restart unless-stopped --env-file .env -p 3000:3000 -v barpoo-data:/data -v "$(pwd)/local:/data/local:ro" ghcr.io/bamsen04/barpoo:latest
```

**To update:** run these, then the same `docker run` command again.

```sh
docker pull ghcr.io/bamsen04/barpoo:latest
docker rm -f barpoo
```

**After changing `.env`:** run `docker rm -f barpoo`, then the `docker run` command again. A restart isn't enough.

**To see what the server is doing:** run `docker logs -f barpoo`.

Good to know:

- The database is kept in the `barpoo-data` volume, so it survives updates and restarts.
- If you change `PORT` in `.env`, change the last number in `-p 3000:3000` to match.
- Docker doesn't remove quotes in `.env`, so write `PIN=1234`, not `PIN="1234"`.
- With the `local/` folder included, paths like `local/icon.svg` in `.env` work as they are.
- The image is for Intel and AMD servers (amd64). On ARM, such as a Raspberry Pi, build it yourself.

To build the image yourself, run `docker build -t barpoo .` in the project folder and use `barpoo` instead of `ghcr.io/bamsen04/barpoo:latest`. The published image is built by GitHub on every push to `main`.

## Data

Everything is stored in one SQLite file, `tails.db`, in the folder the server is started from. It's created the first time the server runs. To back it up, stop the server and copy the file. When an update changes how the data is stored, the server first saves a copy next to it, such as `tails.db.v5.bak`.

**Before a new event**, press **Start new event** at the bottom of `/admin/statics`. It deletes all orders, statistics and logs, and starts again from № 1. The menu is kept. This can't be undone, so make a backup first if you want to keep the numbers.

## Built with

[Nuxt 4](https://nuxt.com), [Vue 3](https://vuejs.org), [Tailwind CSS 4](https://tailwindcss.com) and SQLite. Fonts are included, so the app also works on a local network without internet. Only the push notifications need a connection.
