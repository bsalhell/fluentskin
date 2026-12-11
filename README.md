# Fluent Skin for Nextcloud

A CSS skin that makes Nextcloud 34 and 35 look like an office suite (Fluent 2 style). Tested on Dashboard, Files, Calendar, Talk, Mail, Deck, Notes, guest pages, light and dark mode.

- 48px blue top bar with the launcher grid button, the current app's name in bold and a white search box in the middle
- the app launcher becomes a 4-column panel with a coloured tile for each app
- flat, full-width layout with no floating rounded container and no background image
- light grey navigation pane; the selected item is light blue with a blue bar on its left
- white dashboard cards with soft shadows; Outlook-style month view in Calendar
- **Talk** styled like Teams: indigo accent, grey chat list with the open chat as a white card, grey/lavender message bubbles
- **Mail** styled like Outlook: filled New message button, blue bar + blue subject on unread mail, message as a card on a grey reading pane
- **Deck** styled like Planner: white cards with shadows on a grey board
- sign-in and other guest pages: blue logo, white card on light grey
- Segoe UI font, 4px corners, Fluent-style buttons, inputs, menus and dialogs
- light and dark mode

## New Home page (replaces the Dashboard)

Installed as an app (Option B), the skin also replaces the Dashboard with an office-style Home:

- **Greeting and date**, with a "Classic dashboard" link to switch back (remembered per browser)
- **Create bar**: one click makes a new document, spreadsheet, presentation, whiteboard or text file in your root folder and opens it. It shows only what your server can actually create (Euro-Office, Collabora, OnlyOffice, Whiteboard, Text).
- **Recent**: a full table of recently changed files with icons, folder, date and size; filter chips (All, Documents, Spreadsheets, Presentations, PDFs, Photos & media) and a name filter. "All" hides photos, videos, programs, shortcuts, config files and hidden folders.
- **Upcoming** (Calendar), **Chats** (Talk, with Recent/Unread and unread/mention badges), **Mail** (Unread/Important) and **Tasks & cards** (Deck). They refresh when you come back to the tab.

It uses only Nextcloud's own APIs (WebDAV search, the dashboard widget API, the Talk room API and the Files templates API), so no data leaves your server. Widgets for apps you don't have just say "Not available".

The Home page needs the app. With Option A (CSS only) you get the restyled classic dashboard instead.

## Option A: paste the CSS (easiest)

1. Install the **Custom CSS** app (`theming_customcss`) from the app store.
2. Open Administration settings → Theming and find the Custom CSS box.
3. Paste all of `css/fluent.css` and save.

## Option B: install as an app

```bash
cp -r fluentskin /var/www/nextcloud/custom_apps/
sudo chown -R www-data:www-data /var/www/nextcloud/custom_apps/fluentskin
sudo -u www-data php occ app:enable fluentskin
```

## Option C: install with git (easy updates)

On the server, inside Nextcloud's `custom_apps` folder:

```sh
git clone https://github.com/bsalhell/fluentskin.git fluentskin
chown -R www-data:www-data fluentskin   # the user that owns the rest of Nextcloud
```

Then enable **Fluent Skin** under Apps → Disabled apps (or `php occ app:enable fluentskin`).

To update later:

```sh
cd custom_apps/fluentskin && git pull
```

Nextcloud in Docker: run the same commands through `docker exec -it <container> sh`, where `custom_apps` is `/var/www/html/custom_apps`.

## Fonts

Apple devices use the system font (San Francisco). Everyone else gets **Inter** (v4.1, bundled in `fonts/`), an open-source typeface designed to look close to it. Inter is © The Inter Project Authors, licensed under the SIL Open Font License 1.1 (see `fonts/Inter-LICENSE.txt`).

## Customising

- **Brand colour:** edit `--fs-brand*` and `--fs-header-bg` at the top of `css/fluent.css`.
- **Launcher tile colours:** add a line like `.app-item[href*="/apps/<id>"] { --fs-tile: #hex; }`.
