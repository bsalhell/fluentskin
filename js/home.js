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
		'Create new': ['calendar'], 'All': ['tasks'], 'Favorite': ['spreed'],
		'Name': ['calendar'], 'Location': ['calendar'], 'Modified': ['circles'], 'Size': ['circles'],
		'Open {name}': ['circles', 'Open %s'], 'Unread': ['spreed'], 'Important': ['tasks'], 'You': ['spreed'],
		'Upcoming': ['calendar', 'Upcoming events'], 'Nothing scheduled. Enjoy the free time.': ['calendar', 'No events'],
		'Customize': ['dashboard'],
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

	function widgetBoard(sideCol, moreGrid) {
		const cards = new Map()
		let widgets = {}

		async function load() {
			try {
				const [ws, lay] = await Promise.all([
					ocs('/ocs/v2.php/apps/dashboard/api/v1/widgets'),
					ocs('/ocs/v2.php/apps/dashboard/api/v3/layout'),
				])
				widgets = ws
				return lay.layout || []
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
			for (const [id, card] of cards) {
				if (!ids.includes(id)) { clearInterval(card.timer); cards.delete(id) }
			}
			const list = ids.map((id) => {
				if (!cards.has(id)) {
					const w = widgets[id]
					const card = HANDMADE[id] ? HANDMADE[id]()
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
			sideCol.replaceChildren(...list.slice(0, 4))
			moreGrid.replaceChildren(...list.slice(4))
			moreGrid.hidden = list.length <= 4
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

		return { render, customize, refreshAll: () => cards.forEach((c) => c.refresh && c.refresh()) }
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
		const side = h('div', { class: 'fsh-side-col' })
		const moreGrid = h('div', { class: 'fsh-more', hidden: true })
		const main = h('div', { class: 'fsh-main-col' }, recentWidget(), moreGrid)
		const board = widgetBoard(side, moreGrid)
		board.render()

		const customize = h('button', { class: 'fsh-link', type: 'button' }, T('Customize'))
		customize.addEventListener('click', () => board.customize())

		const classic = h('button', { class: 'fsh-link', type: 'button' }, T('Classic dashboard'))
		classic.addEventListener('click', () => { localStorage.setItem('fs-home', 'off'); location.reload() })

		const home = h('main', { id: 'fs-home', class: 'fsh' },
			h('header', { class: 'fsh-hero' },
				h('div', {},
					h('h1', {}, greeting()),
					h('p', { class: 'fsh-date' }, now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }))),
				h('div', { class: 'fsh-hero__tools' }, customize, classic)),
			h('div', { class: 'fsh-createbar-slot' }),
			h('div', { class: 'fsh-grid' }, main, side))

		dash.parentElement.insertBefore(home, dash)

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
