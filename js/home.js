/*
 * Fluent Skin — Home page.
 * Replaces the Dashboard view with an office-style Home: greeting, create bar,
 * recent files table and every dashboard widget the user picked. The widget
 * choice and order are Nextcloud's own dashboard layout (stored on the server),
 * edited with Nextcloud's own "Customize" dialog.
 * Uses only Nextcloud's own APIs (WebDAV, OCS). No build step.
 */
(function () {
	'use strict'

	if (!/\/apps\/dashboard\/?$/.test(location.pathname)) return
	if (localStorage.getItem('fs-home') === 'off') return addClassicToggle()

	const OCS = { 'OCS-APIRequest': 'true', Accept: 'application/json' }
	const token = () => (window.OC && OC.requestToken) || document.head.dataset.requesttoken || ''
	const root = (window.OC && OC.webroot) || ''
	const user = window.OC && OC.getCurrentUser ? OC.getCurrentUser() : { uid: '', displayName: '' }
	const lang = document.documentElement.lang || navigator.language || 'en'

	/* ---------- translations ----------
	 * Nextcloud's own translations first (whatever the user's language),
	 * borrowed from apps that are loaded on the dashboard. Only phrases no
	 * Nextcloud app has get a Norwegian fallback below.
	 */
	const NC = {
		'Good morning, {name}': ['dashboard'], 'Good afternoon, {name}': ['dashboard'], 'Good evening, {name}': ['dashboard'],
		'Good morning': ['dashboard'], 'Good afternoon': ['dashboard'], 'Good evening': ['dashboard'],
		'Presentation': ['spreed'], 'Whiteboard': ['calendar'],
		'New document': ['eurooffice'], 'New spreadsheet': ['eurooffice'], 'New presentation': ['eurooffice'],
		'None': ['core'], 'Background': ['theming'],
		'Create new': ['calendar'], 'All': ['tasks'], 'Favorite': ['spreed'],
		'Name': ['calendar'], 'Location': ['calendar'], 'Modified': ['circles'], 'Size': ['circles'],
		'Open {name}': ['circles', 'Open %s'], 'Unread': ['spreed'], 'Important': ['tasks'], 'You': ['spreed'],
		'Upcoming': ['calendar', 'Upcoming events'], 'Nothing scheduled. Enjoy the free time.': ['calendar', 'No events'],
		'Customize': ['dashboard'], 'Done': ['core'],
		'Mail': ['core', 'Email'], 'Chats': ['spreed', 'Chat'], 'No conversations yet.': ['spreed', 'No conversations found'],
	}
	const NB = {
		'Document': 'Dokument',
		'Spreadsheet': 'Regneark',
		'Text': 'Tekst',
		'New whiteboard': 'Ny tavle',
		'New text': 'Ny tekst',
		'Upload / browse': 'Last opp / bla gjennom',
		'{name} opened in a new tab': '{name} ble åpnet i en ny fane',
		'Could not create {name}': 'Kunne ikke opprette {name}',
		'Documents': 'Dokumenter',
		'Spreadsheets': 'Regneark',
		'Presentations': 'Presentasjoner',
		'PDFs': 'PDF-er',
		'Photos & media': 'Bilder og medier',
		'Filter by name': 'Filtrer etter navn',
		'No files match this filter.': 'Ingen filer passer til dette filteret.',
		'Files you create or edit will show up here.': 'Filer du oppretter eller redigerer, vises her.',
		'My files': 'Mine filer',
		'Recent': 'Nylige',
		'See all': 'Se alle',
		'Could not load recent files.': 'Kunne ikke laste inn nylige filer.',
		'Not available.': 'Ikke tilgjengelig.',
		'Inbox zero. Nicely done.': 'Innboksen er tom. Godt jobbet.',
		'Tasks & cards': 'Oppgaver og kort',
		'No cards due. You are all caught up.': 'Ingen kort forfaller. Du er à jour.',
		'Switch to the new Home': 'Bytt til den nye Hjem-siden',
		'Classic dashboard': 'Klassisk oversikt',
		'Nothing here yet.': 'Ingenting her ennå.',
		'Arrange': 'Ordne',
		'Reset layout': 'Tilbakestill oppsett',
		'Drag a title to move, drag the corner to resize': 'Dra i tittelen for å flytte, dra i hjørnet for å endre størrelse',
		'Resize': 'Endre størrelse',
		'Background': 'Bakgrunn',
		'None': 'Ingen',
		'Sky': 'Himmel',
		'Lavender': 'Lavendel',
		'Peach': 'Fersken',
		'Mint': 'Mint',
		'Sunset': 'Solnedgang',
		'Graphite': 'Grafitt',
		'Own colour': 'Egen farge',
		'Colour': 'Farge',
		'Strength': 'Styrke',
		'Widgets': 'Widgeter',
		'From your apps': 'Fra appene dine',
		'Remove widget': 'Fjern widget',
		'Move left': 'Flytt til venstre',
		'Move right': 'Flytt til høyre',
		'Move up': 'Flytt opp',
		'Move down': 'Flytt ned',
		'Analog clock': 'Analog klokke',
		'A classic clock face': 'En klassisk urskive',
		'Digital clock': 'Digital klokke',
		'Big, easy-to-read time': 'Stor og lettlest tid',
		'Date': 'Dato',
		'Today, like a tear-off calendar': 'Dagens dato, som en rivekalender',
		'Week number': 'Ukenummer',
		'The current week': 'Uken vi er i',
		'Week': 'Uke',
		'Weather (small)': 'Vær (liten)',
		'Temperature right now': 'Temperaturen akkurat nå',
		'Choose a place': 'Velg sted',
		'Pictures': 'Bilder',
		'Your own pictures from Files': 'Egne bilder fra Filer',
		'Choose pictures': 'Velg bilder',
		'Could not open the file picker': 'Kunne ikke åpne filvelgeren',
		'World clock': 'Verdensklokke',
		'Time, date and other time zones': 'Tid, dato og andre tidssoner',
		'Full width': 'Full bredde',
		'Use the whole width of the window': 'Bruk hele bredden av vinduet',
		'Small widgets': 'Små widgeter',
		'Clock': 'Klokke',
		'Time, date and world clocks': 'Tid, dato og verdensklokker',
		'World clocks': 'Verdensklokker',
		'City or time zone, e.g. America/New_York': 'Tidssone, f.eks. America/New_York',
		'Add': 'Legg til',
		'Remove': 'Fjern',
		'Calendar': 'Kalender',
		'Month view with week numbers': 'Måned med ukenummer',
		'Wk': 'Uke',
		'Today': 'I dag',
		'Previous month': 'Forrige måned',
		'Next month': 'Neste måned',
		'Weather': 'Vær',
		'Now and the next hours (met.no)': 'Nå og de neste timene (met.no)',
		'City, e.g. Oslo': 'Sted, f.eks. Oslo',
		'Save': 'Lagre',
		'Where are you? Weather comes from met.no through Nextcloud.': 'Hvor er du? Været kommer fra met.no via Nextcloud.',
		'Change place': 'Bytt sted',
		'Weather is not available.': 'Været er ikke tilgjengelig.',
		'Note': 'Huskelapp',
		'A quick note, saved automatically': 'Et raskt notat som lagres automatisk',
		'Write something…': 'Skriv noe …',
		'Checklist': 'Sjekkliste',
		'Small to-do list': 'Liten gjøremålsliste',
		'Add a task…': 'Legg til en oppgave …',
		'Clear completed': 'Fjern fullførte',
		'Countdown': 'Nedtelling',
		'Days until a date': 'Dager til en dato',
		'Christmas Eve': 'Julaften',
		'Today is the day!': 'I dag er dagen!',
		'{n} days until {title}': 'dager til {title}',
		'days since {title}': 'dager siden {title}',
		'Edit': 'Rediger',
		'Timer': 'Tidtaker',
		'Focus timer with a sound at the end': 'Fokustidtaker med lyd når tiden er ute',
		'Reset': 'Nullstill',
		'Pause': 'Pause',
		'Resume': 'Fortsett',
		'Start': 'Start',
		'Time is up!': 'Tiden er ute!',
		'Storage': 'Lagring',
		'How much of your space is used': 'Hvor mye av plassen din som er brukt',
		'of {total} used': 'av {total} brukt',
		'used, no limit': 'brukt, ingen grense',
		'Calculator': 'Kalkulator',
		'For quick sums': 'For raske regnestykker',
		'Error': 'Feil',
	}
	const isNo = /^(nb|nn|no)\b/i.test(lang)
	const fill = (str, vars) => {
		if (vars) for (const k in vars) str = str.split(`{${k}}`).join(vars[k]).replace('%s', vars[k])
		return str
	}
	function T(str, vars) {
		const nc = NC[str]
		if (nc && typeof window.t === 'function') {
			const key = nc[1] || str
			const out = window.t(nc[0], key, undefined, undefined, { escape: false })
			if (out && out !== key) return fill(out, vars)
		}
		return fill((isNo && NB[str]) || str, vars)
	}

	/* ---------- tiny DOM helper (always textContent, never innerHTML for data) ---------- */
	function h(tag, attrs, ...children) {
		const el = document.createElement(tag)
		for (const [k, v] of Object.entries(attrs || {})) {
			if (v == null || v === false) continue
			if (k === 'class') el.className = v
			else if (k.startsWith('on')) el.addEventListener(k.slice(2), v)
			else if (k === 'style') el.setAttribute('style', v)
			else el.setAttribute(k, v === true ? '' : v)
		}
		for (const c of children.flat()) {
			if (c == null || c === false) continue
			el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c)
		}
		return el
	}
	const svg = (path, size = 20) => {
		const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		s.setAttribute('viewBox', '0 0 24 24')
		s.setAttribute('width', size)
		s.setAttribute('height', size)
		s.setAttribute('aria-hidden', 'true')
		const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
		p.setAttribute('d', path)
		s.appendChild(p)
		return s
	}
	const ICON = {
		doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1 7V3.5L18.5 9H13ZM8 13h8v1.5H8V13Zm0 3h8v1.5H8V16Zm0-6h3v1.5H8V10Z',
		sheet: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM5 8h6v3H5V8Zm0 5h6v3H5v-3Zm8 6v-3h6v3h-6Zm6-5h-6v-3h6v3Zm0-5h-6V5h6v3ZM5 19v-1h6v1H5Z',
		slides: 'M19 3H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h6v2H8v2h8v-2h-3v-2h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 13H5V5h14v11ZM7 7h6v2H7V7Zm0 3h10v4H7v-4Z',
		board: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z',
		text: 'M5 4v3h5.5v12h3V7H19V4H5Z',
		upload: 'M5 20h14v-2H5v2ZM12 3l-6 6h4v6h4V9h4l-6-6Z',
		calendar: 'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V10h14v10Zm0-12H5V6h14v2Z',
		mail: 'M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z',
		chat: 'M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z',
		deck: 'M3 3h5v18H3V3Zm7 0h5v12h-5V3Zm7 0h4v8h-4V3Z',
		open: 'M14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7ZM19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2v7Z',
		refresh: 'M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 7.73 10h-2.08A6 6 0 1 1 12 6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35Z',
		folder: 'M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2Z',
		plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z',
		clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7Z',
		sun: 'M6.76 4.84 4.96 3.05 3.55 4.46l1.79 1.79 1.42-1.41ZM4 10.5H1v2h3v-2Zm9-9.95h-2V3.5h2V.55Zm7.45 3.91-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79Zm-3.21 13.7 1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-1 16.95h2V19.5h-2v2.95Zm-7.45-3.91 1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8Z',
		note: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10l6-6V5a2 2 0 0 0-2-2ZM7 7h10v2H7V7Zm0 4h10v2H7v-2Zm0 4h5v2H7v-2Zm7 4.5V15h4.5L14 19.5Z',
		check: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-9 14-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9Z',
		hourglass: 'M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6Zm10 14.5V20H8v-3.5l4-4 4 4ZM12 11.5l-4-4V4h8v3.5l-4 4Z',
		timer: 'M15 1H9v2h6V1Zm-4 13h2V8h-2v6Zm8.03-6.61 1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.96 8.96 0 0 0 12 4a9 9 0 1 0 9 9c0-2.12-.74-4.07-1.97-5.61ZM12 20a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z',
		disk: 'M2 20h20v-4H2v4Zm2-3h2v2H4v-2ZM2 4v4h20V4H2Zm4 3H4V5h2v2Zm-4 7h20v-4H2v4Zm2-3h2v2H4v-2Z',
		photo: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5Z',
		calc: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm-5.97 4.06L14.09 6l1.41 1.41L16.91 6l1.06 1.06-1.41 1.41 1.41 1.41-1.06 1.06-1.41-1.4-1.41 1.41-1.06-1.06 1.41-1.41-1.41-1.42ZM6.25 7.72h5v1.5h-5v-1.5ZM11.5 16h-2v2H8v-2H6v-1.5h2v-2h1.5v2h2V16Zm6.5 1.25h-5v-1.5h5v1.5Zm0-2.5h-5v-1.5h5v1.5Z',
		gear: 'M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.84a.5.5 0 0 0-.5.42l-.36 2.54a7.3 7.3 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.61.22L2.66 8.48a.5.5 0 0 0 .12.61l2.03 1.58a7.1 7.1 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.39.3.61.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54c.05.24.26.42.5.42h3.84c.25 0 .45-.18.49-.42l.36-2.54a7 7 0 0 0 1.62-.94l2.39.96c.22.08.49 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58ZM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2Z',
		left: 'M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12l4.58-4.59Z',
		right: 'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6-6-6Z',
		broom: 'M19.36 2.72 20.78 4.14l-5.72 5.72c1.07 1.54 1.22 3.39.32 4.59L9.06 8.13c1.2-.9 3.05-.75 4.59.32l5.71-5.73ZM5.93 17.57c-2.01-2.01-3.24-4.41-3.58-6.65l4.88-2.09 7.44 7.44-2.09 4.88c-2.24-.34-4.64-1.57-6.65-3.58Z',
	}

	/* ---------- formatting ---------- */
	const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
	function ago(date) {
		const s = (date - Date.now()) / 1000
		const abs = Math.abs(s)
		if (abs < 60) return rtf.format(Math.round(s), 'second')
		if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute')
		if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour')
		if (abs < 86400 * 7) return rtf.format(Math.round(s / 86400), 'day')
		return date.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
	}
	function bytes(n) {
		if (!n) return ''
		const u = ['B', 'KB', 'MB', 'GB', 'TB']
		const i = Math.min(u.length - 1, Math.floor(Math.log(n) / Math.log(1024)))
		return (n / 1024 ** i).toFixed(i ? 1 : 0) + ' ' + u[i]
	}
	function greeting() {
		const hr = new Date().getHours()
		const part = hr < 5 ? 'Good evening' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'
		const first = (user.displayName || user.uid || '').split(' ')[0]
		return first ? T(`${part}, {name}`, { name: first }) : T(part)
	}

	/* ---------- data ---------- */
	async function ocs(url, opts = {}) {
		const r = await fetch(root + url, {
			...opts,
			headers: { ...OCS, requesttoken: token(), ...(opts.headers || {}) },
		})
		if (!r.ok) throw new Error(r.status)
		return (await r.json()).ocs.data
	}
	async function widgetItems(ids, v = 2, limit = 7) {
		const q = ids.map((i) => 'widgets[]=' + encodeURIComponent(i)).join('&')
		return ocs(`/ocs/v2.php/apps/dashboard/api/v${v}/widget-items?${q}&limit=${limit}`)
	}

	const KIND = {
		doc: /(wordprocessingml|msword|opendocument\.text|text\/markdown|text\/plain|rtf)/,
		sheet: /(spreadsheetml|ms-excel|opendocument\.spreadsheet|text\/csv)/,
		slides: /(presentationml|ms-powerpoint|opendocument\.presentation)/,
		pdf: /pdf/,
		media: /^(image|video|audio)\//,
	}
	const kindOf = (mime) => Object.keys(KIND).find((k) => KIND[k].test(mime)) || 'other'

	// Things nobody wants on a Home page: programs, shortcuts, system/config files, hidden folders
	const JUNK_EXT = /\.(exe|msi|dll|sys|ini|inf|lnk|url|bat|cmd|ps1|sh|tmp|temp|log|bak|old|swp|part|crdownload|ds_store|db|dat|cfg|conf|plist|lock|pid|torrent|dmg|pkg|iso|apk|vcfg)$/i
	const isJunk = (f) => JUNK_EXT.test(f.name)
		|| f.name.startsWith('.') || f.name.startsWith('~$')
		|| f.dir.split('/').some((seg) => seg.startsWith('.'))

	async function recentFiles(limit = 200) {
		const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 120).toISOString()
		const body = `<?xml version="1.0"?>
<d:searchrequest xmlns:d="DAV:" xmlns:oc="http://owncloud.org/ns" xmlns:nc="http://nextcloud.org/ns">
 <d:basicsearch>
  <d:select><d:prop><d:getlastmodified/><d:getcontenttype/><oc:fileid/><d:displayname/><oc:size/><nc:has-preview/><oc:favorite/></d:prop></d:select>
  <d:from><d:scope><d:href>/files/${encodeURIComponent(user.uid)}</d:href><d:depth>infinity</d:depth></d:scope></d:from>
  <d:where><d:and>
   <d:not><d:is-collection/></d:not>
   <d:gt><d:prop><d:getlastmodified/></d:prop><d:literal>${since}</d:literal></d:gt>
  </d:and></d:where>
  <d:orderby><d:order><d:prop><d:getlastmodified/></d:prop><d:descending/></d:order></d:orderby>
  <d:limit><d:nresults>${limit}</d:nresults></d:limit>
 </d:basicsearch>
</d:searchrequest>`
		const r = await fetch(root + '/remote.php/dav/', {
			method: 'SEARCH',
			headers: { 'Content-Type': 'text/xml', requesttoken: token() },
			body,
		})
		if (!r.ok) throw new Error(r.status)
		const xml = new DOMParser().parseFromString(await r.text(), 'application/xml')
		const NS = { d: 'DAV:', oc: 'http://owncloud.org/ns', nc: 'http://nextcloud.org/ns' }
		const get = (el, ns, n) => el.getElementsByTagNameNS(NS[ns], n)[0]?.textContent || ''
		const prefix = `/remote.php/dav/files/${user.uid}`
		return [...xml.getElementsByTagNameNS('DAV:', 'response')].map((res) => {
			const href = decodeURIComponent(get(res, 'd', 'href'))
			const path = href.slice(href.indexOf(prefix) + prefix.length)
			const mime = get(res, 'd', 'getcontenttype')
			return {
				id: get(res, 'oc', 'fileid'),
				name: get(res, 'd', 'displayname') || path.split('/').pop(),
				dir: path.split('/').slice(0, -1).join('/') || '/',
				mime,
				kind: kindOf(mime),
				size: Number(get(res, 'oc', 'size')),
				modified: new Date(get(res, 'd', 'getlastmodified')),
				preview: get(res, 'nc', 'has-preview') === 'true',
				favorite: get(res, 'oc', 'favorite') === '1',
			}
		})
	}

	function mimeIcon(mime) {
		try {
			if (window.OC && OC.MimeType && OC.MimeType.getIconUrl) return OC.MimeType.getIconUrl(mime)
		} catch (e) { /* ignore */ }
		return root + '/core/img/filetypes/file.svg'
	}
	const fileLink = (f) => `${root}/index.php/f/${f.id}`
	const folderLink = (dir) => `${root}/index.php/apps/files/files?dir=${encodeURIComponent(dir)}`

	/* ---------- create bar ---------- */
	const CREATE_STYLE = {
		'.docx': { icon: ICON.doc, color: '#185abd', label: 'Document' },
		'.odt': { icon: ICON.doc, color: '#185abd', label: 'Document' },
		'.xlsx': { icon: ICON.sheet, color: '#107c41', label: 'Spreadsheet' },
		'.ods': { icon: ICON.sheet, color: '#107c41', label: 'Spreadsheet' },
		'.pptx': { icon: ICON.slides, color: '#c43e1c', label: 'Presentation' },
		'.odp': { icon: ICON.slides, color: '#c43e1c', label: 'Presentation' },
		'.whiteboard': { icon: ICON.board, color: '#7719aa', label: 'Whiteboard' },
		'.md': { icon: ICON.text, color: '#616161', label: 'Text' },
	}

	async function davExists(path) {
		const r = await fetch(`${root}/remote.php/dav/files/${encodeURIComponent(user.uid)}${path.split('/').map(encodeURIComponent).join('/')}`, {
			method: 'HEAD',
			headers: { requesttoken: token() },
		})
		return r.ok
	}

	async function createFile(creator, label, tab) {
		const base = T(`New ${label.toLowerCase()}`)
		let path = `/${base}${creator.extension}`
		for (let i = 2; await davExists(path) && i < 100; i++) path = `/${base} (${i})${creator.extension}`
		const file = await ocs('/ocs/v2.php/apps/files/api/v1/templates/create', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ filePath: path, templatePath: '', templateType: 'user' }),
		})
		const id = file.fileid || file.id
		// The permalink lets the server pick the folder and the default editor
		const url = `${root}/index.php/f/${id}`
		if (tab && !tab.closed) tab.location.href = url
		else location.href = url
	}

	function createBar(creators) {
		const seen = new Set()
		const ORDER = ['Document', 'Spreadsheet', 'Presentation', 'Whiteboard', 'Text']
		const rank = (c) => { const i = ORDER.indexOf(CREATE_STYLE[c.extension]?.label); return i < 0 ? 99 : i }
		const buttons = [...creators]
			.sort((x, y) => rank(x) - rank(y))
			.filter((c) => CREATE_STYLE[c.extension] && !seen.has(CREATE_STYLE[c.extension].label) && seen.add(CREATE_STYLE[c.extension].label))
			.map((c) => {
				const st = CREATE_STYLE[c.extension]
				const btn = h('button', { class: 'fsh-create', type: 'button', title: c.label },
					h('span', { class: 'fsh-create__tile', style: `background:${st.color}` }, svg(st.icon, 22)),
					h('span', { class: 'fsh-create__label' }, T(st.label)))
				const name = T(st.label)
				btn.addEventListener('click', async () => {
					btn.disabled = true
					btn.classList.add('fsh-busy')
					// Open the tab during the click itself, or browsers block it as a pop-up
					const tab = window.open('', '_blank')
					try {
						await createFile(c, st.label, tab)
						toast(T('{name} opened in a new tab', { name }))
					} catch (e) {
						if (tab) tab.close()
						toast(T('Could not create {name}', { name: name.toLowerCase() }))
					} finally {
						btn.disabled = false
						btn.classList.remove('fsh-busy')
					}
				})
				return btn
			})
		buttons.push(h('a', { class: 'fsh-create', href: `${root}/index.php/apps/files/files` },
			h('span', { class: 'fsh-create__tile fsh-create__tile--ghost' }, svg(ICON.upload, 22)),
			h('span', { class: 'fsh-create__label' }, T('Upload / browse'))))
		return h('section', { class: 'fsh-createbar', 'aria-label': T('Create new') }, buttons)
	}

	/* ---------- recent files widget ---------- */
	const FILTERS = [
		['all', 'All'],
		['doc', 'Documents'],
		['sheet', 'Spreadsheets'],
		['slides', 'Presentations'],
		['pdf', 'PDFs'],
		['media', 'Photos & media'],
	]

	function recentWidget() {
		let files = []
		let filter = localStorage.getItem('fs-home-filter') || 'all'
		let query = ''
		const tbody = h('tbody')
		const empty = h('div', { class: 'fsh-empty', hidden: true })
		const chips = h('div', { class: 'fsh-chips', role: 'tablist' })
		const search = h('input', { class: 'fsh-filter-input', type: 'search', placeholder: T('Filter by name'), 'aria-label': T('Filter by name') })
		search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); render() })

		FILTERS.forEach(([key, label]) => {
			const chip = h('button', { class: 'fsh-chip', type: 'button', role: 'tab', 'data-key': key }, T(label))
			chip.addEventListener('click', () => {
				filter = key
				localStorage.setItem('fs-home-filter', key)
				render()
			})
			chips.appendChild(chip)
		})

		function render() {
			chips.querySelectorAll('.fsh-chip').forEach((c) => c.setAttribute('aria-selected', String(c.dataset.key === filter)))
			let list = files
			// "All" hides camera uploads and media noise; "Photos & media" shows them
			if (filter === 'all') list = list.filter((f) => f.kind !== 'media' && !isJunk(f))
			else list = list.filter((f) => f.kind === filter)
			if (query) list = list.filter((f) => f.name.toLowerCase().includes(query))
			list = list.slice(0, 15)
			tbody.replaceChildren(...list.map(row))
			empty.hidden = list.length > 0
			empty.textContent = files.length ? T('No files match this filter.') : T('Files you create or edit will show up here.')
		}

		function row(f) {
			const icon = h('img', { class: 'fsh-ficon', alt: '', loading: 'lazy', src: mimeIcon(f.mime) })
			if (f.preview && f.kind === 'media') {
				icon.src = `${root}/index.php/core/preview?fileId=${f.id}&x=64&y=64&a=1`
				icon.classList.add('fsh-ficon--thumb')
			}
			const tr = h('tr', { tabindex: '0' },
				h('td', { class: 'fsh-name' },
					icon,
					h('a', { href: fileLink(f), title: f.name }, f.name),
					f.favorite ? h('span', { class: 'fsh-star', title: T('Favorite') }, '★') : null),
				h('td', { class: 'fsh-where' },
					h('a', { href: folderLink(f.dir), title: f.dir }, f.dir === '/' ? T('My files') : f.dir.split('/').pop())),
				h('td', { class: 'fsh-when', title: f.modified.toLocaleString(lang) }, ago(f.modified)),
				h('td', { class: 'fsh-size' }, bytes(f.size)))
			tr.addEventListener('click', (e) => { if (!e.target.closest('a')) location.href = fileLink(f) })
			tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') location.href = fileLink(f) })
			return tr
		}

		const card = h('section', { class: 'fsh-card fsh-recent' },
			h('header', { class: 'fsh-card__head' },
				h('h2', {}, T('Recent')),
				h('div', { class: 'fsh-card__tools' }, search,
					h('a', { class: 'fsh-link', href: `${root}/index.php/apps/files/recent` }, T('See all')))),
			chips,
			h('div', { class: 'fsh-tablewrap' },
				h('table', { class: 'fsh-table' },
					h('thead', {}, h('tr', {},
						h('th', {}, T('Name')), h('th', {}, T('Location')), h('th', {}, T('Modified')), h('th', { class: 'fsh-size' }, T('Size')))),
					tbody)),
			empty,
			skeleton(6))

		recentFiles().then((list) => {
			files = list
			card.querySelector('.fsh-skeleton')?.remove()
			render()
		}).catch(() => {
			card.querySelector('.fsh-skeleton')?.remove()
			empty.hidden = false
			empty.textContent = T('Could not load recent files.')
		})
		render()
		return card
	}

	/* ---------- side widgets ---------- */
	// A widget's icon: its image, or Nextcloud's icon class when it has no image
	const widgetIcon = (w) => w.icon_url
		? h('img', { class: 'fsh-card__img', src: w.icon_url, alt: '' })
		: h('span', { class: 'fsh-card__img fsh-card__cls ' + (w.icon_class || 'icon-category-dashboard') })

	function listCard({ title, icon, iconEl, href, extra, tabs, load, emptyText, every = 0 }) {
		title = T(title)
		emptyText = T(emptyText)
		const body = h('ul', { class: 'fsh-list' })
		const empty = h('div', { class: 'fsh-empty', hidden: true }, emptyText)
		const tabBar = tabs ? h('div', { class: 'fsh-chips fsh-chips--small', role: 'tablist' }) : null
		let current = tabs ? tabs[0][0] : null
		const card = h('section', { class: 'fsh-card fsh-side' },
			h('header', { class: 'fsh-card__head' },
				h('h2', {}, h('span', { class: 'fsh-card__icon' },
					iconEl || svg(icon, 18)), title),
				h('div', { class: 'fsh-card__tools' },
					extra || null,
					href ? h('a', { class: 'fsh-iconbtn', href, title: T('Open {name}', { name: title }), 'aria-label': T('Open {name}', { name: title }) }, svg(ICON.open, 16)) : null)),
			tabBar, body, empty, skeleton(3))

		async function refresh() {
			try {
				const items = await load(current)
				card.querySelector('.fsh-skeleton')?.remove()
				body.replaceChildren(...items)
				empty.hidden = items.length > 0
			} catch (e) {
				card.querySelector('.fsh-skeleton')?.remove()
				body.replaceChildren()
				empty.hidden = false
				empty.textContent = T('Not available.')
			}
		}
		if (tabs) {
			tabs.forEach(([key, label]) => {
				const chip = h('button', { class: 'fsh-chip', type: 'button', 'aria-selected': String(key === current) }, T(label))
				chip.addEventListener('click', () => {
					current = key
					tabBar.querySelectorAll('.fsh-chip').forEach((c) => c.setAttribute('aria-selected', String(c === chip)))
					refresh()
				})
				tabBar.appendChild(chip)
			})
		}
		refresh()
		card.refresh = refresh
		card.every = every
		return card
	}

	function item({ href, img, round = true, title, sub, meta, badge, unread }) {
		return h('li', { class: 'fsh-item' + (unread ? ' fsh-item--unread' : '') },
			h('a', { href },
				img ? h('img', { class: 'fsh-avatar' + (round ? '' : ' fsh-avatar--square'), src: img, alt: '', loading: 'lazy' }) : null,
				h('span', { class: 'fsh-item__text' },
					h('span', { class: 'fsh-item__title' }, title),
					sub ? h('span', { class: 'fsh-item__sub' }, sub) : null),
				meta || badge ? h('span', { class: 'fsh-item__meta' },
					meta ? h('span', {}, meta) : null,
					badge ? h('span', { class: 'fsh-badge' + (badge.mention ? ' fsh-badge--mention' : '') }, badge.text) : null) : null))
	}

	const widgetToItems = (data, id) => ((data[id] && data[id].items) || data[id] || [])

	function calendarCard() {
		return listCard({
			title: 'Upcoming',
			icon: ICON.calendar,
			href: `${root}/index.php/apps/calendar`,
			emptyText: 'Nothing scheduled. Enjoy the free time.',
			every: 600,
			load: async () => {
				const d = await widgetItems(['calendar'], 2, 6)
				return widgetToItems(d, 'calendar').map((e) => item({
					href: e.link, img: e.iconUrl, round: false, title: e.title, sub: e.subtitle,
				}))
			},
		})
	}

	function mailCard(first = 'mail-unread') {
		const tabs = [['mail-unread', 'Unread'], ['mail', 'Important']]
		if (first === 'mail') tabs.reverse()
		return listCard({
			title: 'Mail',
			icon: ICON.mail,
			href: `${root}/index.php/apps/mail`,
			tabs,
			emptyText: 'Inbox zero. Nicely done.',
			every: 60,
			load: async (which) => {
				const d = await widgetItems([which], 2, 6)
				return widgetToItems(d, which).map((m) => item({
					href: m.link, img: m.iconUrl, title: m.title, sub: m.subtitle, unread: which === 'mail-unread',
				}))
			},
		})
	}

	function talkMessage(m) {
		if (!m) return ''
		let text = m.message || ''
		const p = m.messageParameters || {}
		text = text.replace(/\{([a-z0-9-]+)\}/gi, (_, k) => (p[k] && (p[k].name || p[k].id)) || '')
		text = text.replace(/[#*_`>~]+/g, '').replace(/\s+/g, ' ').trim()
		const who = m.actorType === 'users' && m.actorId === user.uid ? T('You') : (m.actorDisplayName || '').split(' ')[0]
		return m.systemMessage ? text : (who ? `${who}: ${text}` : text)
	}

	function talkCard() {
		return listCard({
			title: 'Chats',
			icon: ICON.chat,
			href: `${root}/index.php/apps/spreed`,
			tabs: [['recent', 'Recent'], ['unread', 'Unread']],
			emptyText: 'No conversations yet.',
			every: 30,
			load: async (which) => {
				let rooms = await ocs('/ocs/v2.php/apps/spreed/api/v4/room?noStatusUpdate=1')
				rooms = rooms.filter((r) => r.type !== 6 || r.unreadMessages) // hide "Note to self" unless unread
				if (which === 'unread') rooms = rooms.filter((r) => r.unreadMessages > 0)
				rooms.sort((a, b) => b.lastActivity - a.lastActivity)
				return rooms.slice(0, 6).map((r) => item({
					href: `${root}/index.php/call/${r.token}`,
					img: `${root}/ocs/v2.php/apps/spreed/api/v1/room/${r.token}/avatar?v=${r.avatarVersion || ''}`,
					title: r.displayName,
					sub: talkMessage(r.lastMessage),
					meta: r.lastActivity ? ago(new Date(r.lastActivity * 1000)) : '',
					badge: r.unreadMessages ? { text: r.unreadMessages > 99 ? '99+' : String(r.unreadMessages), mention: r.unreadMention } : null,
					unread: r.unreadMessages > 0,
				}))
			},
		})
	}

	function deckCard() {
		return listCard({
			title: 'Tasks & cards',
			icon: ICON.deck,
			href: `${root}/index.php/apps/deck`,
			emptyText: 'No cards due. You are all caught up.',
			every: 300,
			load: async () => {
				const d = await widgetItems(['deck'], 1, 6)
				return widgetToItems(d, 'deck').map((c) => item({
					href: c.link, img: c.iconUrl, round: false, title: c.title, sub: c.subtitle,
				}))
			},
		})
	}

	/* ---------- every other widget (synced with the dashboard layout) ---------- */
	// Any widget with an item API: drawn in Home's own style
	function apiCard(w) {
		const v = (w.item_api_versions || []).includes(2) ? 2 : 1
		const more = (w.buttons || []).find((b) => b.type === 'more')
		const add = (w.buttons || []).find((b) => b.type === 'new')
		let card = null
		const card0 = listCard({
			title: w.title,
			iconEl: widgetIcon(w),
			href: (more && more.link) || w.widget_url,
			extra: add ? h('a', { class: 'fsh-iconbtn', href: add.link, title: add.text, 'aria-label': add.text }, svg(ICON.plus, 16)) : null,
			emptyText: 'Nothing here yet.',
			every: w.reload_interval > 0 ? Math.max(30, w.reload_interval) : 0,
			load: async () => {
				const d = await widgetItems([w.id], v, 7)
				// Nextcloud's own "nothing here" text for this widget
				const msg = d[w.id] && d[w.id].emptyContentMessage
				if (msg && card) card.querySelector('.fsh-empty').textContent = msg
				return widgetToItems(d, w.id).map((it) => item({
					href: it.link, img: it.iconUrl, round: !!w.item_icons_round, title: it.title, sub: it.subtitle,
				}))
			},
		})
		card = card0
		return card
	}

	// Widgets Nextcloud draws itself (Teams, Tasks, On this day…): borrow the
	// live widget from the hidden classic dashboard, which renders the same layout
	function borrowedCard(w) {
		const more = (w.buttons || []).find((b) => b.type === 'more')
		const body = h('div', { class: 'fsh-borrowed' })
		const card = h('section', { class: 'fsh-card fsh-side', 'data-widget': w.id },
			h('header', { class: 'fsh-card__head' },
				h('h2', {}, h('span', { class: 'fsh-card__icon' }, widgetIcon(w)), w.title),
				h('div', { class: 'fsh-card__tools' },
					h('a', { class: 'fsh-iconbtn', href: (more && more.link) || w.widget_url || '#', title: T('Open {name}', { name: w.title }) }, svg(ICON.open, 16)))),
			body, skeleton(3))
		const grab = () => {
			const panel = [...document.querySelectorAll('#app-dashboard .panel')]
				.find((p) => (p.querySelector('.panel--header h2, .panel--header')?.textContent || '').trim() === w.title)
			const content = panel && panel.querySelector('.panel--content')
			if (!content || !content.firstElementChild) return false
			while (content.firstChild) body.appendChild(content.firstChild)
			card.querySelector('.fsh-skeleton')?.remove()
			return true
		}
		let tries = 0
		const poll = () => { if (!grab() && ++tries < 60) setTimeout(poll, 250) }
		poll()
		return card
	}

	const HANDMADE = {
		calendar: () => calendarCard(),
		spreed: () => talkCard(),
		mail: () => mailCard('mail'),
		'mail-unread': () => mailCard('mail-unread'),
		deck: () => deckCard(),
	}
	// "Recommended files" repeats Home's own Recent list
	const SKIP = new Set(['recommendations'])

	function widgetBoard(grid) {
		const cards = new Map()
		let widgets = {}
		let layout = []

		async function load() {
			try {
				const [ws, lay] = await Promise.all([
					ocs('/ocs/v2.php/apps/dashboard/api/v1/widgets'),
					ocs('/ocs/v2.php/apps/dashboard/api/v3/layout'),
				])
				widgets = ws
				layout = lay.layout || []
				return layout
			} catch (e) {
				return ['calendar', 'spreed', 'mail', 'deck']
			}
		}

		async function render() {
			const layout = await load()
			const ids = []
			for (const id of layout) {
				if (SKIP.has(id) || !(widgets[id] || HANDMADE[id])) continue
				// One Mail card covers both mail widgets
				if ((id === 'mail' || id === 'mail-unread') && ids.some((x) => x === 'mail' || x === 'mail-unread')) continue
				ids.push(id)
			}
			for (const id of PREFS.helpers || []) if (HELPERS[id]) ids.push(id)
			for (const [id, card] of cards) {
				if (!ids.includes(id)) { clearInterval(card.timer); cards.delete(id) }
			}
			const list = ids.map((id) => {
				if (!cards.has(id)) {
					const w = widgets[id]
					const card = HELPERS[id] ? HELPERS[id].make()
						: HANDMADE[id] ? HANDMADE[id]()
						: (w.item_api_versions || []).length ? apiCard(w)
						: borrowedCard(w)
					if (card.every) {
						card.timer = setInterval(() => {
							if (document.visibilityState === 'visible') card.refresh()
						}, card.every * 1000)
					}
					cards.set(id, card)
				}
				return cards.get(id)
			})
			grid.setCards([['recent', api.recent], ...ids.map((id, i) => [id, list[i]])])
		}

		// "Customize": Nextcloud's own dialog, so the choice is saved on the server
		function customize() {
			// The dashboard's own button sits in its footer (widgets have buttons too)
			const btn = document.querySelector('#app-dashboard .footer > .button-vue, #app-dashboard .footer .button-vue')
			if (!btn) return
			btn.click()
			const seen = { open: false }
			const obs = new MutationObserver(() => {
				const open = !!document.querySelector('.modal-mask')
				if (open) seen.open = true
				else if (seen.open) { obs.disconnect(); setTimeout(render, 700) }
			})
			obs.observe(document.body, { childList: true, subtree: false })
		}

		// Nextcloud widgets: saved in the dashboard's own layout, so the classic view agrees
		async function saveLayout(next) {
			layout = next
			await fetch(`${root}/ocs/v2.php/apps/dashboard/api/v3/layout`, {
				method: 'POST',
				headers: { ...OCS, requesttoken: token(), 'Content-Type': 'application/json' },
				body: JSON.stringify({ layout: next }),
			}).catch(() => {})
		}
		const isOn = (id) => (HELPERS[id] ? (PREFS.helpers || []).includes(id)
			: id === 'mail' ? layout.includes('mail') || layout.includes('mail-unread') : layout.includes(id))
		async function toggle(id, on) {
			if (HELPERS[id]) {
				const list = (PREFS.helpers || []).filter((x) => x !== id)
				PREFS.helpers = on ? [...list, id] : list
				if (!on && PREFS.items[id]) delete PREFS.items[id]
				savePrefs()
			} else {
				const gone = id === 'mail' ? ['mail', 'mail-unread'] : [id]
				const next = layout.filter((x) => !gone.includes(x))
				await saveLayout(on ? [...next, id] : next)
			}
			render()
		}
		// Everything that can be added, for the one Widgets menu
		const available = () => Object.values(widgets)
			.filter((w) => !SKIP.has(w.id) && w.id !== 'mail-unread')
			.sort((a, b) => (a.order || 0) - (b.order || 0))

		const api = { render, customize, toggle, isOn, available, refreshAll: () => cards.forEach((c) => c.refresh && c.refresh()) }
		return api
	}

	/* ---------- saved Home preferences (grid + background), per user on the server ---------- */
	const PREFS = (() => {
		try {
			const raw = (window.OCP && OCP.InitialState && OCP.InitialState.loadState('fluentskin', 'home_grid', '')) || localStorage.getItem('fs-home-grid') || ''
			const saved = raw ? JSON.parse(raw) : {}
			// v1 used a 12-column grid with 40px rows; v2 has twice the resolution
			if (saved.items && (saved.v || 1) < 2) {
				for (const p of Object.values(saved.items)) { p.x *= 2; p.y *= 2; p.w *= 2; p.h *= 2 }
			}
			// v2 → v3: 48 columns of small 8px rows, no gaps between cells
			if (saved.items && (saved.v || 1) < 3) {
				for (const p of Object.values(saved.items)) {
					p.x *= 2; p.w *= 2
					p.y = Math.round(p.y * 3.5); p.h = Math.round(p.h * 3.5)
				}
			}
			return { items: saved.items || {}, bg: saved.bg || null, helpers: saved.helpers || [], data: saved.data || {}, wide: !!saved.wide }
		} catch (e) {
			return { items: {}, bg: null, helpers: [], data: {}, wide: false }
		}
	})()
	let prefsTimer = null
	function savePrefs() {
		const value = JSON.stringify({ v: 3, items: PREFS.items, bg: PREFS.bg, helpers: PREFS.helpers, data: PREFS.data, wide: PREFS.wide })
		localStorage.setItem('fs-home-grid', value)
		clearTimeout(prefsTimer)
		prefsTimer = setTimeout(() => {
			fetch(`${root}/ocs/v2.php/apps/provisioning_api/api/v1/config/users/fluentskin/home_grid`, {
				method: 'POST',
				headers: { ...OCS, requesttoken: token(), 'Content-Type': 'application/json' },
				body: JSON.stringify({ configValue: value }),
			}).catch(() => {})
		}, 600)
	}

	/* ---------- background: soft, Apple-like mesh gradients behind the cards ---------- */
	// Each preset is three hues; the gradient is made of soft colour "glows"
	const BACKGROUNDS = [
		['none', 'None', null],
		['sky', 'Sky', [205, 190, 230]],
		['lavender', 'Lavender', [265, 300, 220]],
		['peach', 'Peach', [20, 345, 40]],
		['mint', 'Mint', [155, 185, 120]],
		['sunset', 'Sunset', [25, 330, 270]],
		['graphite', 'Graphite', [220, 240, 200], true],
	]
	const isDark = () => document.body.matches('[data-themes*="dark"]')
		|| (document.body.matches('[data-theme-default]') && matchMedia('(prefers-color-scheme: dark)').matches)

	function meshGradient(hues, muted, strength) {
		const dark = isDark()
		const k = strength === undefined ? 1 : strength / 100
		const sat = Math.round((muted ? 18 : dark ? 55 : 85) * k)
		const light = dark ? 32 : 86
		const a = dark ? 0.55 : 0.7
		const [h1, h2, h3] = hues
		const c = (hue, alpha) => `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`
		return [
			`radial-gradient(60% 55% at 12% 8%, ${c(h1, a)} 0%, transparent 70%)`,
			`radial-gradient(55% 50% at 92% 12%, ${c(h2, a * 0.85)} 0%, transparent 70%)`,
			`radial-gradient(70% 60% at 78% 95%, ${c(h3, a * 0.75)} 0%, transparent 70%)`,
			`radial-gradient(50% 45% at 20% 90%, ${c(h2, a * 0.5)} 0%, transparent 70%)`,
		].join(', ')
	}
	const hueOf = (hex) => {
		const n = parseInt(hex.slice(1), 16)
		const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
		const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
		if (!d) return 220
		const hh = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
		return Math.round((hh * 60 + 360) % 360)
	}
	function applyBackground() {
		const bg = PREFS.bg
		let image = ''
		if (bg && bg.id === 'custom' && (bg.hue !== undefined || bg.color)) {
			const hh = bg.hue !== undefined ? bg.hue : hueOf(bg.color)
			image = meshGradient([hh, (hh + 35) % 360, (hh + 325) % 360], false, bg.sat)
		} else if (bg) {
			const preset = BACKGROUNDS.find((b) => b[0] === bg.id)
			if (preset && preset[2]) image = meshGradient(preset[2], preset[3])
		}
		document.body.style.setProperty('--fsh-page-bg', image || 'none')
		document.body.classList.toggle('fs-home-bg', !!image)
	}

	function backgroundPicker() {
		const wrap = h('div', { class: 'fsh-bgpick' })
		const btn = h('button', { class: 'fsh-link', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, T('Background'))
		const pop = h('div', { class: 'fsh-bgpick__pop', hidden: true, role: 'menu' })
		const mark = () => pop.querySelectorAll('.fsh-swatch').forEach((sw) => {
			const cur = (PREFS.bg && PREFS.bg.id) || 'none'
			sw.setAttribute('aria-checked', String(sw.dataset.id === cur))
		})
		const choose = (bg) => { PREFS.bg = bg; applyBackground(); mark(); savePrefs() }
		for (const [id, label, hues, muted] of BACKGROUNDS) {
			const sw = h('button', { class: 'fsh-swatch', type: 'button', role: 'menuitemradio', 'data-id': id, title: T(label) },
				h('span', { class: 'fsh-swatch__dot', style: hues ? `background:#fff;background-image:${meshGradient(hues, muted).replace(/"/g, "'")}` : '' }),
				h('span', { class: 'fsh-swatch__label' }, T(label)))
			sw.addEventListener('click', () => choose(id === 'none' ? null : { id }))
			pop.appendChild(sw)
		}
		// Own colour: a built-in picker (hue + strength) that turns any colour into a soft gradient
		const cur = PREFS.bg && PREFS.bg.id === 'custom' ? PREFS.bg : null
		const hueIn = h('input', { type: 'range', min: '0', max: '359', class: 'fsh-range fsh-range--hue', 'aria-label': T('Colour'),
			value: String(cur ? (cur.hue !== undefined ? cur.hue : hueOf(cur.color)) : 210) })
		const satIn = h('input', { type: 'range', min: '25', max: '130', class: 'fsh-range fsh-range--sat', 'aria-label': T('Strength'),
			value: String(cur && cur.sat !== undefined ? cur.sat : 100) })
		const preview = h('span', { class: 'fsh-custom__preview' })
		const custom = h('div', { class: 'fsh-custom', hidden: !cur },
			preview,
			h('div', { class: 'fsh-custom__sliders' },
				h('label', {}, h('span', {}, T('Colour')), hueIn),
				h('label', {}, h('span', {}, T('Strength')), satIn)))
		const ownDot = h('span', { class: 'fsh-swatch__dot fsh-swatch__dot--rainbow' })
		const own = h('button', { class: 'fsh-swatch', type: 'button', 'data-id': 'custom', role: 'menuitemradio', title: T('Own colour') },
			ownDot, h('span', { class: 'fsh-swatch__label' }, T('Own colour')))
		const paint = () => {
			const hh = +hueIn.value
			satIn.style.setProperty('--fsh-hue', hh)
			preview.style.backgroundImage = meshGradient([hh, (hh + 35) % 360, (hh + 325) % 360], false, +satIn.value)
		}
		const useCustom = () => { paint(); choose({ id: 'custom', hue: +hueIn.value, sat: +satIn.value }) }
		own.addEventListener('click', (e) => { e.stopPropagation(); custom.hidden = false; useCustom() })
		hueIn.addEventListener('input', useCustom)
		satIn.addEventListener('input', useCustom)
		paint()
		pop.append(own, custom)
		btn.addEventListener('click', (e) => {
			e.stopPropagation()
			pop.hidden = !pop.hidden
			btn.setAttribute('aria-expanded', String(!pop.hidden))
			mark()
		})
		document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false') } })
		document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pop.hidden = true })
		wrap.append(btn, pop)
		return wrap
	}

	/* ---------- small helper widgets (macOS / Windows style) ----------
	 * Clock, month calendar, weather, sticky note, checklist, countdown,
	 * timer, storage and calculator. Which ones are shown, and their
	 * contents, live in the same per-user preferences as the grid.
	 */
	const hdata = (key, fallback) => {
		PREFS.data = PREFS.data || {}
		if (PREFS.data[key] === undefined) PREFS.data[key] = fallback
		return PREFS.data[key]
	}
	const pad2 = (n) => String(n).padStart(2, '0')

	function helperCard(kind, title, icon, body, tools) {
		const card = h('section', { class: `fsh-card fsh-helper fsh-helper--${kind}` },
			h('header', { class: 'fsh-card__head' },
				h('h2', {}, h('span', { class: 'fsh-card__icon' }, svg(icon, 18)), title),
				h('div', { class: 'fsh-card__tools' }, tools || null)),
			h('div', { class: 'fsh-helper__body' }, body))
		return card
	}
	const toolBtn = (icon, label, onClick) => {
		const b = h('button', { class: 'fsh-iconbtn fsh-iconbtn--btn', type: 'button', title: label, 'aria-label': label }, svg(icon, 16))
		b.addEventListener('click', onClick)
		return b
	}

	// Clock: analog face, digital time, date, and optional world clocks
	function clockWidget() {
		const zones = hdata('clockZones', [])
		const face = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		face.setAttribute('viewBox', '0 0 100 100')
		face.setAttribute('class', 'fsh-clock__face')
		let marks = ''
		for (let i = 0; i < 12; i++) {
			const a = (i * 30 * Math.PI) / 180
			const r1 = i % 3 ? 42 : 38
			marks += `<line x1="${50 + r1 * Math.sin(a)}" y1="${50 - r1 * Math.cos(a)}" x2="${50 + 45 * Math.sin(a)}" y2="${50 - 45 * Math.cos(a)}" class="fsh-clock__mark${i % 3 ? '' : ' fsh-clock__mark--major'}"/>`
		}
		face.innerHTML = `<circle cx="50" cy="50" r="48" class="fsh-clock__dial"/>${marks}`
			+ '<line x1="50" y1="50" x2="50" y2="26" class="fsh-clock__h"/>'
			+ '<line x1="50" y1="50" x2="50" y2="14" class="fsh-clock__m"/>'
			+ '<line x1="50" y1="58" x2="50" y2="10" class="fsh-clock__s"/>'
			+ '<circle cx="50" cy="50" r="2.5" class="fsh-clock__pin"/>'
		const [hh, mm, ss] = ['h', 'm', 's'].map((k) => face.querySelector('.fsh-clock__' + k))
		const time = h('div', { class: 'fsh-clock__time' })
		const date = h('div', { class: 'fsh-clock__date' })
		const world = h('ul', { class: 'fsh-clock__world' })
		const editor = h('div', { class: 'fsh-helper__edit', hidden: true })
		const zoneList = h('datalist', { id: 'fsh-zones' })
		try { (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : []).forEach((z) => zoneList.appendChild(h('option', { value: z }))) } catch (e) { /* ignore */ }
		const zoneInput = h('input', { type: 'text', list: 'fsh-zones', placeholder: T('City or time zone, e.g. America/New_York'), class: 'fsh-helper__input' })
		const addZone = h('button', { class: 'fsh-helper__btn', type: 'button' }, T('Add'))
		addZone.addEventListener('click', () => {
			const z = zoneInput.value.trim()
			try { new Intl.DateTimeFormat('en', { timeZone: z }) } catch (e) { zoneInput.classList.add('fsh-helper__input--bad'); return }
			if (z && !zones.includes(z) && zones.length < 4) { zones.push(z); savePrefs(); zoneInput.value = ''; tick() }
		})
		editor.append(zoneInput, zoneList, addZone)
		const fmt = (d, tz, opts) => d.toLocaleString(lang, { timeZone: tz, ...opts })
		function tick() {
			const now = new Date()
			const s = now.getSeconds(), m = now.getMinutes() + s / 60, hr = (now.getHours() % 12) + m / 60
			hh.setAttribute('transform', `rotate(${hr * 30} 50 50)`)
			mm.setAttribute('transform', `rotate(${m * 6} 50 50)`)
			ss.setAttribute('transform', `rotate(${s * 6} 50 50)`)
			time.textContent = now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
			date.textContent = now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })
			world.replaceChildren(...zones.map((z) => {
				const rm = h('button', { class: 'fsh-x', type: 'button', title: T('Remove'), 'aria-label': T('Remove') }, '×')
				rm.addEventListener('click', () => { zones.splice(zones.indexOf(z), 1); savePrefs(); tick() })
				const off = Math.round((new Date(fmt(now, z, {})) - new Date(now.toLocaleString(lang))) / 36e5)
				return h('li', {},
					h('span', { class: 'fsh-clock__city' }, z.split('/').pop().replace(/_/g, ' ')),
					h('span', { class: 'fsh-clock__off' }, off ? (off > 0 ? '+' : '') + off + ' t' : ''),
					h('span', { class: 'fsh-clock__wt' }, fmt(now, z, { hour: '2-digit', minute: '2-digit' })),
					editor.hidden ? null : rm)
			}))
		}
		const card = helperCard('clock', T('Clock'), ICON.clock,
			[h('div', { class: 'fsh-clock' }, face, h('div', {}, time, date)), world, editor],
			toolBtn(ICON.gear, T('World clocks'), () => { editor.hidden = !editor.hidden; tick() }))
		tick()
		card.timer = setInterval(tick, 1000)
		return card
	}

	// Month calendar with ISO week numbers (Monday first)
	function monthWidget() {
		let view = new Date()
		view.setDate(1)
		const title = h('div', { class: 'fsh-month__title' })
		const grid = h('table', { class: 'fsh-month' })
		const isoWeek = (d) => {
			const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
			const day = t.getUTCDay() || 7
			t.setUTCDate(t.getUTCDate() + 4 - day)
			return Math.ceil(((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7)
		}
		function draw() {
			title.textContent = view.toLocaleDateString(lang, { month: 'long', year: 'numeric' })
			const today = new Date()
			const first = new Date(view)
			const start = new Date(first)
			start.setDate(1 - ((first.getDay() + 6) % 7))
			const head = h('tr', {}, h('th', { class: 'fsh-month__wk' }, T('Wk')),
				...Array.from({ length: 7 }, (_, i) => h('th', {}, new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: 'narrow' }))))
			const rows = []
			const d = new Date(start)
			for (let r = 0; r < 6; r++) {
				const tr = h('tr', {}, h('td', { class: 'fsh-month__wk' }, String(isoWeek(d))))
				for (let c = 0; c < 7; c++) {
					const cls = ['fsh-month__d']
					if (d.getMonth() !== view.getMonth()) cls.push('fsh-month__d--out')
					if (d.toDateString() === today.toDateString()) cls.push('fsh-month__d--today')
					if (c >= 5) cls.push('fsh-month__d--we')
					tr.appendChild(h('td', { class: cls.join(' ') }, h('span', {}, String(d.getDate()))))
					d.setDate(d.getDate() + 1)
				}
				rows.push(tr)
				if (d.getMonth() !== view.getMonth() && r >= 3) break
			}
			grid.replaceChildren(h('thead', {}, head), h('tbody', {}, rows))
		}
		const step = (n) => () => { view.setMonth(view.getMonth() + n); draw() }
		const todayBtn = toolBtn(ICON.calendar, T('Today'), () => { view = new Date(); view.setDate(1); draw() })
		const card = helperCard('month', T('Calendar'), ICON.calendar,
			[h('div', { class: 'fsh-month__bar' }, title,
				h('div', { class: 'fsh-month__nav' }, toolBtn(ICON.left, T('Previous month'), step(-1)), toolBtn(ICON.right, T('Next month'), step(1)))), grid],
			todayBtn)
		draw()
		// Roll over at midnight
		card.timer = setInterval(() => { const n = new Date(); if (n.getHours() === 0 && n.getMinutes() === 0) draw() }, 60000)
		return card
	}

	// Weather from Nextcloud's own weather app (met.no forecast)
	const WX = [
		[/thunder/, '⛈️'], [/sleet/, '🌨️'], [/snow/, '❄️'], [/rain/, '🌧️'], [/fog/, '🌫️'],
		[/partlycloudy/, '⛅'], [/fair/, '🌤️'], [/clearsky/, '☀️'], [/cloudy/, '☁️'],
	]
	const wxIcon = (code) => {
		if (!code) return '·'
		if (/_night/.test(code) && /clearsky|fair/.test(code)) return '🌙'
		return (WX.find(([re]) => re.test(code)) || [null, '🌡️'])[1]
	}
	function weatherWidget() {
		const body = h('div', { class: 'fsh-wx' })
		const WS = '/ocs/v2.php/apps/weather_status/api/v1'
		async function setPlace(address) {
			await fetch(`${root}${WS}/location`, {
				method: 'PUT',
				headers: { ...OCS, requesttoken: token(), 'Content-Type': 'application/json' },
				body: JSON.stringify({ address }),
			})
			load()
		}
		function askPlace(msg) {
			const input = h('input', { type: 'text', class: 'fsh-helper__input', placeholder: T('City, e.g. Oslo') })
			const go = h('button', { class: 'fsh-helper__btn', type: 'button' }, T('Save'))
			go.addEventListener('click', () => input.value.trim() && setPlace(input.value.trim()))
			input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && input.value.trim()) setPlace(input.value.trim()) })
			body.replaceChildren(h('p', { class: 'fsh-wx__ask' }, msg || T('Where are you? Weather comes from met.no through Nextcloud.')), h('div', { class: 'fsh-helper__row' }, input, go))
		}
		async function load() {
			try {
				const loc = await ocs(`${WS}/location`)
				if (!loc.lat) return askPlace()
				const fc = await ocs(`${WS}/forecast`)
				const now = fc[0]
				const temp = Math.round(now.data.instant.details.air_temperature)
				const code = (now.data.next_1_hours || now.data.next_6_hours || {}).summary?.symbol_code
				const place = (loc.address || '').split(',')[0]
				const hours = fc.slice(1, 6).map((f) => h('li', {},
					h('span', { class: 'fsh-wx__h' }, new Date(f.time).toLocaleTimeString(lang, { hour: '2-digit' })),
					h('span', { class: 'fsh-wx__i' }, wxIcon((f.data.next_1_hours || f.data.next_6_hours || {}).summary?.symbol_code)),
					h('span', { class: 'fsh-wx__t' }, Math.round(f.data.instant.details.air_temperature) + '°')))
				const change = h('button', { class: 'fsh-wx__place', type: 'button', title: T('Change place') }, place)
				change.addEventListener('click', () => askPlace(T('Change place')))
				body.replaceChildren(
					h('div', { class: 'fsh-wx__now' },
						h('div', {}, change, h('div', { class: 'fsh-wx__temp' }, temp + '°')),
						h('div', { class: 'fsh-wx__big' }, wxIcon(code))),
					h('ul', { class: 'fsh-wx__hours' }, hours))
			} catch (e) {
				body.replaceChildren(h('p', { class: 'fsh-wx__ask' }, T('Weather is not available.')))
			}
		}
		const card = helperCard('weather', T('Weather'), ICON.sun, body)
		load()
		card.timer = setInterval(() => { if (document.visibilityState === 'visible') load() }, 15 * 60000)
		return card
	}

	// Sticky note
	function noteWidget() {
		const area = h('textarea', { class: 'fsh-note', placeholder: T('Write something…'), maxlength: '4000' })
		area.value = hdata('note', '')
		let t = null
		area.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { PREFS.data.note = area.value; savePrefs() }, 500) })
		return helperCard('note', T('Note'), ICON.note, area)
	}

	// Checklist
	function todoWidget() {
		const items = hdata('todo', [])
		const list = h('ul', { class: 'fsh-todo' })
		const input = h('input', { type: 'text', class: 'fsh-helper__input', placeholder: T('Add a task…'), maxlength: '120' })
		const save = () => { PREFS.data.todo = items; savePrefs(); draw() }
		function draw() {
			list.replaceChildren(...items.map((it, i) => {
				const box = h('input', { type: 'checkbox', class: 'fsh-todo__box' })
				box.checked = !!it.d
				box.addEventListener('change', () => { it.d = box.checked; save() })
				const rm = h('button', { class: 'fsh-x', type: 'button', title: T('Remove'), 'aria-label': T('Remove') }, '×')
				rm.addEventListener('click', () => { items.splice(i, 1); save() })
				return h('li', { class: it.d ? 'fsh-todo--done' : '' }, h('label', {}, box, h('span', {}, it.t)), rm)
			}))
		}
		input.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' && input.value.trim() && items.length < 40) { items.push({ t: input.value.trim(), d: false }); input.value = ''; save() }
		})
		const clear = toolBtn(ICON.broom, T('Clear completed'), () => { for (let i = items.length - 1; i >= 0; i--) if (items[i].d) items.splice(i, 1); save() })
		draw()
		return helperCard('todo', T('Checklist'), ICON.check, [input, list], clear)
	}

	// Countdown to a date
	function countdownWidget() {
		const nextXmas = () => { const n = new Date(); const y = n.getMonth() === 11 && n.getDate() > 24 ? n.getFullYear() + 1 : n.getFullYear(); return `${y}-12-24` }
		const cd = hdata('countdown', { title: T('Christmas Eve'), date: nextXmas() })
		const num = h('div', { class: 'fsh-cd__num' })
		const label = h('div', { class: 'fsh-cd__label' })
		const when = h('div', { class: 'fsh-cd__when' })
		const tIn = h('input', { type: 'text', class: 'fsh-helper__input', maxlength: '40' })
		const dIn = h('input', { type: 'date', class: 'fsh-helper__input' })
		const editor = h('div', { class: 'fsh-helper__edit', hidden: true }, tIn, dIn)
		const save = () => { cd.title = tIn.value.trim() || cd.title; cd.date = dIn.value || cd.date; PREFS.data.countdown = cd; savePrefs(); draw() }
		tIn.addEventListener('change', save)
		dIn.addEventListener('change', save)
		function draw() {
			const target = new Date(cd.date + 'T00:00:00')
			const today = new Date(); today.setHours(0, 0, 0, 0)
			const days = Math.round((target - today) / 864e5)
			num.textContent = String(Math.abs(days))
			label.textContent = days === 0 ? T('Today is the day!') : days > 0 ? T('{n} days until {title}', { n: '', title: cd.title }).replace(/^\s+/, '') : T('days since {title}', { title: cd.title })
			when.textContent = target.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
			tIn.value = cd.title
			dIn.value = cd.date
		}
		draw()
		const card = helperCard('countdown', T('Countdown'), ICON.hourglass, [num, label, when, editor],
			toolBtn(ICON.gear, T('Edit'), () => { editor.hidden = !editor.hidden }))
		card.timer = setInterval(draw, 60 * 60000)
		return card
	}

	// Timer (not synced: it runs in this tab)
	function timerWidget() {
		let total = 25 * 60
		let left = total
		let end = 0
		let running = false
		const display = h('div', { class: 'fsh-timer__time' })
		const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		ring.setAttribute('viewBox', '0 0 100 100')
		ring.setAttribute('class', 'fsh-timer__ring')
		ring.innerHTML = '<circle cx="50" cy="50" r="44" class="fsh-timer__track"/><circle cx="50" cy="50" r="44" class="fsh-timer__bar" pathLength="100"/>'
		const bar = ring.querySelector('.fsh-timer__bar')
		const startBtn = h('button', { class: 'fsh-helper__btn fsh-helper__btn--primary', type: 'button' })
		const resetBtn = h('button', { class: 'fsh-helper__btn', type: 'button' }, T('Reset'))
		const presets = h('div', { class: 'fsh-timer__presets' }, ...[1, 5, 15, 25, 50].map((m) => {
			const b = h('button', { class: 'fsh-chip', type: 'button' }, m + ' min')
			b.addEventListener('click', () => { total = left = m * 60; running = false; draw() })
			return b
		}))
		function beep() {
			try {
				const ac = new (window.AudioContext || window.webkitAudioContext)()
				;[0, 0.35, 0.7].forEach((t) => {
					const o = ac.createOscillator(), g = ac.createGain()
					o.frequency.value = 880; o.connect(g); g.connect(ac.destination)
					g.gain.setValueAtTime(0.0001, ac.currentTime + t)
					g.gain.exponentialRampToValueAtTime(0.3, ac.currentTime + t + 0.02)
					g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.3)
					o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.32)
				})
			} catch (e) { /* ignore */ }
		}
		function draw() {
			if (running) left = Math.max(0, Math.round((end - Date.now()) / 1000))
			display.textContent = `${pad2(Math.floor(left / 60))}:${pad2(left % 60)}`
			bar.style.strokeDashoffset = String(100 - (left / total) * 100)
			startBtn.textContent = running ? T('Pause') : left < total && left > 0 ? T('Resume') : T('Start')
			if (running && left === 0) { running = false; beep(); toast(T('Time is up!')); draw() }
		}
		startBtn.addEventListener('click', () => {
			if (left === 0) left = total
			running = !running
			if (running) end = Date.now() + left * 1000
			draw()
		})
		resetBtn.addEventListener('click', () => { running = false; left = total; draw() })
		draw()
		const card = helperCard('timer', T('Timer'), ICON.timer,
			[h('div', { class: 'fsh-timer' }, ring, display), presets, h('div', { class: 'fsh-helper__row fsh-helper__row--center' }, startBtn, resetBtn)])
		card.timer = setInterval(() => { if (running) draw() }, 250)
		return card
	}

	// Storage used
	function storageWidget() {
		const body = h('div', { class: 'fsh-store' })
		async function load() {
			try {
				const u = await ocs('/ocs/v2.php/cloud/user')
				const q = u.quota || {}
				const used = q.used || 0
				const limited = q.quota > 0 && q.total > 0
				const pct = limited ? Math.min(100, (used / q.total) * 100) : 0
				const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
				ring.setAttribute('viewBox', '0 0 100 100')
				ring.setAttribute('class', 'fsh-store__ring' + (pct > 90 ? ' fsh-store__ring--full' : ''))
				ring.innerHTML = `<circle cx="50" cy="50" r="42" class="fsh-timer__track"/><circle cx="50" cy="50" r="42" class="fsh-store__bar" pathLength="100" style="stroke-dashoffset:${100 - pct}"/>`
				body.replaceChildren(
					h('div', { class: 'fsh-store__wrap' }, ring, h('div', { class: 'fsh-store__pct' }, limited ? Math.round(pct) + '%' : '∞')),
					h('div', {},
						h('div', { class: 'fsh-store__used' }, bytes(used)),
						h('div', { class: 'fsh-store__of' }, limited ? T('of {total} used', { total: bytes(q.total) }) : T('used, no limit'))))
			} catch (e) {
				body.replaceChildren(h('p', { class: 'fsh-wx__ask' }, T('Not available.')))
			}
		}
		const card = helperCard('storage', T('Storage'), ICON.disk, body)
		card.addEventListener('click', (e) => { if (!e.target.closest('.fsh-card__head')) location.href = `${root}/index.php/apps/files/` })
		load()
		card.timer = setInterval(() => { if (document.visibilityState === 'visible') load() }, 10 * 60000)
		return card
	}

	// Calculator (no eval: a small immediate-execution calculator)
	function calcWidget() {
		let cur = '0', acc = null, op = null, fresh = true
		const screen = h('div', { class: 'fsh-calc__screen' }, '0')
		const fmtN = (n) => {
			if (!isFinite(n)) return T('Error')
			const s = String(Math.round(n * 1e10) / 1e10)
			return s.length > 12 ? n.toExponential(6) : s
		}
		const show = () => { screen.textContent = cur.replace('.', (1.1).toLocaleString(lang).charAt(1)) }
		const calc = (a, b, o) => (o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? a / b : b)
		function press(k) {
			if (/^[0-9]$/.test(k)) { cur = fresh || cur === '0' ? k : (cur.length < 12 ? cur + k : cur); fresh = false }
			else if (k === ',') { if (fresh) { cur = '0.'; fresh = false } else if (!cur.includes('.')) cur += '.' }
			else if (k === 'C') { cur = '0'; acc = null; op = null; fresh = true }
			else if (k === '±') cur = fmtN(-parseFloat(cur))
			else if (k === '%') cur = fmtN(parseFloat(cur) / 100)
			else if (k === '=') { if (op !== null) { cur = fmtN(calc(acc, parseFloat(cur), op)); acc = null; op = null; fresh = true } }
			else { if (op !== null && !fresh) cur = fmtN(calc(acc, parseFloat(cur), op)); acc = parseFloat(cur); op = k; fresh = true }
			show()
		}
		const keys = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '=']
		const pad = h('div', { class: 'fsh-calc__pad' }, keys.map((k) => {
			const b = h('button', { type: 'button', class: 'fsh-calc__k' + (/[÷×−+=]/.test(k) ? ' fsh-calc__k--op' : /[C±%]/.test(k) ? ' fsh-calc__k--fn' : '') + (k === '0' ? ' fsh-calc__k--wide' : '') }, k)
			b.addEventListener('click', () => press(k))
			return b
		}))
		const card = helperCard('calc', T('Calculator'), ICON.calc, [screen, pad])
		card.tabIndex = -1
		card.addEventListener('keydown', (e) => {
			const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', '.': ',', ',': ',', '%': '%' }
			const k = /^[0-9]$/.test(e.key) ? e.key : map[e.key]
			if (k && !e.target.closest('input, textarea')) { e.preventDefault(); press(k) }
		})
		return card
	}

	/* ---------- tiny "glance" widgets: no title bar, content scales with the tile ---------- */
	function bareCard(kind, body, onSettings) {
		const card = h('section', { class: `fsh-card fsh-bare fsh-bare--${kind}` }, body)
		if (onSettings) {
			const gear = h('button', { class: 'fsh-bare__gear', type: 'button', title: T('Edit'), 'aria-label': T('Edit') }, svg(ICON.gear, 14))
			gear.addEventListener('click', (e) => { e.stopPropagation(); onSettings(card) })
			card.appendChild(gear)
		}
		return card
	}

	function analogWidget() {
		const face = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		face.setAttribute('viewBox', '0 0 100 100')
		face.setAttribute('class', 'fsh-analog')
		let marks = ''
		for (let i = 0; i < 60; i++) {
			const a = (i * 6 * Math.PI) / 180
			const major = i % 5 === 0
			const r1 = major ? 39 : 42
			marks += `<line x1="${(50 + r1 * Math.sin(a)).toFixed(2)}" y1="${(50 - r1 * Math.cos(a)).toFixed(2)}" x2="${(50 + 45 * Math.sin(a)).toFixed(2)}" y2="${(50 - 45 * Math.cos(a)).toFixed(2)}" class="fsh-clock__mark${major ? ' fsh-clock__mark--major' : ''}"/>`
		}
		let nums = ''
		for (let i = 1; i <= 12; i++) {
			const a = (i * 30 * Math.PI) / 180
			nums += `<text x="${(50 + 31 * Math.sin(a)).toFixed(2)}" y="${(50 - 31 * Math.cos(a) + 3.6).toFixed(2)}" class="fsh-analog__n">${i}</text>`
		}
		face.innerHTML = `<circle cx="50" cy="50" r="48" class="fsh-clock__dial"/>${marks}${nums}`
			+ '<line x1="50" y1="50" x2="50" y2="27" class="fsh-clock__h"/>'
			+ '<line x1="50" y1="50" x2="50" y2="12" class="fsh-clock__m"/>'
			+ '<line x1="50" y1="60" x2="50" y2="9" class="fsh-clock__s"/>'
			+ '<circle cx="50" cy="50" r="2.2" class="fsh-clock__pin"/>'
		const [hh, mm, ss] = ['h', 'm', 's'].map((k) => face.querySelector('.fsh-clock__' + k))
		const tick = () => {
			const n = new Date()
			const s = n.getSeconds(), m = n.getMinutes() + s / 60, hr = (n.getHours() % 12) + m / 60
			hh.setAttribute('transform', `rotate(${hr * 30} 50 50)`)
			mm.setAttribute('transform', `rotate(${m * 6} 50 50)`)
			ss.setAttribute('transform', `rotate(${s * 6} 50 50)`)
		}
		const card = bareCard('analog', face)
		tick()
		card.timer = setInterval(tick, 1000)
		return card
	}

	function digitalWidget() {
		const time = h('div', { class: 'fsh-big fsh-digital__t' })
		const sec = h('span', { class: 'fsh-digital__s' })
		const sub = h('div', { class: 'fsh-small' })
		const tick = () => {
			const n = new Date()
			time.textContent = n.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
			sec.textContent = pad2(n.getSeconds())
			time.appendChild(sec)
			sub.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' ')
		}
		const card = bareCard('digital', h('div', { class: 'fsh-bare__stack' }, time, sub))
		tick()
		card.timer = setInterval(tick, 1000)
		return card
	}

	function dateWidget() {
		const wd = h('div', { class: 'fsh-date__wd' })
		const day = h('div', { class: 'fsh-big fsh-date__d' })
		const mon = h('div', { class: 'fsh-small' })
		const draw = () => {
			const n = new Date()
			wd.textContent = n.toLocaleDateString(lang, { weekday: 'long' })
			day.textContent = String(n.getDate())
			mon.textContent = n.toLocaleDateString(lang, { month: 'long', year: 'numeric' })
		}
		const card = bareCard('date', h('div', { class: 'fsh-bare__stack' }, wd, day, mon))
		draw()
		card.timer = setInterval(draw, 60000)
		return card
	}

	const isoWeekOf = (d) => {
		const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
		t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7))
		return Math.ceil(((t - new Date(Date.UTC(t.getUTCFullYear(), 0, 1))) / 864e5 + 1) / 7)
	}
	function weekWidget() {
		const num = h('div', { class: 'fsh-big fsh-week__n' })
		const label = h('div', { class: 'fsh-small' }, T('Week'))
		const draw = () => { num.textContent = String(isoWeekOf(new Date())) }
		const card = bareCard('week', h('div', { class: 'fsh-bare__stack' }, label, num))
		draw()
		card.timer = setInterval(draw, 60000)
		return card
	}

	function miniWeatherWidget() {
		const icon = h('div', { class: 'fsh-mwx__i' })
		const temp = h('div', { class: 'fsh-big fsh-mwx__t' })
		const place = h('div', { class: 'fsh-small' })
		const WS = '/ocs/v2.php/apps/weather_status/api/v1'
		const stack = h('div', { class: 'fsh-bare__stack fsh-mwx' }, icon, temp, place)
		// Ask for a place right in the tile (shared with Nextcloud's own weather status)
		function askPlace() {
			const input = h('input', { type: 'text', class: 'fsh-helper__input', placeholder: T('City, e.g. Oslo') })
			input.addEventListener('keydown', async (e) => {
				if (e.key === 'Escape') { form.remove(); return }
				if (e.key !== 'Enter' || !input.value.trim()) return
				await fetch(`${root}${WS}/location`, {
					method: 'PUT',
					headers: { ...OCS, requesttoken: token(), 'Content-Type': 'application/json' },
					body: JSON.stringify({ address: input.value.trim() }),
				})
				form.remove()
				load()
			})
			const form = h('div', { class: 'fsh-mwx__ask' }, input)
			card.appendChild(form)
			input.focus()
		}
		async function load() {
			try {
				const loc = await ocs(`${WS}/location`)
				if (!loc.lat) { icon.textContent = '🌤️'; temp.textContent = '–'; place.textContent = T('Choose a place'); return }
				const fc = await ocs(`${WS}/forecast`)
				const now = fc[0]
				icon.textContent = wxIcon((now.data.next_1_hours || now.data.next_6_hours || {}).summary?.symbol_code)
				temp.textContent = Math.round(now.data.instant.details.air_temperature) + '°'
				place.textContent = (loc.address || '').split(',')[0]
			} catch (e) { temp.textContent = '–' }
		}
		const card = bareCard('mwx', stack, askPlace)
		load()
		card.timer = setInterval(() => { if (document.visibilityState === 'visible') load() }, 15 * 60000)
		return card
	}

	// Picture frame: images chosen from the user's own Nextcloud files; several rotate
	function photoWidget() {
		const img = h('img', { class: 'fsh-photo__img', alt: '' })
		const empty = h('button', { class: 'fsh-photo__empty', type: 'button' }, svg(ICON.photo, 28), T('Choose pictures'))
		let i = 0
		const src = (path) => `${root}/index.php/core/preview.png?file=${encodeURIComponent(path)}&x=1600&y=1600&a=1&mode=cover`
		function show() {
			const list = hdata('photos', [])
			empty.hidden = list.length > 0
			img.hidden = !list.length
			if (!list.length) return
			i = (i + 1) % list.length
			const next = new Image()
			next.onload = () => { img.src = next.src; img.classList.remove('fsh-photo__img--fade'); void img.offsetWidth; img.classList.add('fsh-photo__img--fade') }
			next.src = src(list[i])
		}
		function choose() {
			const pick = (paths) => {
				const list = (Array.isArray(paths) ? paths : [paths]).filter(Boolean).slice(0, 50)
				if (!list.length) return
				PREFS.data.photos = list
				savePrefs()
				i = -1
				show()
			}
			try {
				OC.dialogs.filepicker(T('Choose pictures'), pick, true, ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'], true, 1)
			} catch (e) { toast(T('Could not open the file picker')) }
		}
		empty.addEventListener('click', choose)
		const card = bareCard('photo', [img, empty], choose)
		i = -1
		show()
		card.timer = setInterval(() => { if (document.visibilityState === 'visible' && hdata('photos', []).length > 1) show() }, 30000)
		return card
	}

	// Sizes are in grid cells: 24 columns, 16px rows
	const HELPERS = {
		'fs-analog': { make: analogWidget, name: 'Analog clock', desc: 'A classic clock face', icon: 'clock', size: { w: 4, h: 9 } },
		'fs-digital': { make: digitalWidget, name: 'Digital clock', desc: 'Big, easy-to-read time', icon: 'clock', size: { w: 5, h: 6 } },
		'fs-date': { make: dateWidget, name: 'Date', desc: 'Today, like a tear-off calendar', icon: 'calendar', size: { w: 4, h: 8 } },
		'fs-week': { make: weekWidget, name: 'Week number', desc: 'The current week', icon: 'calendar', size: { w: 3, h: 6 } },
		'fs-miniweather': { make: miniWeatherWidget, name: 'Weather (small)', desc: 'Temperature right now', icon: 'sun', size: { w: 4, h: 7 } },
		'fs-photo': { make: photoWidget, name: 'Pictures', desc: 'Your own pictures from Files', icon: 'photo', size: { w: 8, h: 14 } },
		'fs-weather': { make: weatherWidget, name: 'Weather', desc: 'Now and the next hours (met.no)', icon: 'sun', size: { w: 8, h: 10 } },
		'fs-clock': { make: clockWidget, name: 'World clock', desc: 'Time, date and other time zones', icon: 'clock', size: { w: 6, h: 12 } },
		'fs-month': { make: monthWidget, name: 'Calendar', desc: 'Month view with week numbers', icon: 'calendar', size: { w: 6, h: 15 } },
		'fs-note': { make: noteWidget, name: 'Note', desc: 'A quick note, saved automatically', icon: 'note', size: { w: 6, h: 12 } },
		'fs-todo': { make: todoWidget, name: 'Checklist', desc: 'Small to-do list', icon: 'check', size: { w: 6, h: 14 } },
		'fs-countdown': { make: countdownWidget, name: 'Countdown', desc: 'Days until a date', icon: 'hourglass', size: { w: 6, h: 8 } },
		'fs-timer': { make: timerWidget, name: 'Timer', desc: 'Focus timer with a sound at the end', icon: 'timer', size: { w: 6, h: 14 } },
		'fs-storage': { make: storageWidget, name: 'Storage', desc: 'How much of your space is used', icon: 'disk', size: { w: 6, h: 8 } },
		'fs-calc': { make: calcWidget, name: 'Calculator', desc: 'For quick sums', icon: 'calc', size: { w: 6, h: 17 } },
	}

	// Gallery: add and remove helper widgets
	// One Widgets menu: Home's own small widgets and the widgets from installed apps
	function widgetMenu(board) {
		const wrap = h('div', { class: 'fsh-bgpick' })
		const btn = h('button', { class: 'fsh-link', type: 'button', 'aria-haspopup': 'true' }, T('Widgets'))
		const pop = h('div', { class: 'fsh-bgpick__pop fsh-gallery', hidden: true })
		const item = (id, iconEl, name, desc) => {
			const active = board.isOn(id)
			const b = h('button', { class: 'fsh-gallery__item', type: 'button', 'aria-pressed': String(active) },
				iconEl,
				h('span', { class: 'fsh-gallery__text' }, h('strong', {}, name), desc ? h('span', {}, desc) : null),
				h('span', { class: 'fsh-gallery__state' }, active ? '✓' : '+'))
			b.addEventListener('click', async (e) => {
				e.stopPropagation()
				b.disabled = true
				await board.toggle(id, !active)
				draw()
			})
			return b
		}
		function draw() {
			const apps = board.available()
			pop.replaceChildren(
				h('div', { class: 'fsh-gallery__title' }, T('Small widgets')),
				...Object.entries(HELPERS).map(([id, def]) => item(id,
					h('span', { class: `fsh-gallery__icon fsh-gallery__icon--${def.icon}` }, svg(ICON[def.icon], 20)), T(def.name), T(def.desc))),
				apps.length ? h('div', { class: 'fsh-gallery__title fsh-gallery__title--sep' }, T('From your apps')) : null,
				...apps.map((w) => item(w.id, h('span', { class: 'fsh-gallery__icon fsh-gallery__icon--app' }, widgetIcon(w)), w.title, '')))
		}
		btn.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; draw() })
		document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) pop.hidden = true })
		document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pop.hidden = true })
		wrap.append(btn, pop)
		return wrap
	}

	/* ---------- free grid (move + resize, saved per user on the server) ---------- */
	// Small cells, no gaps: the space between cards is padding inside each tile
	const COLS = 48
	const ROW = 8 // px per grid row
	const GAP = 0
	const MIN = { w: 4, h: 10 }

	function gridBoard() {
		const el = h('div', { class: 'fsh-board' })
		const hint = h('div', { class: 'fsh-board__hint', hidden: true }, T('Drag a title to move, drag the corner to resize'))
		const tiles = new Map() // id -> tile element
		let order = [] // ids currently shown
		let pos = PREFS.items // id -> { x, y, w, h }
		let editing = false

		const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

		// Default spot for a widget that has none yet
		function place(id, index) {
			if (id === 'recent') return { x: 0, y: 0, w: 32, h: 98 }
			const hs = HELPERS[id] && HELPERS[id].size // listed in the older 24×16 units
			const size = hs ? { w: hs.w * 2, h: Math.round(hs.h * 3.5) } : { w: 16, h: 63 }
			const taken = order.filter((o) => o !== id && pos[o]).map((o) => pos[o])
			// Right-hand column first, then rows below
			const tryAt = (x, y) => !taken.some((t) => overlaps(t, { x, y, ...size }))
			if (index <= 4 && !HELPERS[id]) for (let y = 0; y < 200; y++) if (tryAt(32, y)) return { x: 32, y, ...size }
			for (let y = 0; y < 400; y++) for (let x = 0; x + size.w <= COLS; x++) if (tryAt(x, y)) return { x, y, ...size }
			return { x: 0, y: 999, ...size }
		}

		// Push overlapping tiles down, then let everything float up (no gaps)
		function settle(fixed) {
			const ids = [...order].sort((a, b) => (a === fixed ? -1 : b === fixed ? 1 : 0) || pos[a].y - pos[b].y || pos[a].x - pos[b].x)
			const placed = []
			for (const id of ids) {
				const p = pos[id]
				if (id !== fixed) {
					// Free placement: tiles stay where they are put (no floating up);
					// only a tile that would be covered is moved down out of the way
					let hit
					while ((hit = placed.find((q) => overlaps(p, pos[q])))) p.y = pos[hit].y + pos[hit].h
				}
				placed.push(id)
			}
		}

		function apply() {
			for (const id of order) {
				const t = tiles.get(id)
				const p = pos[id]
				t.style.gridColumn = `${p.x + 1} / span ${p.w}`
				t.style.gridRow = `${p.y + 1} / span ${p.h}`
				t.style.order = String(p.y * COLS + p.x) // reading order on small screens
			}
		}

		function save() {
			PREFS.items = pos
			savePrefs()
		}

		function tileFor(id, card) {
			let t = tiles.get(id)
			if (t && t.firstElementChild === card) return t
			if (!t) {
				t = h('div', { class: 'fsh-tile', 'data-id': id })
				const grip = h('button', { class: 'fsh-tile__resize', type: 'button', title: T('Resize'), 'aria-label': T('Resize') })
				const ctl = (cls, label, glyph, fn) => {
					const b = h('button', { class: `fsh-tile__ctl ${cls}`, type: 'button', title: T(label), 'aria-label': T(label) }, glyph)
					b.addEventListener('pointerdown', (e) => e.stopPropagation())
					b.addEventListener('click', (e) => { e.stopPropagation(); fn() })
					return b
				}
				const controls = [
					ctl('fsh-tile__ctl--l', 'Move left', '‹', () => jump(id, -1, 0)),
					ctl('fsh-tile__ctl--r', 'Move right', '›', () => jump(id, 1, 0)),
					ctl('fsh-tile__ctl--u', 'Move up', '‹', () => jump(id, 0, -1)),
					ctl('fsh-tile__ctl--d', 'Move down', '›', () => jump(id, 0, 1)),
				]
				if (id !== 'recent') controls.push(ctl('fsh-tile__ctl--x', 'Remove widget', '×', () => api.onRemove && api.onRemove(id)))
				t.append(card, grip, ...controls)
				tiles.set(id, t)
				wire(t, id, grip)
			} else {
				t.replaceChild(card, t.firstElementChild)
			}
			return t
		}

		// Jump over the nearest neighbour in a direction (or to the edge if there is none)
		function jump(id, dx, dy) {
			const p = pos[id]
			const others = order.filter((o) => o !== id && pos[o]).map((o) => pos[o])
			const sideBySide = (q) => q.y < p.y + p.h && p.y < q.y + q.h
			const stacked = (q) => q.x < p.x + p.w && p.x < q.x + q.w
			if (dx) {
				const row = others.filter(sideBySide)
				const n = dx < 0
					? row.filter((q) => q.x + q.w <= p.x).sort((a, b) => b.x + b.w - (a.x + a.w))[0]
					: row.filter((q) => q.x >= p.x + p.w).sort((a, b) => a.x - b.x)[0]
				p.x = !n ? (dx < 0 ? 0 : COLS - p.w) : dx < 0 ? Math.max(0, n.x - p.w) : Math.min(COLS - p.w, n.x + n.w)
			} else {
				const col = others.filter(stacked)
				const n = dy < 0
					? col.filter((q) => q.y + q.h <= p.y).sort((a, b) => b.y + b.h - (a.y + a.h))[0]
					: col.filter((q) => q.y >= p.y + p.h).sort((a, b) => a.y - b.y)[0]
				if (dy < 0) p.y = n ? Math.max(0, n.y) : 0 // take its place; it moves down below
				else if (n) {
					// swap: the neighbour moves up into our spot, we go below it
					const top = p.y
					n.y = top
					p.y = top + n.h
				}
			}
			settle(id)
			apply()
			save()
		}

		function pitch() {
			const w = el.clientWidth
			return { x: (w - GAP * (COLS - 1)) / COLS + GAP, y: ROW + GAP }
		}

		function wire(t, id, grip) {
			// Move: drag the card's title bar
			t.addEventListener('pointerdown', (e) => {
				if (!editing || e.button !== 0) return
				const head = e.target.closest('.fsh-card__head') || (t.querySelector('.fsh-bare') && !e.target.closest('.fsh-tile__resize') ? t : null)
				if (!head || e.target.closest('a, button, input')) return
				e.preventDefault()
				drag(e, t, id, 'move')
			})
			// Resize: drag the corner
			grip.addEventListener('pointerdown', (e) => {
				if (!editing || e.button !== 0) return
				e.preventDefault()
				e.stopPropagation()
				drag(e, t, id, 'resize')
			})
		}

		function drag(e, t, id, mode) {
			const start = { ...pos[id] }
			const before = Object.fromEntries(order.map((o) => [o, { ...pos[o] }]))
			const sx = e.clientX
			const sy = e.clientY
			const P = pitch()
			t.classList.add('fsh-tile--drag')
			t.setPointerCapture(e.pointerId)
			const move = (ev) => {
				const dx = ev.clientX - sx
				const dy = ev.clientY - sy
				const p = pos[id]
				if (mode === 'move') {
					p.x = Math.max(0, Math.min(COLS - p.w, Math.round(start.x + dx / P.x)))
					p.y = Math.max(0, Math.round(start.y + dy / P.y))
					// follow the pointer smoothly between snaps
					t.style.transform = `translate(${dx - (p.x - start.x) * P.x}px, ${dy - (p.y - start.y) * P.y}px)`
				} else {
					p.w = Math.max(MIN.w, Math.min(COLS - p.x, Math.round(start.w + dx / P.x)))
					p.h = Math.max(MIN.h, Math.round(start.h + dy / P.y))
				}
				// others return to their spot from before the drag, then make room
				for (const o of order) if (o !== id) Object.assign(pos[o], before[o])
				settle(id)
				apply()
			}
			const up = () => {
				t.releasePointerCapture(e.pointerId)
				t.removeEventListener('pointermove', move)
				t.removeEventListener('pointerup', up)
				t.removeEventListener('pointercancel', up)
				t.classList.remove('fsh-tile--drag')
				t.style.transform = ''
				settle(id)
				apply()
				save()
			}
			t.addEventListener('pointermove', move)
			t.addEventListener('pointerup', up)
			t.addEventListener('pointercancel', up)
		}

		const api = {
			el,
			hint,
			onRemove: null,
			setCards(list) {
				order = list.map(([id]) => id)
				list.forEach(([id, card], i) => {
					tileFor(id, card)
					if (!pos[id]) pos[id] = place(id, i)
				})
				settle(null)
				el.replaceChildren(...order.map((id) => tiles.get(id)))
				apply()
			},
			setEditing(on) {
				editing = on
				el.classList.toggle('fsh-board--edit', on)
				hint.hidden = !on
			},
			reset() {
				pos = {}
				order.forEach((id, i) => { pos[id] = place(id, i) })
				settle(null)
				apply()
				save()
			},
		}
		return api
	}

	/* ---------- misc ---------- */
	function skeleton(n) {
		return h('div', { class: 'fsh-skeleton', 'aria-hidden': 'true' },
			Array.from({ length: n }, () => h('div', { class: 'fsh-skeleton__row' })))
	}
	function toast(msg) {
		if (window.OC && OC.Notification && OC.Notification.showTemporary) return OC.Notification.showTemporary(msg)
		const t = h('div', { class: 'fsh-toast', role: 'status' }, msg)
		document.body.appendChild(t)
		setTimeout(() => t.remove(), 4000)
	}
	function addClassicToggle() {
		const run = () => {
			const footer = document.querySelector('#app-dashboard .footer')
			if (!footer) return setTimeout(run, 300)
			if (footer.querySelector('.fsh-switch')) return
			const btn = h('button', { class: 'fsh-switch fsh-link', type: 'button' }, T('Switch to the new Home'))
			btn.addEventListener('click', () => { localStorage.removeItem('fs-home'); location.reload() })
			footer.appendChild(btn)
		}
		run()
	}

	/* ---------- mount ---------- */
	async function mount() {
		const dash = document.getElementById('app-dashboard')
		if (!dash) return setTimeout(mount, 100)
		if (document.getElementById('fs-home')) return
		document.body.classList.add('fs-home-active')

		const now = new Date()
		const grid = gridBoard()
		const recent = recentWidget()
		const board = widgetBoard(grid)
		grid.onRemove = (id) => board.toggle(id, false)
		board.recent = recent
		board.render()

		// Arrange mode: move and resize the widgets
		const arrange = h('button', { class: 'fsh-link', type: 'button' }, T('Arrange'))
		const reset = h('button', { class: 'fsh-link', type: 'button', hidden: true }, T('Reset layout'))
		arrange.addEventListener('click', () => {
			const on = !grid.el.classList.contains('fsh-board--edit')
			grid.setEditing(on)
			arrange.textContent = on ? T('Done') : T('Arrange')
			reset.hidden = !on
		})
		reset.addEventListener('click', () => grid.reset())

		const customize = h('button', { class: 'fsh-link', type: 'button' }, T('Customize'))
		customize.addEventListener('click', () => board.customize())
		// Full width: the grid fills the window instead of a centred column
		const wide = h('button', { class: 'fsh-link fsh-wide', type: 'button', role: 'switch', title: T('Use the whole width of the window') },
			h('span', { class: 'fsh-wide__track' }, h('span', { class: 'fsh-wide__knob' })), T('Full width'))
		const applyWide = () => {
			wide.setAttribute('aria-checked', String(!!PREFS.wide))
			document.getElementById('fs-home')?.classList.toggle('fsh--wide', !!PREFS.wide)
		}
		wide.addEventListener('click', () => { PREFS.wide = !PREFS.wide; applyWide(); savePrefs() })
		applyBackground()
		matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyBackground)

		const classic = h('button', { class: 'fsh-link', type: 'button' }, T('Classic dashboard'))
		classic.addEventListener('click', () => { localStorage.setItem('fs-home', 'off'); location.reload() })

		const home = h('main', { id: 'fs-home', class: 'fsh' },
			h('header', { class: 'fsh-hero' },
				h('div', {},
					h('h1', {}, greeting()),
					h('p', { class: 'fsh-date' }, now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }))),
				h('div', { class: 'fsh-hero__tools' }, reset, arrange, widgetMenu(board), backgroundPicker(), wide, classic)),
			h('div', { class: 'fsh-createbar-slot' }),
			grid.hint,
			grid.el)

		dash.parentElement.insertBefore(home, dash)
		applyWide()

		// Create bar only shows what the server can actually create
		try {
			const creators = await ocs('/ocs/v2.php/apps/files/api/v1/templates')
			home.querySelector('.fsh-createbar-slot').replaceWith(createBar(creators))
		} catch (e) {
			home.querySelector('.fsh-createbar-slot').remove()
		}

		// Refresh side widgets when coming back to the tab
		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'visible') board.refreshAll()
		})
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
	else mount()
})()
