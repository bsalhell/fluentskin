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

	function widgetBoard(grid) {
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

		const api = { render, customize, refreshAll: () => cards.forEach((c) => c.refresh && c.refresh()) }
		return api
	}

	/* ---------- saved Home preferences (grid + background), per user on the server ---------- */
	const PREFS = (() => {
		try {
			const raw = (window.OCP && OCP.InitialState && OCP.InitialState.loadState('fluentskin', 'home_grid', '')) || localStorage.getItem('fs-home-grid') || ''
			const saved = raw ? JSON.parse(raw) : {}
			return { items: saved.items || {}, bg: saved.bg || null }
		} catch (e) {
			return { items: {}, bg: null }
		}
	})()
	let prefsTimer = null
	function savePrefs() {
		const value = JSON.stringify({ v: 1, items: PREFS.items, bg: PREFS.bg })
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

	function meshGradient(hues, muted) {
		const dark = isDark()
		const sat = muted ? 18 : dark ? 55 : 85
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
		if (bg && bg.id === 'custom' && bg.color) {
			const hh = hueOf(bg.color)
			image = meshGradient([hh, (hh + 35) % 360, (hh + 325) % 360])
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
		// Own colour: any colour becomes a soft gradient around its hue
		const input = h('input', { type: 'color', class: 'fsh-swatch__input', value: (PREFS.bg && PREFS.bg.color) || '#7fa8e0', 'aria-label': T('Own colour') })
		const own = h('label', { class: 'fsh-swatch', 'data-id': 'custom', role: 'menuitemradio', title: T('Own colour') },
			h('span', { class: 'fsh-swatch__dot fsh-swatch__dot--rainbow' }), h('span', { class: 'fsh-swatch__label' }, T('Own colour')), input)
		input.addEventListener('input', () => choose({ id: 'custom', color: input.value }))
		pop.appendChild(own)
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

	/* ---------- free grid (move + resize, saved per user on the server) ---------- */
	const COLS = 12
	const ROW = 40 // px per grid row
	const GAP = 16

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
			if (id === 'recent') return { x: 0, y: 0, w: 8, h: 14 }
			const size = { w: 4, h: 9 }
			const taken = order.filter((o) => o !== id && pos[o]).map((o) => pos[o])
			// Right-hand column first, then rows below
			const tryAt = (x, y) => !taken.some((t) => overlaps(t, { x, y, ...size }))
			if (index <= 4) for (let y = 0; y < 200; y++) if (tryAt(8, y)) return { x: 8, y, ...size }
			for (let y = 0; y < 400; y++) for (let x = 0; x + size.w <= COLS; x += 4) if (tryAt(x, y)) return { x, y, ...size }
			return { x: 0, y: 999, ...size }
		}

		// Push overlapping tiles down, then let everything float up (no gaps)
		function settle(fixed) {
			const ids = [...order].sort((a, b) => (a === fixed ? -1 : b === fixed ? 1 : 0) || pos[a].y - pos[b].y || pos[a].x - pos[b].x)
			const placed = []
			for (const id of ids) {
				const p = pos[id]
				if (id !== fixed) {
					// float up as far as possible
					while (p.y > 0 && !placed.some((q) => overlaps({ ...p, y: p.y - 1 }, pos[q]))) p.y--
					// then down below anything it still overlaps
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
				t.append(card, grip)
				tiles.set(id, t)
				wire(t, id, grip)
			} else {
				t.replaceChild(card, t.firstElementChild)
			}
			return t
		}

		function pitch() {
			const w = el.clientWidth
			return { x: (w - GAP * (COLS - 1)) / COLS + GAP, y: ROW + GAP }
		}

		function wire(t, id, grip) {
			// Move: drag the card's title bar
			t.addEventListener('pointerdown', (e) => {
				if (!editing || e.button !== 0) return
				const head = e.target.closest('.fsh-card__head')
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
					p.w = Math.max(2, Math.min(COLS - p.x, Math.round(start.w + dx / P.x)))
					p.h = Math.max(3, Math.round(start.h + dy / P.y))
				}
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
				settle(null)
				apply()
				save()
			}
			t.addEventListener('pointermove', move)
			t.addEventListener('pointerup', up)
			t.addEventListener('pointercancel', up)
		}

		return {
			el,
			hint,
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
		applyBackground()
		matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyBackground)

		const classic = h('button', { class: 'fsh-link', type: 'button' }, T('Classic dashboard'))
		classic.addEventListener('click', () => { localStorage.setItem('fs-home', 'off'); location.reload() })

		const home = h('main', { id: 'fs-home', class: 'fsh' },
			h('header', { class: 'fsh-hero' },
				h('div', {},
					h('h1', {}, greeting()),
					h('p', { class: 'fsh-date' }, now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }))),
				h('div', { class: 'fsh-hero__tools' }, reset, arrange, backgroundPicker(), customize, classic)),
			h('div', { class: 'fsh-createbar-slot' }),
			grid.hint,
			grid.el)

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
