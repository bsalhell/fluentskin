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
	// Classic dashboard chosen: only add the way back (set up at the end of the file,
	// once the translation and DOM helpers below exist)
	const CLASSIC = localStorage.getItem('fs-home') === 'off'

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
		'Drag to move · corner to resize · arrows slide up to a neighbour, then past it · × removes': 'Dra for å flytte · hjørnene endrer størrelse · pilene skyver inntil naboen, og så forbi · × fjerner',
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
		'Brightness': 'Lysstyrke',
		'Blur': 'Uskarphet',
		'Dim': 'Mørkne',
		'See-through cards': 'Gjennomsiktige kort',
		'Reset adjustments': 'Tilbakestill justeringer',
		'Colours': 'Farger',
		'Pictures': 'Bilder',
		'Choose from Files': 'Velg fra Filer',
		'Choose a background picture': 'Velg et bakgrunnsbilde',
		'Next background': 'Neste bakgrunn',
		'Next background (Shift: previous)': 'Neste bakgrunn (Shift eller høyreklikk: forrige)',
		'Widgets': 'Widgeter',
		'Added': 'Lagt til',
		'Close': 'Lukk',
		'To-do': 'Gjøremål',
		'Quote of the day': 'Dagens sitat',
		'A new inspiring quote every 6 hours': 'Et nytt inspirerende sitat hver sjette time',
		'Another quote': 'Et annet sitat',
		'Add a city': 'Legg til by',
		'Next 6 h': 'Neste 6 t',
		'Next 12 h': 'Neste 12 t',
		'Low – high': 'Lav – høy',
		'Wind {n} m/s': 'Vind {n} m/s',
		'{n} mm rain': '{n} mm nedbør',
		'Heavy {w}': 'Kraftig {w}',
		'Light {w}': 'Lett {w}',
		'Thunder': 'Torden',
		'Sleet': 'Sludd',
		'Snow showers': 'Snøbyger',
		'Snow': 'Snø',
		'Showers': 'Regnbyger',
		'Rain': 'Regn',
		'Fog': 'Tåke',
		'Partly cloudy': 'Delvis skyet',
		'Fair': 'Lettskyet',
		'Cloudy': 'Skyet',
		'Clear': 'Klart',
		'Choose a place for the weather': 'Velg sted for været',
		'Change place': 'Bytt sted',
		'Copy': 'Kopier',
		'Open Calendar': 'Åpne Kalender',
		'New event': 'Ny hendelse',
		'All day': 'Hele dagen',
		'More options': 'Flere valg',
		'Nothing planned': 'Ingenting planlagt',
		'Could not load the calendar': 'Kunne ikke laste kalenderen',
		'Event added': 'Hendelsen er lagt til',
		'Could not save the event': 'Kunne ikke lagre hendelsen',
		'(No title)': '(Uten tittel)',
		'Loading…': 'Laster …',
		'Copied': 'Kopiert',
		'Could not load quotes': 'Kunne ikke laste sitater',
		'List': 'Liste',
		'New list…': 'Ny liste …',
		'Name of the new list': 'Navn på den nye listen',
		'Open Tasks': 'Åpne Oppgaver',
		'Offline': 'Frakoblet',
		'Could not save to Tasks': 'Kunne ikke lagre i Oppgaver',
		'The task was changed somewhere else; showing the latest': 'Oppgaven ble endret et annet sted; viser den nyeste',
		'Your to-dos are now in the Tasks app': 'Gjøremålene dine ligger nå i Oppgaver-appen',
		'Synced with the Tasks app: tick off, star, due dates': 'Synket med Oppgaver-appen: kryss av, stjernemerk, frister',
		'To do': 'Å gjøre',
		'Completed': 'Fullført',
		'{done} of {total} done': '{done} av {total} gjort',
		'All done! 🎉': 'Alt er gjort! 🎉',
		'Nothing completed yet': 'Ingenting fullført ennå',
		'No tasks yet': 'Ingen oppgaver ennå',
		'Important': 'Viktig',
		'Due date': 'Frist',
		'Tomorrow': 'I morgen',
		'Yesterday': 'I går',
		'Double-click to edit': 'Dobbeltklikk for å endre',
		'Search widgets': 'Søk etter widgeter',
		'No widgets found': 'Fant ingen widgeter',
		'All': 'Alle',
		'Layout': 'Oppsett',
		'Your layouts': 'Dine oppsett',
		'Clock, weather, date and week on top, files, calendar, email, a note, to-dos, a quote and Talk': 'Klokke, vær, dato og uke øverst, filer, kalender, e-post, huskelapp, gjøremål, sitat og Talk',
		'Name, e.g. Monday': 'Navn, f.eks. Mandag',
		'My layout': 'Mitt oppsett',
		'Layout "{name}" saved': 'Oppsettet «{name}» er lagret',
		'Arrange Home the way you like it, then save it here to switch back any time.': 'Ordne Home slik du vil ha det, og lagre det her. Da kan du bytte tilbake når som helst.',
		'Delete': 'Slett',
		'Workday': 'Arbeidsdag',
		'Files, today at a glance, to-dos, a note, email and a quote': 'Filer, dagen på et blikk, gjøremål, huskelapp, e-post og sitat',
		'Projects': 'Prosjekter',
		'Deck cards and tasks up front, with a focus timer': 'Deck-kort og oppgaver i front, med fokustidtaker',
		'Overview': 'Oversikt',
		'A little of everything: messages, calendar, cards, files and storage': 'Litt av alt: meldinger, kalender, kort, filer og lagring',
		'Ready-made layouts': 'Ferdige oppsett',
		'Tidy up (close gaps)': 'Rydd opp (fjern hull)',
		'Focus': 'Fokus',
		'Your files first, with today and a to-do list beside them': 'Filene dine først, med dagen og en gjøremålsliste ved siden av',
		'Communication': 'Kommunikasjon',
		'Chat and email side by side, with what is coming up': 'Chat og e-post side om side, med det som skjer fremover',
		'Planner': 'Planlegger',
		'The week at a glance: calendar, cards, tasks and notes': 'Uken på et blikk: kalender, kort, oppgaver og notater',
		'Calm': 'Rolig',
		'Only the essentials, with plenty of air': 'Bare det viktigste, med god luft',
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
		'More': 'Mer',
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
		'New task…': 'Ny oppgave …',
		'Add a task…': 'Ny oppgave … (! = viktig, «i morgen» = frist)',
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
			// links come partly from other apps' widget data: never allow script URLs
			else if (k === 'href' && /^\s*(javascript|vbscript|data):/i.test(String(v))) el.setAttribute('href', '#')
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
		quote: 'M6.5 10c-.22 0-.43.03-.64.06.07-.23.14-.47.25-.7.11-.33.28-.62.45-.91.16-.31.43-.52.63-.79.21-.26.5-.43.73-.65.22-.23.52-.34.76-.5.25-.14.46-.3.69-.37l.58-.24.5-2.05-.62.15c-.2.05-.44.1-.71.17-.28.05-.57.19-.9.31-.33.15-.7.25-1.04.48-.35.21-.75.39-1.1.67-.34.29-.75.54-1.06.9-.33.35-.66.71-.92 1.12-.27.4-.46.84-.66 1.25-.2.42-.34.85-.46 1.27-.23.83-.33 1.63-.37 2.32-.03.68-.01 1.25.03 1.66l.05.4.04.17A4.5 4.5 0 1 0 6.5 10Zm11 0c-.22 0-.43.03-.64.06.07-.23.14-.47.25-.7.11-.33.28-.62.45-.91.16-.31.43-.52.63-.79.21-.26.5-.43.73-.65.22-.23.52-.34.76-.5.25-.14.46-.3.69-.37l.58-.24.5-2.05-.62.15c-.2.05-.44.1-.71.17-.28.05-.57.19-.9.31-.33.15-.7.25-1.04.48-.35.21-.75.39-1.1.67-.34.29-.75.54-1.06.9-.33.35-.66.71-.92 1.12-.27.4-.46.84-.66 1.25-.2.42-.34.85-.46 1.27-.23.83-.33 1.63-.37 2.32-.03.68-.01 1.25.03 1.66l.05.4.04.17A4.5 4.5 0 1 0 17.5 10Z',
		shuffle: 'M14 4h6v6l-2.29-2.29-3.79 3.79-1.42-1.42 3.79-3.79L14 4ZM4 18.59 15.59 7l1.41 1.41L5.41 20 4 18.59ZM14 20v-2h2.59l-3.1-3.1 1.41-1.41 3.1 3.1V14h2v6h-6ZM4 5.41 5.41 4l5.17 5.17-1.41 1.41L4 5.41Z',
		copy: 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16H8V7h11v14Z',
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
		buttons.push(...glanceStrip())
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

		async function applyPreset(list) {
			const items = {}
			const helpers = []
			const apps = []
			for (const [id, x, y, w, hh] of list) {
				if (id === 'recent') { /* always there */ } else if (HELPERS[id]) helpers.push(id)
				else if (widgets[id]) apps.push(id)
				else continue
				items[id] = { x, y, w, h: hh }
			}
			PREFS.helpers = helpers
			grid.setItems(items)
			await saveLayout(apps)
			await render()
		}

		const api = { render, customize, toggle, isOn, available, applyPreset, refreshAll: () => cards.forEach((c) => c.refresh && c.refresh()) }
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
			// Someone who has never set up Home gets the Graphite background (and the Standard layout, below)
			if (!raw) return { items: {}, bg: { id: 'graphite' }, helpers: [], data: {}, wide: false, saved: [], fresh: true }
			const fx = saved.fx || (saved.bg && saved.bg.sat !== undefined ? { sat: saved.bg.sat } : {})
			const bgMem = saved.bgMem || (saved.bg && saved.bg.id === 'custom' ? { hue: saved.bg.hue } : {})
			return { items: saved.items || {}, bg: saved.bg || null, fx, bgMem, helpers: saved.helpers || [], data: saved.data || {}, wide: !!saved.wide, saved: saved.saved || [] }
		} catch (e) {
			return { items: {}, bg: { id: 'graphite' }, helpers: [], data: {}, wide: false, saved: [], fresh: true }
		}
	})()
	let prefsTimer = null
	function savePrefs() {
		const value = JSON.stringify({ v: 3, items: PREFS.items, bg: PREFS.bg, fx: PREFS.fx, bgMem: PREFS.bgMem, helpers: PREFS.helpers, data: PREFS.data, wide: PREFS.wide, saved: PREFS.saved })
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

	/* ---------- background: soft mesh gradients or a photo behind the cards ---------- */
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
	// The photos that ship with Nextcloud's Theming app (each has a small preview next to it)
	const PHOTOS = [
		'jo-myoung-hee-fluid.webp', 'kamil-porembinski-clouds.jpg', 'hannes-fritz-sea-spray.jpg', 'eduardo-neves-pedra-azul.jpg',
		'european-space-agency-barents-bloom.jpg', 'anatoly-mikhaltsov-butterfly-wing-scale.jpg', 'bernie-cetonia-aurata-take-off-composition.jpg',
		'hannes-fritz-flippity-floppity.jpg', 'hannes-fritz-roulette.jpg', 'rawpixel-pink-tapioca-bubbles.jpg',
		'zoltan-voros-rhythm-and-blues.jpg', 'lali-masriera-yellow-bricks.jpg', 'dejan-krsmanovic-ribbed-red-metal.jpg',
	]
	const photoUrl = (bg, small) => bg.nc
		? `${root}/apps/theming/img/background/${small ? 'preview/' : ''}${bg.nc}`
		: `${root}/index.php/core/preview.png?file=${encodeURIComponent(bg.file)}&x=${small ? 160 : 2560}&y=${small ? 100 : 1600}&a=1&mode=cover`
	const photoName = (bg) => bg.nc
		? bg.nc.replace(/\.\w+$/, '').split('-').slice(-2).join(' ').replace(/^./, (c) => c.toUpperCase())
		: bg.file.split('/').pop()
	const FX = { sat: 100, light: 0, blur: 0, dim: 20, glass: 0 }
	const fx = () => ({ ...FX, ...(PREFS.fx || {}) })

	const isDark = () => document.body.matches('[data-themes*="dark"]')
		|| (document.body.matches('[data-theme-default]') && matchMedia('(prefers-color-scheme: dark)').matches)

	function meshGradient(hues, muted, strength, shift) {
		const dark = isDark()
		const k = strength === undefined ? 1 : strength / 100
		const sat = Math.round((muted ? 18 : dark ? 55 : 85) * k)
		const light = Math.max(4, Math.min(97, (dark ? 32 : 86) + (shift || 0)))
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
	const customHue = (bg) => (bg.hue !== undefined ? bg.hue : bg.color ? hueOf(bg.color) : 210)
	const triad = (hh) => [hh, (hh + 35) % 360, (hh + 325) % 360]

	// A photo sits on its own layer, pinned over the scrolling content area, so it can be blurred and dimmed
	let photoLayer = null
	function showPhoto(src, f) {
		const content = document.getElementById('content')
		if (!src || !content) { if (photoLayer) photoLayer.hidden = true; return }
		if (!photoLayer) {
			photoLayer = h('div', { class: 'fsh-photo', 'aria-hidden': 'true' }, h('div', { class: 'fsh-photo__img' }))
			const sync = () => {
				const r = content.getBoundingClientRect()
				Object.assign(photoLayer.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` })
			}
			new ResizeObserver(sync).observe(content)
			addEventListener('resize', sync)
			content.prepend(photoLayer)
			sync()
		}
		photoLayer.hidden = false
		const img = photoLayer.firstChild
		const url = `url("${src.replace(/"/g, '%22')}")`
		if (img.style.backgroundImage !== url) img.style.backgroundImage = url
		img.style.filter = f.blur ? `blur(${f.blur}px)` : ''
		img.style.inset = f.blur ? `${-f.blur * 2}px` : '0'
		photoLayer.style.setProperty('--fsh-dim', String(f.dim / 100))
	}

	function applyBackground() {
		const bg = PREFS.bg
		const f = fx()
		let image = '', photo = ''
		if (bg && bg.id === 'custom') image = meshGradient(triad(customHue(bg)), false, f.sat, f.light)
		else if (bg && bg.id === 'image' && (bg.nc || bg.file)) photo = photoUrl(bg)
		else if (bg) {
			const preset = BACKGROUNDS.find((b) => b[0] === bg.id)
			if (preset && preset[2]) image = meshGradient(preset[2], preset[3], f.sat, f.light)
		}
		const body = document.body
		body.style.setProperty('--fsh-page-bg', image || 'none')
		body.style.setProperty('--fsh-glass', String(f.glass))
		body.classList.toggle('fs-home-bg', !!(image || photo))
		body.classList.toggle('fs-home-photo', !!photo)
		body.classList.toggle('fs-home-glass', !!(image || photo) && f.glass > 0)
		showPhoto(photo, f)
	}

	// Everything the quick switch steps through: the colours, your own colour and your own photo if you've used them, then the photos
	function backgroundCycle() {
		const list = BACKGROUNDS.map(([id]) => (id === 'none' ? null : { id }))
		const mem = PREFS.bgMem || {}
		if (mem.hue !== undefined) list.push({ id: 'custom', hue: mem.hue })
		if (mem.file) list.push({ id: 'image', file: mem.file })
		for (const nc of PHOTOS) list.push({ id: 'image', nc })
		return list
	}
	const sameBg = (a, b) => (!a && !b) || (a && b && a.id === b.id && a.nc === b.nc && a.file === b.file)
	let onBackgroundChange = () => {}
	function setBackground(bg) {
		PREFS.bg = bg
		if (bg && bg.id === 'custom') PREFS.bgMem = { ...(PREFS.bgMem || {}), hue: bg.hue }
		if (bg && bg.id === 'image' && bg.file) PREFS.bgMem = { ...(PREFS.bgMem || {}), file: bg.file }
		applyBackground()
		savePrefs()
		onBackgroundChange()
	}
	function stepBackground(dir) {
		const list = backgroundCycle()
		const i = list.findIndex((b) => sameBg(b, PREFS.bg))
		const next = list[(i + dir + list.length) % list.length]
		setBackground(next && next.id === 'custom' ? { ...next } : next)
	}
	function backgroundSwitch() {
		const btn = h('button', { class: 'fsh-iconbtn fsh-bgnext', type: 'button', title: T('Next background (Shift: previous)'), 'aria-label': T('Next background') },
			svg('M8.5 13.5 11 16.5l3.5-4.5 4.5 6H5l3.5-4.5ZM21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2Z', 18))
		btn.addEventListener('click', (e) => stepBackground(e.shiftKey ? -1 : 1))
		btn.addEventListener('contextmenu', (e) => { e.preventDefault(); stepBackground(-1) })
		return btn
	}

	function backgroundPicker() {
		const wrap = h('div', { class: 'fsh-bgpick' })
		const btn = h('button', { class: 'fsh-link', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, T('Background'))
		const pop = h('div', { class: 'fsh-bgpick__pop', hidden: true, role: 'menu' })
		const keyOf = (bg) => (!bg ? 'none' : bg.id === 'image' ? (bg.nc ? `nc:${bg.nc}` : 'file') : bg.id)

		// Colours
		const colours = h('div', { class: 'fsh-bgpick__grid' })
		for (const [id, label, hues, muted] of BACKGROUNDS) {
			const sw = h('button', { class: 'fsh-swatch', type: 'button', role: 'menuitemradio', 'data-key': id, title: T(label) },
				h('span', { class: 'fsh-swatch__dot', style: hues ? `background:#fff;background-image:${meshGradient(hues, muted).replace(/"/g, "'")}` : '' }),
				h('span', { class: 'fsh-swatch__label' }, T(label)))
			sw.addEventListener('click', (e) => { e.stopPropagation(); setBackground(id === 'none' ? null : { id }) })
			colours.appendChild(sw)
		}
		const own = h('button', { class: 'fsh-swatch', type: 'button', 'data-key': 'custom', role: 'menuitemradio', title: T('Own colour') },
			h('span', { class: 'fsh-swatch__dot fsh-swatch__dot--rainbow' }), h('span', { class: 'fsh-swatch__label' }, T('Own colour')))
		own.addEventListener('click', (e) => {
			e.stopPropagation()
			const mem = PREFS.bgMem || {}
			setBackground({ id: 'custom', hue: mem.hue !== undefined ? mem.hue : 210 })
		})
		colours.appendChild(own)

		// Photos: Nextcloud's own, plus one from your files
		const photos = h('div', { class: 'fsh-bgpick__grid fsh-bgpick__grid--photos' })
		for (const nc of PHOTOS) {
			const bg = { id: 'image', nc }
			const sw = h('button', { class: 'fsh-photo-sw', type: 'button', role: 'menuitemradio', 'data-key': `nc:${nc}`, title: photoName(bg), 'aria-label': photoName(bg) },
				h('img', { src: photoUrl(bg, true), alt: '', loading: 'lazy' }))
			sw.addEventListener('click', (e) => { e.stopPropagation(); setBackground(bg) })
			photos.appendChild(sw)
		}
		const fileSw = h('button', { class: 'fsh-photo-sw fsh-photo-sw--file', type: 'button', role: 'menuitemradio', 'data-key': 'file', title: T('Choose from Files') },
			svg('M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z', 18))
		const paintFile = () => {
			const mem = PREFS.bgMem || {}
			fileSw.querySelector('img')?.remove()
			fileSw.classList.toggle('fsh-photo-sw--has', !!mem.file)
			if (mem.file) {
				fileSw.title = `${photoName({ file: mem.file })} · ${T('Choose from Files')}`
				fileSw.prepend(h('img', { src: photoUrl({ file: mem.file }, true), alt: '' }))
			}
		}
		const pickFile = () => {
			if (!(window.OC && OC.dialogs && OC.dialogs.filepicker)) return
			OC.dialogs.filepicker(T('Choose a background picture'), (path) => {
				if (path && typeof path === 'string') setBackground({ id: 'image', file: path })
			}, false, ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic'], true)
		}
		fileSw.addEventListener('click', (e) => {
			e.stopPropagation()
			const mem = PREFS.bgMem || {}
			// First click on a picture you've used before shows it again; click once more to pick another one
			if (mem.file && keyOf(PREFS.bg) !== 'file') setBackground({ id: 'image', file: mem.file })
			else pickFile()
		})
		photos.appendChild(fileSw)

		// Fine-tuning for whatever is chosen
		const slider = (label, key, min, max, cls = '') => {
			const input = h('input', { type: 'range', min: String(min), max: String(max), class: `fsh-range ${cls}`, 'aria-label': T(label) })
			const out = h('output', { class: 'fsh-adjust__val' })
			const row = h('label', { class: 'fsh-adjust__row', 'data-key': key }, h('span', {}, T(label)), input, out)
			const show = () => { out.textContent = key === 'hue' ? '' : key === 'light' && +input.value > 0 ? `+${input.value}` : input.value }
			input.addEventListener('input', () => {
				if (key === 'hue') {
					PREFS.bg = { id: 'custom', hue: +input.value }
					PREFS.bgMem = { ...(PREFS.bgMem || {}), hue: +input.value }
				} else PREFS.fx = { ...fx(), [key]: +input.value }
				show(); applyBackground(); savePrefs(); paintRanges()
			})
			return { row, input, show }
		}
		const S = {
			hue: slider('Colour', 'hue', 0, 359, 'fsh-range--hue'),
			sat: slider('Strength', 'sat', 25, 130, 'fsh-range--sat'),
			light: slider('Brightness', 'light', -30, 10, 'fsh-range--light'),
			blur: slider('Blur', 'blur', 0, 30, 'fsh-range--plain'),
			dim: slider('Dim', 'dim', 0, 70, 'fsh-range--dim'),
			glass: slider('See-through cards', 'glass', 0, 70, 'fsh-range--plain'),
		}
		const paintRanges = () => {
			const bg = PREFS.bg
			const hh = bg && bg.id === 'custom' ? customHue(bg) : 210
			for (const s of [S.sat, S.light]) s.input.style.setProperty('--fsh-hue', hh)
		}
		const adjust = h('div', { class: 'fsh-adjust' }, ...Object.values(S).map((s) => s.row))
		const reset = h('button', { class: 'fsh-adjust__reset', type: 'button' }, T('Reset adjustments'))
		reset.addEventListener('click', (e) => { e.stopPropagation(); PREFS.fx = { ...FX }; applyBackground(); savePrefs(); sync() })
		adjust.appendChild(reset)

		const sync = () => {
			const bg = PREFS.bg
			const key = keyOf(bg)
			pop.querySelectorAll('[data-key]').forEach((el) => { if (el.matches('button')) el.setAttribute('aria-checked', String(el.dataset.key === key)) })
			const kind = !bg ? 'none' : bg.id === 'image' ? 'photo' : bg.id === 'custom' ? 'custom' : 'colour'
			S.hue.row.hidden = kind !== 'custom'
			S.sat.row.hidden = S.light.row.hidden = !(kind === 'custom' || kind === 'colour')
			S.blur.row.hidden = S.dim.row.hidden = kind !== 'photo'
			S.glass.row.hidden = kind === 'none'
			adjust.hidden = kind === 'none'
			const f = fx()
			S.hue.input.value = String(bg && bg.id === 'custom' ? customHue(bg) : 210)
			for (const k of ['sat', 'light', 'blur', 'dim', 'glass']) S[k].input.value = String(f[k])
			Object.values(S).forEach((s) => s.show())
			paintRanges()
			paintFile()
		}
		onBackgroundChange = sync

		pop.append(
			h('div', { class: 'fsh-bgpick__head' }, T('Colours')), colours,
			h('div', { class: 'fsh-bgpick__head' }, T('Pictures')), photos,
			adjust)
		pop.addEventListener('click', (e) => e.stopPropagation())
		btn.addEventListener('click', (e) => {
			e.stopPropagation()
			pop.hidden = !pop.hidden
			btn.setAttribute('aria-expanded', String(!pop.hidden))
			sync()
		})
		document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false') } })
		document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pop.hidden = true })
		wrap.append(btn, pop)
		return wrap
	}

	/* ---------- Nextcloud Tasks (CalDAV VTODO), so to-dos sync everywhere ---------- */
	const TASKS = (() => {
		const C = 'urn:ietf:params:xml:ns:caldav'
		const user = () => (window.OC && OC.getCurrentUser && OC.getCurrentUser().uid) || ''
		const home = () => `${root}/remote.php/dav/calendars/${encodeURIComponent(user())}/`
		const dav = (url, method, body, headers = {}) => fetch(url, {
			method,
			headers: { requesttoken: token(), ...(body ? { 'Content-Type': method === 'PUT' ? 'text/calendar; charset=utf-8' : 'application/xml; charset=utf-8' } : {}), ...headers },
			body,
		})
		const xml = (s) => new DOMParser().parseFromString(s, 'application/xml')
		const tag = (el, ns, name) => el.getElementsByTagNameNS(ns, name)[0]

		async function lists() {
			const r = await dav(home(), 'PROPFIND',
				'<d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:a="http://apple.com/ns/ical/"><d:prop><d:displayname/><d:resourcetype/><c:supported-calendar-component-set/><a:calendar-color/><d:current-user-privilege-set/></d:prop></d:propfind>',
				{ Depth: '1' })
			if (r.status !== 207) throw new Error('dav ' + r.status)
			return [...xml(await r.text()).getElementsByTagNameNS('DAV:', 'response')].map((re) => {
				const href = tag(re, 'DAV:', 'href').textContent
				const comps = [...re.getElementsByTagNameNS(C, 'comp')].map((c) => c.getAttribute('name'))
				const writable = !!re.getElementsByTagNameNS('DAV:', 'write')[0] || !!re.getElementsByTagNameNS('DAV:', 'all')[0]
				return {
					href,
					id: href.split('/').filter(Boolean).pop(),
					name: tag(re, 'DAV:', 'displayname')?.textContent || '',
					color: tag(re, 'http://apple.com/ns/ical/', 'calendar-color')?.textContent?.slice(0, 7) || '',
					isCal: !!tag(re, C, 'calendar'),
					todo: comps.includes('VTODO'),
					writable,
				}
			}).filter((l) => l.isCal && l.todo && !l.id.startsWith('app-generated--'))
		}

		async function createList(name) {
			const id = 'fs-' + Math.random().toString(36).slice(2, 8)
			const r = await dav(home() + id + '/', 'MKCOL',
				`<d:mkcol xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:a="http://apple.com/ns/ical/"><d:set><d:prop><d:resourcetype><d:collection/><c:calendar/></d:resourcetype><d:displayname>${name.replace(/[<&>]/g, (ch) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[ch]))}</d:displayname><a:calendar-color>#0f6cbd</a:calendar-color><c:supported-calendar-component-set><c:comp name="VTODO"/></c:supported-calendar-component-set></d:prop></d:set></d:mkcol>`)
			if (r.status !== 201) throw new Error('mkcol ' + r.status)
			return id
		}

		// --- iCalendar helpers ---
		const unfold = (s) => s.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)
		const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
		const unesc = (s) => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1')
		const utc = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
		const fold = (line) => { const out = []; while (line.length > 74) { out.push(line.slice(0, 74)); line = ' ' + line.slice(74) } out.push(line); return out.join('\r\n') }

		function parse(ics, href, etag) {
			const lines = unfold(ics)
			const p = {}
			let depth = 0
			let inTodo = false
			for (const l of lines) {
				if (l === 'BEGIN:VTODO') { inTodo = true; depth = 0; continue }
				if (!inTodo) continue
				if (l === 'END:VTODO') break
				if (l.startsWith('BEGIN:')) depth++
				else if (l.startsWith('END:')) depth--
				else if (depth === 0) {
					const i = l.indexOf(':')
					const [name, ...params] = l.slice(0, i).split(';')
					p[name.toUpperCase()] = { v: l.slice(i + 1), params }
				}
			}
			if (!p.UID) return null
			const due = p.DUE?.v ? `${p.DUE.v.slice(0, 4)}-${p.DUE.v.slice(4, 6)}-${p.DUE.v.slice(6, 8)}` : undefined
			const prio = p.PRIORITY ? +p.PRIORITY.v : 0
			return {
				id: p.UID.v, href, etag, ics,
				t: unesc(p.SUMMARY?.v || ''),
				d: p.STATUS?.v === 'COMPLETED' || !!p.COMPLETED,
				done: p.COMPLETED ? Date.parse(p.COMPLETED.v.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z?$/, '$1-$2-$3T$4:$5:$6Z')) || 0 : 0,
				s: prio >= 1 && prio <= 4,
				due,
				order: p['X-APPLE-SORT-ORDER'] ? +p['X-APPLE-SORT-ORDER'].v : 0,
				parent: p['RELATED-TO']?.v || '',
				hidden: p.CLASS?.v === 'PRIVATE' && false,
			}
		}

		// Change some top-level VTODO properties, keep everything else (alarms, notes, …)
		function edit(ics, changes) {
			const lines = unfold(ics)
			const start = lines.indexOf('BEGIN:VTODO')
			let end = start + 1
			let depth = 0
			const keep = []
			for (; end < lines.length; end++) {
				const l = lines[end]
				if (l === 'END:VTODO' && depth === 0) break
				if (l.startsWith('BEGIN:')) depth++
				if (l.startsWith('END:')) depth--
				const name = l.slice(0, Math.max(0, Math.min(...[l.indexOf(':'), l.indexOf(';')].filter((n) => n >= 0)))).toUpperCase()
				if (depth === 0 && !l.startsWith('END:') && Object.prototype.hasOwnProperty.call(changes, name)) continue
				keep.push(l)
			}
			const add = Object.entries(changes).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => fold(`${k}${v.startsWith(';') ? '' : ':'}${v}`))
			// new properties go before any nested component
			const firstNested = keep.findIndex((l) => l.startsWith('BEGIN:'))
			const at = firstNested < 0 ? keep.length : firstNested
			keep.splice(at, 0, ...add)
			return [...lines.slice(0, start + 1), ...keep, ...lines.slice(end)].join('\r\n')
		}

		async function load(list) {
			const r = await dav(home() + list + '/', 'REPORT',
				'<c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop><d:getetag/><c:calendar-data/></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VTODO"/></c:comp-filter></c:filter></c:calendar-query>',
				{ Depth: '1' })
			if (r.status !== 207) throw new Error('report ' + r.status)
			return [...xml(await r.text()).getElementsByTagNameNS('DAV:', 'response')].map((re) => parse(
				tag(re, C, 'calendar-data')?.textContent || '',
				tag(re, 'DAV:', 'href').textContent,
				tag(re, 'DAV:', 'getetag')?.textContent || '',
			)).filter(Boolean)
		}

		async function put(it, ics, create) {
			const r = await dav(it.href, 'PUT', ics, create ? { 'If-None-Match': '*' } : (it.etag ? { 'If-Match': it.etag } : {}))
			if (r.status === 412) throw new Error('conflict')
			if (!r.ok) throw new Error('put ' + r.status)
			it.etag = r.headers.get('ETag') || ''
			it.ics = ics
		}

		async function add(list, { t, s, due, order }) {
			const id = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now())
			const now = utc()
			const ics = [
				'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fluentskin//Home//EN', 'BEGIN:VTODO',
				`UID:${id}`, `DTSTAMP:${now}`, `CREATED:${now}`, `LAST-MODIFIED:${now}`,
				fold(`SUMMARY:${esc(t)}`), 'STATUS:NEEDS-ACTION',
				...(s ? ['PRIORITY:1'] : []),
				...(due ? [`DUE;VALUE=DATE:${due.replace(/-/g, '')}`] : []),
				...(order !== undefined ? [`X-APPLE-SORT-ORDER:${order}`] : []),
				'END:VTODO', 'END:VCALENDAR', '',
			].join('\r\n')
			const it = { id, href: `${home()}${list}/${id}.ics`, etag: '', t, d: false, s: !!s, due, order: order || 0, parent: '' }
			await put(it, ics, true)
			return it
		}

		async function update(it, ch) {
			const now = utc()
			const c = { 'LAST-MODIFIED': now, DTSTAMP: now }
			if ('t' in ch) c.SUMMARY = esc(ch.t)
			if ('d' in ch) {
				c.STATUS = ch.d ? 'COMPLETED' : 'NEEDS-ACTION'
				c['PERCENT-COMPLETE'] = ch.d ? '100' : '0'
				c.COMPLETED = ch.d ? now : null
			}
			if ('s' in ch) c.PRIORITY = ch.s ? '1' : null
			if ('due' in ch) c.DUE = ch.due ? `;VALUE=DATE:${ch.due.replace(/-/g, '')}` : null
			if ('order' in ch) c['X-APPLE-SORT-ORDER'] = String(ch.order)
			await put(it, edit(it.ics, c), false)
			Object.assign(it, ch)
		}

		async function remove(it) {
			const r = await dav(it.href, 'DELETE', null, it.etag ? { 'If-Match': it.etag } : {})
			if (!r.ok && r.status !== 404) throw new Error('delete ' + r.status)
		}

		return { lists, createList, load, add, update, remove }
	})()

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
			addCity.hidden = zones.length > 0 || !editor.hidden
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
		const addCity = h('button', { class: 'fsh-clock__add', type: 'button' }, '+ ', T('Add a city'))
		addCity.addEventListener('click', () => { editor.hidden = false; tick(); zoneInput.focus() })
		const card = helperCard('clock', T('Clock'), ICON.clock,
			[h('div', { class: 'fsh-clock' }, face, h('div', {}, time, date)), world, addCity, editor],
			toolBtn(ICON.gear, T('World clocks'), () => { editor.hidden = !editor.hidden; tick() }))
		tick()
		card.timer = setInterval(tick, 1000)
		return card
	}

	// Month calendar with ISO week numbers (Monday first)
	// Links into the Calendar app: a day, or the week a day is in
	const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
	const calUrl = (d, view = 'timeGridDay') => `${root}/index.php/apps/calendar/${view}/${ymd(d)}`

	/* ---------- Calendar events (CalDAV VEVENT): see a day, add to it ---------- */
	const CAL = (() => {
		const C = 'urn:ietf:params:xml:ns:caldav'
		const home = () => `${root}/remote.php/dav/calendars/${encodeURIComponent(OC.getCurrentUser().uid)}/`
		const dav = (url, method, body, headers = {}) => fetch(url, {
			method,
			headers: { requesttoken: token(), ...(body ? { 'Content-Type': method === 'PUT' ? 'text/calendar; charset=utf-8' : 'application/xml; charset=utf-8' } : {}), ...headers },
			body,
		})
		const xml = (t) => new DOMParser().parseFromString(t, 'application/xml')
		const tag = (el, ns, n) => el.getElementsByTagNameNS(ns, n)[0]
		const utc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
		const ymdc = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`
		const esc = (t) => t.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
		const unesc = (t) => t.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1')
		let cache = null
		async function calendars() {
			if (cache) return cache
			const r = await dav(home(), 'PROPFIND',
				'<d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:a="http://apple.com/ns/ical/"><d:prop><d:displayname/><d:resourcetype/><c:supported-calendar-component-set/><a:calendar-color/><d:current-user-privilege-set/></d:prop></d:propfind>',
				{ Depth: '1' })
			if (r.status !== 207) throw new Error('dav ' + r.status)
			cache = [...xml(await r.text()).getElementsByTagNameNS('DAV:', 'response')].map((re) => {
				const href = tag(re, 'DAV:', 'href').textContent
				return {
					href, id: href.split('/').filter(Boolean).pop(),
					name: tag(re, 'DAV:', 'displayname')?.textContent || '',
					color: tag(re, 'http://apple.com/ns/ical/', 'calendar-color')?.textContent?.slice(0, 7) || '#0f6cbd',
					cal: !!tag(re, C, 'calendar'),
					ev: [...re.getElementsByTagNameNS(C, 'comp')].some((c) => c.getAttribute('name') === 'VEVENT'),
					write: !!re.getElementsByTagNameNS('DAV:', 'write')[0] || !!re.getElementsByTagNameNS('DAV:', 'all')[0],
				}
			}).filter((c) => c.cal && c.ev && !c.id.startsWith('app-generated--'))
			return cache
		}
		const parseDt = (v) => {
			const m = v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z?))?$/)
			if (!m) return null
			if (!m[4]) return { allDay: true, d: new Date(+m[1], m[2] - 1, +m[3]) }
			return { allDay: false, d: m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]) }
		}
		// Events on one day, recurring ones expanded, from every calendar
		async function day(d) {
			const from = new Date(d.getFullYear(), d.getMonth(), d.getDate())
			const to = new Date(from); to.setDate(to.getDate() + 1)
			const range = `start="${utc(from)}" end="${utc(to)}"`
			const cals = await calendars()
			const out = []
			await Promise.all(cals.map(async (c) => {
				const r = await dav(c.href, 'REPORT',
					`<c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop><c:calendar-data><c:expand ${range}/></c:calendar-data></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range ${range}/></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>`,
					{ Depth: '1' })
				if (r.status !== 207) return
				for (const cd of xml(await r.text()).getElementsByTagNameNS(C, 'calendar-data')) {
					const lines = cd.textContent.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)
					let ev = null
					for (const l of lines) {
						if (l === 'BEGIN:VEVENT') ev = {}
						else if (l === 'END:VEVENT') {
							if (ev?.start) out.push({ title: ev.title || T('(No title)'), start: ev.start, color: c.color })
							ev = null
						} else if (ev) {
							const i = l.indexOf(':')
							const k = l.slice(0, i).split(';')[0]
							if (k === 'SUMMARY') ev.title = unesc(l.slice(i + 1))
							if (k === 'DTSTART') ev.start = parseDt(l.slice(i + 1))
						}
					}
				}
			}))
			return out.sort((a, b) => (b.start.allDay - a.start.allDay) || (a.start.d - b.start.d))
		}
		async function add(cal, { title, date, allDay, from, to }) {
			const uid = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now()
			const now = utc(new Date())
			let dt
			if (allDay) {
				const next = new Date(date); next.setDate(next.getDate() + 1)
				dt = [`DTSTART;VALUE=DATE:${ymdc(date)}`, `DTEND;VALUE=DATE:${ymdc(next)}`]
			} else {
				const at = (hm) => { const [hh, mm] = hm.split(':').map(Number); return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hh, mm) }
				let a = at(from)
				let b = at(to)
				if (b <= a) b = new Date(a.getTime() + 3600000)
				dt = [`DTSTART:${utc(a)}`, `DTEND:${utc(b)}`]
			}
			const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fluentskin//Home//EN', 'BEGIN:VEVENT',
				`UID:${uid}`, `DTSTAMP:${now}`, `CREATED:${now}`, `LAST-MODIFIED:${now}`,
				`SUMMARY:${esc(title)}`, ...dt, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
			const r = await dav(`${cal.href}${uid}.ics`, 'PUT', ics, { 'If-None-Match': '*' })
			if (!r.ok) throw new Error('put ' + r.status)
		}
		return { calendars, day, add }
	})()

	// Small popover on a calendar day: what is on, and add an event
	function dayPopover(anchor, d, onAdded) {
		document.querySelector('.fsh-daypop')?.remove()
		const list = h('ul', { class: 'fsh-daypop__list' }, h('li', { class: 'fsh-daypop__empty' }, T('Loading…')))
		const title = h('input', { type: 'text', class: 'fsh-helper__input', placeholder: T('New event'), maxlength: '200' })
		const allDay = h('input', { type: 'checkbox', id: 'fsh-daypop-ad' })
		const n = new Date()
		const startH = d.toDateString() === n.toDateString() ? Math.min(23, n.getHours() + 1) : 9
		const from = h('input', { type: 'time', class: 'fsh-helper__input', value: `${pad2(startH)}:00`, step: '900' })
		const to = h('input', { type: 'time', class: 'fsh-helper__input', value: `${pad2(Math.min(23, startH + 1))}:00`, step: '900' })
		from.addEventListener('change', () => { const [hh, mm] = from.value.split(':').map(Number); to.value = `${pad2(Math.min(23, hh + 1))}:${pad2(mm)}` })
		const times = h('div', { class: 'fsh-daypop__times' }, from, h('span', {}, '–'), to)
		allDay.addEventListener('change', () => { times.hidden = allDay.checked })
		const calSel = h('select', { class: 'fsh-daypop__cal', 'aria-label': T('Calendar') })
		const save = h('button', { class: 'fsh-helper__btn fsh-helper__btn--primary', type: 'button' }, T('Save'))
		const more = h('a', { class: 'fsh-daypop__more', href: calUrl(d) }, T('More options'))
		const pop = h('div', { class: 'fsh-daypop', role: 'dialog', 'aria-label': d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }) },
			h('div', { class: 'fsh-daypop__head' },
				h('strong', {}, d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' })),
				h('a', { class: 'fsh-daypop__open', href: calUrl(d), title: T('Open Calendar') }, svg(ICON.open, 14))),
			list,
			h('div', { class: 'fsh-daypop__form' }, title,
				h('label', { class: 'fsh-daypop__ad', for: 'fsh-daypop-ad' }, allDay, T('All day')),
				times, calSel,
				h('div', { class: 'fsh-daypop__actions' }, more, save)))
		;(document.getElementById('fs-home') || document.body).appendChild(pop)
		// place it next to the day, inside the window
		const r = anchor.getBoundingClientRect()
		const pw = pop.offsetWidth
		const ph = pop.offsetHeight
		let left = r.right + 8
		if (left + pw > innerWidth - 8) left = r.left - pw - 8
		if (left < 8) left = Math.max(8, Math.min(innerWidth - pw - 8, r.left))
		const top = Math.max(8, Math.min(innerHeight - ph - 8, r.top - 20))
		pop.style.left = left + 'px'
		pop.style.top = top + 'px'
		title.focus()

		const close = () => { pop.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', key, true) }
		const outside = (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) close() }
		const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && e.target === title) doSave() }
		document.addEventListener('pointerdown', outside, true)
		document.addEventListener('keydown', key, true)

		const fmt = (dt) => dt.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
		async function loadDay() {
			try {
				const evs = await CAL.day(d)
				list.replaceChildren(...(evs.length ? evs.map((e) => h('li', { class: 'fsh-daypop__ev' },
					h('span', { class: 'fsh-daypop__dot', style: `background:${e.color}` }),
					h('span', { class: 'fsh-daypop__time' }, e.start.allDay ? T('All day') : fmt(e.start.d)),
					h('span', { class: 'fsh-daypop__t' }, e.title))) : [h('li', { class: 'fsh-daypop__empty' }, T('Nothing planned'))]))
			} catch (e) { list.replaceChildren(h('li', { class: 'fsh-daypop__empty' }, T('Could not load the calendar'))) }
		}
		CAL.calendars().then((cals) => {
			const w = cals.filter((c) => c.write)
			const pref = hdata('eventCal', '')
			calSel.replaceChildren(...w.map((c) => { const o = h('option', { value: c.id }, c.name || c.id); o.selected = c.id === pref; return o }))
			calSel.hidden = w.length < 2
			if (!w.length) { save.disabled = true }
		}).catch(() => { save.disabled = true })
		let busy = false
		async function doSave() {
			if (busy || !title.value.trim()) { title.focus(); return }
			busy = true
			save.disabled = true
			try {
				const cal = (await CAL.calendars()).find((c) => c.id === calSel.value) || (await CAL.calendars()).find((c) => c.write)
				await CAL.add(cal, { title: title.value.trim(), date: d, allDay: allDay.checked, from: from.value, to: to.value })
				PREFS.data.eventCal = cal.id
				savePrefs()
				title.value = ''
				toast(T('Event added'))
				await loadDay()
				onAdded && onAdded(d)
			} catch (e) { toast(T('Could not save the event')) }
			busy = false
			save.disabled = false
		}
		save.addEventListener('click', doSave)
		loadDay()
	}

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
				const tr = h('tr', {}, h('td', { class: 'fsh-month__wk' },
					h('a', { href: calUrl(d, 'timeGridWeek'), title: `${T('Week')} ${isoWeek(d)}` }, String(isoWeek(d)))))
				for (let c = 0; c < 7; c++) {
					const cls = ['fsh-month__d']
					if (d.getMonth() !== view.getMonth()) cls.push('fsh-month__d--out')
					if (d.toDateString() === today.toDateString()) cls.push('fsh-month__d--today')
					if (c >= 5) cls.push('fsh-month__d--we')
					const day = new Date(d)
					const a = h('a', {
						href: calUrl(day),
						title: day.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }),
						'aria-haspopup': 'dialog',
					}, String(d.getDate()))
					// plain click: small popover to see/add events; cmd/ctrl-click still opens Calendar
					a.addEventListener('click', (e) => {
						if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
						e.preventDefault()
						dayPopover(a, day)
					})
					tr.appendChild(h('td', { class: cls.join(' ') }, a))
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
	// Coloured weather icon (SVG) + a short description, for met.no symbol codes
	const wxKind = (code = '') => (/thunder/.test(code) ? 'bolt' : /snow|sleet/.test(code) ? 'snow' : /rain|shower/.test(code) ? 'rain'
		: /fog/.test(code) ? 'fog' : /partlycloudy|fair/.test(code) ? (/night/.test(code) ? 'moon' : 'part') : /cloudy/.test(code) ? 'cloud' : /night/.test(code) ? 'moon' : 'sun')
	const wxSvg = (code, size) => {
		const k = wxKind(code)
		if (k !== 'part') { const el = svg(WX_ICON[k], size); el.classList.add('fsh-wxi', 'fsh-wxi--' + k); return el }
		// sun peeking out behind a cloud
		const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		el.setAttribute('viewBox', '0 0 24 24'); el.setAttribute('width', size); el.setAttribute('height', size); el.setAttribute('aria-hidden', 'true')
		el.classList.add('fsh-wxi', 'fsh-wxi--part')
		el.innerHTML = `<g transform="translate(-3 -4) scale(.78)" class="fsh-wxi__sun"><path d="${WX_ICON.sun}"/></g><g transform="translate(3 5) scale(.8)" class="fsh-wxi__cloud"><path d="${WX_ICON.cloud}"/></g>`
		return el
	}
	const wxText = (code = '') => {
		const c = code.replace(/_(day|night|polartwilight)$/, '')
		const heavy = /^heavy/.test(c), light = /^light/.test(c)
		const base = /thunder/.test(c) ? 'Thunder' : /sleet/.test(c) ? 'Sleet' : /snow/.test(c) ? (/showers/.test(c) ? 'Snow showers' : 'Snow')
			: /rain/.test(c) ? (/showers/.test(c) ? 'Showers' : 'Rain') : /fog/.test(c) ? 'Fog' : /partlycloudy/.test(c) ? 'Partly cloudy'
				: /fair/.test(c) ? 'Fair' : /cloudy/.test(c) ? 'Cloudy' : /clearsky/.test(c) ? 'Clear' : ''
		if (!base) return ''
		return heavy ? T('Heavy {w}', { w: T(base).toLowerCase() }) : light ? T('Light {w}', { w: T(base).toLowerCase() }) : T(base)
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
			input.focus()
		}
		const codeOf = (f) => (f.data.next_1_hours || f.data.next_6_hours || f.data.next_12_hours || {}).summary?.symbol_code
		async function load() {
			try {
				const loc = await ocs(`${WS}/location`)
				if (!loc.lat) return askPlace()
				const fc = await ocs(`${WS}/forecast`)
				const now = fc[0]
				const d = now.data.instant.details
				const code = codeOf(now)
				const place = (loc.address || '').split(',')[0]
				const rain = now.data.next_1_hours?.details?.precipitation_amount
				const hours = fc.slice(1, 7).map((f) => h('li', {},
					h('span', { class: 'fsh-wx__h' }, new Date(f.time).toLocaleTimeString(lang, { hour: '2-digit' })),
					wxSvg(codeOf(f), 20),
					h('span', { class: 'fsh-wx__t' }, Math.round(f.data.instant.details.air_temperature) + '°')))
				// outlook: what the next 6 and 12 hours look like, and the low/high ahead
				const temps = fc.map((f) => f.data.instant.details.air_temperature)
				const lo = Math.round(Math.min(...temps)), hi = Math.round(Math.max(...temps))
				const n6 = now.data.next_6_hours, n12 = now.data.next_12_hours
				const mm = (v) => String(Math.round(v * 10) / 10).replace('.', ',') + ' mm'
				const outlook = [
					n6 && h('li', {}, wxSvg(n6.summary?.symbol_code, 18), h('span', { class: 'fsh-wx__dn' }, T('Next 6 h')),
						h('span', {}, wxText(n6.summary?.symbol_code)), h('span', { class: 'fsh-wx__hi' }, n6.details?.precipitation_amount != null ? mm(n6.details.precipitation_amount) : '')),
					n12 && h('li', {}, wxSvg(n12.summary?.symbol_code, 18), h('span', { class: 'fsh-wx__dn' }, T('Next 12 h')),
						h('span', {}, wxText(n12.summary?.symbol_code)), h('span', {})),
					h('li', {}, h('span', { class: 'fsh-wx__thermo' }, `${lo}°`), h('span', { class: 'fsh-wx__dn' }, T('Low – high')),
						h('span', { class: 'fsh-wx__range' }, h('span', { style: 'left:0;right:0' })), h('span', { class: 'fsh-wx__hi' }, `${hi}°`)),
				].filter(Boolean)
				const change = h('button', { class: 'fsh-wx__place', type: 'button', title: T('Change place') }, place)
				change.addEventListener('click', () => askPlace(T('Change place')))
				const facts = [wxText(code),
					d.wind_speed != null ? T('Wind {n} m/s', { n: Math.round(d.wind_speed) }) : '',
					rain != null ? T('{n} mm rain', { n: String(Math.round(rain * 10) / 10).replace('.', ',') }) : ''].filter(Boolean)
				body.replaceChildren(
					h('div', { class: 'fsh-wx__now' },
						h('div', { class: 'fsh-wx__left' }, change, h('div', { class: 'fsh-wx__temp' }, Math.round(d.air_temperature) + '°'),
							h('div', { class: 'fsh-wx__facts' }, facts.join(' · '))),
						h('div', { class: 'fsh-wx__big' }, wxSvg(code, 56))),
					h('ul', { class: 'fsh-wx__hours' }, hours),
					h('ul', { class: 'fsh-wx__days' }, outlook))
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

	// To-do list: add, tick off, star, due dates, edit, reorder, filter.
	// Synced with the Tasks app (CalDAV) when available, otherwise kept on Home.
	function todoWidget() {
		const local = hdata('todo', [])
		local.forEach((it) => { if (!it.id) it.id = Math.random().toString(36).slice(2, 9) })
		let items = []
		let mode = 'loading' // 'tasks' | 'local' | 'loading'
		let lists = []
		let list = hdata('todoList', '')
		let view = 'open'
		let busy = false
		const status = h('span', { class: 'fsh-todo__sync' })
		const listSel = h('select', { class: 'fsh-todo__list', 'aria-label': T('List') })
		const list$ = h('ul', { class: 'fsh-todo' })
		const progress = h('div', { class: 'fsh-todo__progress' }, h('span', { class: 'fsh-todo__bar' }))
		const count = h('span', { class: 'fsh-todo__count' })
		const input = h('input', { type: 'text', class: 'fsh-helper__input fsh-todo__new', placeholder: T('New task…'), title: T('Add a task…'), maxlength: '160' })
		const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` }
		const dueLabel = (d) => {
			const diff = Math.round((new Date(d + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5)
			if (diff === 0) return T('Today')
			if (diff === 1) return T('Tomorrow')
			if (diff === -1) return T('Yesterday')
			return new Date(d + 'T00:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'short' })
		}
		const saveLocal = () => { PREFS.data.todo = local; savePrefs() }

		// ---- one set of operations, two places to keep them ----
		async function run(fn) {
			busy = true
			card.classList.add('fsh-todo--busy')
			try { await fn() } catch (e) {
				toast(e.message === 'conflict' ? T('The task was changed somewhere else; showing the latest') : T('Could not save to Tasks'))
			}
			busy = false
			card.classList.remove('fsh-todo--busy')
			await refresh()
		}
		const ops = {
			add: (data) => mode === 'tasks'
				? run(() => TASKS.add(list, { ...data, order: Math.min(0, ...items.map((i) => i.order || 0)) - 1 }))
				: (local.unshift({ id: Math.random().toString(36).slice(2, 9), d: false, ...data }), saveLocal(), refresh()),
			change: (it, ch) => {
				if (mode === 'tasks') return run(() => TASKS.update(it, ch))
				if ('d' in ch) ch.done = ch.d ? Date.now() : undefined
				Object.assign(local.find((x) => x.id === it.id), ch)
				saveLocal()
				return refresh()
			},
			remove: (it) => mode === 'tasks'
				? run(() => TASKS.remove(it))
				: (local.splice(local.findIndex((x) => x.id === it.id), 1), saveLocal(), refresh()),
			clearDone: () => mode === 'tasks'
				? run(() => Promise.all(items.filter((i) => i.d).map((i) => TASKS.remove(i))))
				: (local.splice(0, local.length, ...local.filter((i) => !i.d)), saveLocal(), refresh()),
			// put `it` just before `target` in the open list
			move: (it, target) => {
				const open = sorted().open
				const rest = open.filter((x) => x.id !== it.id)
				const at = rest.findIndex((x) => x.id === target.id)
				rest.splice(at, 0, it)
				if (mode === 'tasks') {
					return run(() => Promise.all(rest.map((x, i) => (x.order === i ? null : TASKS.update(x, { order: i }))).filter(Boolean)))
				}
				rest.forEach((x, i) => { local.find((y) => y.id === x.id).order = i })
				saveLocal()
				return refresh()
			},
		}

		async function refresh() {
			if (mode === 'tasks') {
				try {
					items = await TASKS.load(list)
					status.textContent = ''
				} catch (e) {
					status.textContent = T('Offline')
				}
			} else if (mode === 'local') items = local.map((x) => ({ ...x }))
			draw()
		}

		function sorted() {
			const top = items.filter((i) => !i.parent || !items.some((p) => p.id === i.parent))
			const open = top.filter((i) => !i.d)
				.sort((a, b) => (b.s ? 1 : 0) - (a.s ? 1 : 0) || (a.due || '9999').localeCompare(b.due || '9999') || (a.order || 0) - (b.order || 0))
			const closed = top.filter((i) => i.d).sort((a, b) => (b.done || 0) - (a.done || 0)).slice(0, 50)
			return { open, closed }
		}
		const childrenOf = (it) => items.filter((i) => i.parent === it.id)

		let dragId = null
		function row(it, sub) {
			const box = h('button', { class: 'fsh-todo__check', type: 'button', role: 'checkbox', 'aria-checked': String(!!it.d), 'aria-label': it.t },
				svg('M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z', 14))
			box.addEventListener('click', () => {
				li.classList.add('fsh-todo--pop', it.d ? 'fsh-todo--undone' : 'fsh-todo--done')
				setTimeout(() => ops.change(it, { d: !it.d }), !it.d && view === 'open' ? 300 : 0)
			})
			const text = h('span', { class: 'fsh-todo__text', title: T('Double-click to edit') }, it.t)
			text.addEventListener('dblclick', () => {
				const ed = h('input', { type: 'text', class: 'fsh-todo__edit', value: it.t, maxlength: '160' })
				let doneEd = false
				const finish = (keep) => {
					if (doneEd) return
					doneEd = true
					if (keep && ed.value.trim() && ed.value.trim() !== it.t) ops.change(it, { t: ed.value.trim() })
					else draw()
				}
				ed.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(true); if (e.key === 'Escape') finish(false) })
				ed.addEventListener('blur', () => finish(true))
				text.replaceWith(ed)
				ed.focus()
				ed.select()
			})
			const meta = h('span', { class: 'fsh-todo__meta' })
			if (it.due) {
				const late = !it.d && it.due < today()
				meta.appendChild(h('span', { class: 'fsh-todo__due' + (late ? ' fsh-todo__due--late' : it.due === today() ? ' fsh-todo__due--today' : '') }, dueLabel(it.due)))
			}
			const kids = childrenOf(it)
			if (kids.length && !sub) meta.appendChild(h('span', { class: 'fsh-todo__subs' }, `${kids.filter((k) => k.d).length}/${kids.length}`))
			const star = h('button', { class: 'fsh-todo__star' + (it.s ? ' fsh-todo__star--on' : ''), type: 'button', title: T('Important'), 'aria-pressed': String(!!it.s) }, it.s ? '★' : '☆')
			star.addEventListener('click', () => ops.change(it, { s: !it.s }))
			const date = h('input', { type: 'date', class: 'fsh-todo__date', value: it.due || '', title: T('Due date'), 'aria-label': T('Due date') })
			date.addEventListener('change', () => ops.change(it, { due: date.value || undefined }))
			const cal = h('label', { class: 'fsh-todo__cal', title: T('Due date') }, svg(ICON.calendar, 14), date)
			const rm = h('button', { class: 'fsh-x', type: 'button', title: T('Remove'), 'aria-label': T('Remove') }, '×')
			rm.addEventListener('click', () => ops.remove(it))
			const li = h('li', { class: 'fsh-todo__item' + (it.d ? ' fsh-todo--done' : '') + (it.s ? ' fsh-todo--star' : '') + (sub ? ' fsh-todo__item--sub' : ''), draggable: it.d || sub ? 'false' : 'true' },
				box, h('span', { class: 'fsh-todo__main' }, text, meta), h('span', { class: 'fsh-todo__tools' }, cal, star, rm))
			li.addEventListener('dragstart', (e) => { dragId = it.id; li.classList.add('fsh-todo--dragging'); e.dataTransfer.effectAllowed = 'move' })
			li.addEventListener('dragend', () => { dragId = null; li.classList.remove('fsh-todo--dragging') })
			li.addEventListener('dragover', (e) => { if (dragId && dragId !== it.id && !it.d) { e.preventDefault(); li.classList.add('fsh-todo--over') } })
			li.addEventListener('dragleave', () => li.classList.remove('fsh-todo--over'))
			li.addEventListener('drop', (e) => {
				e.preventDefault()
				const moved = items.find((x) => x.id === dragId)
				if (moved) ops.move(moved, it)
			})
			return li
		}

		function draw() {
			const { open, closed } = sorted()
			const total = open.length + items.filter((i) => i.d && !i.parent).length
			const doneN = items.filter((i) => i.d && !i.parent).length
			count.textContent = total ? T('{done} of {total} done', { done: doneN, total }) : ''
			progress.firstChild.style.width = total ? (doneN / total) * 100 + '%' : '0'
			progress.hidden = !total
			const shown = view === 'open' ? open : view === 'done' ? closed : [...open, ...closed]
			const rows = []
			for (const it of shown) {
				rows.push(row(it, false))
				if (view !== 'done') for (const k of childrenOf(it).filter((k) => view === 'all' || !k.d)) rows.push(row(k, true))
			}
			list$.replaceChildren(...rows)
			if (mode === 'loading') list$.appendChild(skeleton(3))
			else if (!shown.length) {
				list$.appendChild(h('li', { class: 'fsh-todo__empty' },
					total && view === 'open' ? T('All done! 🎉') : view === 'done' ? T('Nothing completed yet') : T('No tasks yet')))
			}
			tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.v === view)))
			// list picker
			listSel.hidden = mode !== 'tasks'
			listSel.replaceChildren(...lists.map((l) => { const o = h('option', { value: l.id }, l.name || l.id); o.selected = l.id === list; return o }),
				h('option', { value: '__new' }, T('New list…')))
			openApp.hidden = mode !== 'tasks'
		}

		input.addEventListener('keydown', (e) => {
			if (e.key !== 'Enter' || !input.value.trim() || busy) return
			// "!" first = important; "i dag"/"today" or "i morgen"/"tomorrow" last = due date
			let t = input.value.trim()
			let s = false
			let due
			if (t.startsWith('!')) { s = true; t = t.slice(1).trim() }
			const m = t.match(/\s+(i dag|today|i morgen|tomorrow)$/i)
			if (m) {
				const d = new Date()
				if (/morgen|tomorrow/i.test(m[1])) d.setDate(d.getDate() + 1)
				due = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
				t = t.slice(0, m.index)
			}
			input.value = ''
			if (view === 'done') view = 'open'
			ops.add({ t, s, due })
		})
		listSel.addEventListener('change', async () => {
			if (listSel.value === '__new') {
				const name = window.prompt(T('Name of the new list'), T('To-do'))
				if (!name) { draw(); return }
				try { list = await TASKS.createList(name.trim()); lists = await TASKS.lists() } catch (e) { toast(T('Could not save to Tasks')) }
			} else list = listSel.value
			PREFS.data.todoList = list
			savePrefs()
			mode = 'loading'
			draw()
			mode = 'tasks'
			refresh()
		})
		const tabs = [['open', 'To do'], ['done', 'Completed'], ['all', 'All']].map(([v, label]) => {
			const b = h('button', { class: 'fsh-chip', type: 'button', role: 'tab', 'data-v': v }, T(label))
			b.addEventListener('click', () => { view = v; draw() })
			return b
		})
		const clear = toolBtn(ICON.broom, T('Clear completed'), () => ops.clearDone())
		const openApp = h('a', { class: 'fsh-iconbtn fsh-iconbtn--btn', href: `${root}/index.php/apps/tasks/`, title: T('Open Tasks'), 'aria-label': T('Open Tasks'), hidden: true }, svg(ICON.open || ICON.check, 16))
		const card = helperCard('todo', T('To-do'), ICON.check,
			[input,
				h('div', { class: 'fsh-todo__bar-row' }, h('div', { class: 'fsh-todo__tabs', role: 'tablist' }, tabs), count), progress, list$],
			[openApp, clear])
		// list picker and sync status live in the header, next to the title
		card.querySelector('.fsh-card__head h2').after(h('div', { class: 'fsh-todo__top' }, listSel, status))

		// Start: find the Tasks lists; move any to-dos kept on Home over to the chosen list
		;(async () => {
			draw()
			try {
				lists = await TASKS.lists()
				if (!lists.length) throw new Error('no lists')
				if (!lists.some((l) => l.id === list)) {
					const pick = lists.find((l) => /^(tasks|oppgaver|gjøremål|to-?do)$/i.test(l.name)) || lists.find((l) => l.id === 'personal') || lists[0]
					list = pick.id
					PREFS.data.todoList = list
					savePrefs()
				}
				mode = 'tasks'
				if (local.length) {
					const moving = local.splice(0, local.length)
					saveLocal()
					for (const it of moving.reverse()) {
						try {
							const made = await TASKS.add(list, { t: it.t, s: it.s, due: it.due })
							if (it.d) await TASKS.update(made, { d: true })
						} catch (e) { local.push(it) }
					}
					if (local.length) saveLocal()
					else toast(T('Your to-dos are now in the Tasks app'))
				}
			} catch (e) {
				mode = 'local'
			}
			refresh()
		})()
		card.timer = setInterval(() => { if (document.visibilityState === 'visible' && mode === 'tasks' && !busy && !card.querySelector('.fsh-todo__edit')) refresh() }, 60000)
		return card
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
				body.classList.toggle('fsh-store--free', !limited)
				body.replaceChildren(
					limited
						? h('div', { class: 'fsh-store__wrap' }, ring, h('div', { class: 'fsh-store__pct' }, Math.round(pct) + '%'))
						: h('div', { class: 'fsh-store__icon' }, svg(ICON.disk, 26)),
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
			sub.textContent = n.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'short' }).replace(/^./, (ch) => ch.toUpperCase())
		}
		const card = bareCard('digital', h('div', { class: 'fsh-bare__stack' }, time, sub))
		// Size the time to the card: as large as fits both ways, seconds only when
		// there is room, and the date scaled with it
		let lastKey = ''
		const fit = () => {
			const cw = card.clientWidth, ch = card.clientHeight
			if (!cw || !ch) return
			const withSec = cw >= 150 && ch >= 70
			const key = `${cw}x${ch}:${withSec}:${time.firstChild?.textContent?.length || 0}`
			if (key === lastKey) return
			lastKey = key
			sec.hidden = !withSec
			time.style.fontSize = '100px'
			const w = time.scrollWidth || 1
			const size = Math.max(14, Math.min(200, (cw * 0.84 * 100) / w, (ch * 0.78) / 1.3))
			time.style.fontSize = size.toFixed(1) + 'px'
			sub.style.fontSize = Math.max(10, Math.min(26, size * 0.24)).toFixed(1) + 'px'
			sub.hidden = ch < 54
		}
		tick()
		new ResizeObserver(() => requestAnimationFrame(fit)).observe(card)
		card.timer = setInterval(() => { tick(); fit() }, 1000)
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

	// Quote of the day: one of ~2000 quotes, the same for everyone on a given day
	let quotesP = null
	const loadQuotes = () => quotesP || (quotesP = fetch(
		(window.OC && OC.linkTo ? OC.linkTo('fluentskin', 'js/quotes.js') : `${root}/custom_apps/fluentskin/js/quotes.js`) + '?v=' + (document.querySelector('script[src*="fluentskin/js/home"]')?.src.split('v=')[1] || ''),
	).then((r) => r.json()).catch(() => { quotesP = null; return [] }))
	function quoteWidget() {
		const text = h('blockquote', { class: 'fsh-quote__text' })
		const who = h('div', { class: 'fsh-quote__who' })
		// A new quote every 6 hours (00, 06, 12, 18 local time)
		const dayNo = () => { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5) * 4 + Math.floor(n.getHours() / 6) }
		let list = []
		let idx = -1
		let shownDay = -1
		const fit = () => {
			const len = text.textContent.length
			card.style.setProperty('--fsh-quote-size', len > 140 ? '0.9' : len > 90 ? '1' : len > 50 ? '1.08' : '1.15')
			shrink()
		}
		// Make the text smaller until quote and author fit the card
		let fitting = false
		const shrink = () => {
			if (fitting || !card.isConnected) return
			fitting = true
			const body = card.querySelector('.fsh-quote__body')
			let f = 1
			card.style.setProperty('--fsh-quote-fit', '1')
			while (f > 0.35 && parseFloat(getComputedStyle(text).fontSize) > 10 && (body.scrollHeight > body.clientHeight + 1 || text.scrollHeight > text.clientHeight + 1)) {
				f -= 0.05
				card.style.setProperty('--fsh-quote-fit', f.toFixed(2))
			}
			fitting = false
		}
		function show(i, animate) {
			if (!list.length) { text.textContent = T('Could not load quotes'); who.textContent = ''; return }
			idx = ((i % list.length) + list.length) % list.length
			const [q, a] = list[idx]
			const put = () => { text.textContent = q; who.textContent = a || ''; fit() }
			if (!animate) { put(); return }
			card.classList.add('fsh-quote--out')
			setTimeout(() => { put(); card.classList.remove('fsh-quote--out') }, 180)
		}
		// A random quote each time the page opens, and a new one every 6 hours
		const today = () => { shownDay = dayNo(); return Math.floor(Math.random() * Math.max(1, list.length)) }
		const next = toolBtn(ICON.shuffle, T('Another quote'), () => show(Math.floor(Math.random() * list.length), true))
		const copy = toolBtn(ICON.copy, T('Copy'), async () => {
			try { await navigator.clipboard.writeText(`«${list[idx][0]}» — ${list[idx][1]}`); toast(T('Copied')) } catch (e) { /* ignore */ }
		})
		// the quote centred, a large quote mark as a watermark, tools on hover
		const card = h('section', { class: 'fsh-card fsh-quote', 'aria-label': T('Quote of the day') },
			h('div', { class: 'fsh-quote__mark', 'aria-hidden': 'true' }, svg(ICON.quote, 28)),
			h('div', { class: 'fsh-quote__top' }, next, copy),
			h('figure', { class: 'fsh-quote__body' }, text, h('figcaption', { class: 'fsh-quote__by' }, who)))
		new ResizeObserver(() => requestAnimationFrame(shrink)).observe(card)
		text.textContent = '…'
		loadQuotes().then((q) => { list = q; show(today()) })
		// switch when the next 6-hour slot starts
		card.timer = setInterval(() => { if (list.length && dayNo() !== shownDay) show(today(), true) }, 60000)
		return card
	}

	// Plain one-colour weather icons for met.no symbol codes
	const WX_ICON = {
		sun: 'M6.76 4.84 4.96 3.05 3.55 4.46l1.79 1.79 1.42-1.41ZM4 10.5H1v2h3v-2Zm9-9.95h-2V3.5h2V.55Zm7.45 3.91-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79Zm-3.21 13.7 1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4ZM20 10.5v2h3v-2h-3Zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6Zm-1 16.95h2V19.5h-2v2.95Zm-7.45-3.91 1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8Z',
		moon: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1Z',
		cloud: 'M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A6 6 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96Z',
		rain: 'M18 6.6A6 6 0 0 0 6.6 5.2 4.6 4.6 0 0 0 7 14.4h10.6a3.9 3.9 0 0 0 .4-7.8ZM7.6 16l-1.5 5h2l1.5-5h-2Zm4.5 0-1.5 5h2l1.5-5h-2Zm4.5 0-1.5 5h2l1.5-5h-2Z',
		snow: 'M22 11h-4.17l3.24-3.24-1.41-1.42L15 11h-2V9l4.66-4.66-1.42-1.41L13 6.17V2h-2v4.17L7.76 2.93 6.34 4.34 11 9v2H9L4.34 6.34 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.42L9 13h2v2l-4.66 4.66 1.42 1.41L11 17.83V22h2v-4.17l3.24 3.24 1.42-1.41L13 15v-2h2l4.66 4.66 1.41-1.42L17.83 13H22v-2Z',
		bolt: 'M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66l.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21Z',
		fog: 'M3 15h18v-2H3v2Zm0 4h18v-2H3v2Zm0-8h18V9H3v2Zm0-6v2h18V5H3Z',
	}
	const wxPath = (code = '') => WX_ICON[
		/thunder/.test(code) ? 'bolt' : /snow|sleet/.test(code) ? 'snow' : /rain|shower/.test(code) ? 'rain'
			: /fog/.test(code) ? 'fog' : /cloudy/.test(code) ? 'cloud' : /night/.test(code) ? 'moon' : 'sun']

	// Right end of the create bar: time, date, week and temperature at a glance
	function glanceStrip() {
		// five characters spread evenly, so the time spans exactly the width of the lines under it
		const chars = Array.from({ length: 5 }, () => h('span', { 'aria-hidden': 'true' }))
		const time = h('span', { class: 'fsh-glance__time', role: 'img' }, chars)
		const date = h('a', { class: 'fsh-glance__date', href: `${root}/index.php/apps/calendar/timeGridDay/now`, title: T('Open Calendar') })
		const week = h('span', { class: 'fsh-glance__week' })
		// second card: weather big on top, week number and place under it
		const wxIcon$ = h('span', { class: 'fsh-glance__wxicon' })
		const temp = h('span', { class: 'fsh-glance__temp' }, '–°')
		const wx = h('button', { class: 'fsh-glance__wx', type: 'button' }, T('Choose a place'))
		wx.addEventListener('click', () => {
			const input = h('input', { type: 'text', class: 'fsh-glance__place', placeholder: T('City, e.g. Oslo'), 'aria-label': T('Choose a place') })
			const done = () => { input.replaceWith(wx) }
			input.addEventListener('keydown', async (e) => {
				if (e.key === 'Escape') { done(); return }
				if (e.key !== 'Enter' || !input.value.trim()) return
				await fetch(`${root}${WS}/location`, {
					method: 'PUT',
					headers: { ...OCS, requesttoken: token(), 'Content-Type': 'application/json' },
					body: JSON.stringify({ address: input.value.trim() }),
				})
				done()
				weather()
			})
			input.addEventListener('blur', () => setTimeout(() => input.isConnected && done(), 150))
			wx.replaceWith(input)
			input.focus()
		})
		// one card, two halves with a thin line between: time + date | weather + week
		const el = h('div', { class: 'fsh-glance', 'aria-live': 'off' },
			h('div', { class: 'fsh-glance__sec' }, time, date),
			h('span', { class: 'fsh-glance__div', 'aria-hidden': 'true' }),
			h('div', { class: 'fsh-glance__sec' },
				h('div', { class: 'fsh-glance__big' }, wxIcon$, temp),
				h('div', { class: 'fsh-glance__row' }, week, wx)))
		const WS = '/ocs/v2.php/apps/weather_status/api/v1'
		const tick = () => {
			const n = new Date()
			const hm = `${pad2(n.getHours())}:${pad2(n.getMinutes())}`
			;[...hm].forEach((ch, i) => { chars[i].textContent = ch })
			time.setAttribute('aria-label', hm)
			date.replaceChildren(h('span', {}, n.toLocaleDateString(lang, { weekday: 'long' }).replace(/^./, (ch) => ch.toUpperCase())),
				h('span', {}, `${pad2(n.getDate())}.${pad2(n.getMonth() + 1)}.${String(n.getFullYear()).slice(-2)}`))
			week.textContent = `${T('Week')} ${isoWeekOf(n)}`
		}
		async function weather() {
			try {
				const loc = await ocs(`${WS}/location`)
				if (!loc.lat) { wx.textContent = T('Choose a place'); wx.title = T('Choose a place for the weather'); return }
				const fc = await ocs(`${WS}/forecast`)
				const now = fc[0]
				const place = (loc.address || '').split(',')[0]
				wxIcon$.replaceChildren(svg(wxPath((now.data.next_1_hours || now.data.next_6_hours || {}).summary?.symbol_code), 26))
				temp.textContent = `${Math.round(now.data.instant.details.air_temperature)}°`
				wx.textContent = place || T('Change place')
				wx.title = T('Change place')
			} catch (e) { /* no weather, no problem */ }
		}
		tick()
		weather()
		setInterval(tick, 10000)
		setInterval(() => { if (document.visibilityState === 'visible') weather() }, 15 * 60000)
		return [el]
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
		'fs-quote': { make: quoteWidget, name: 'Quote of the day', desc: 'A new inspiring quote every 6 hours', icon: 'quote', size: { w: 8, h: 9 } },
		'fs-note': { make: noteWidget, name: 'Note', desc: 'A quick note, saved automatically', icon: 'note', size: { w: 6, h: 12 } },
		'fs-todo': { make: todoWidget, name: 'To-do', desc: 'Synced with the Tasks app: tick off, star, due dates', icon: 'check', size: { w: 7, h: 18 } },
		'fs-countdown': { make: countdownWidget, name: 'Countdown', desc: 'Days until a date', icon: 'hourglass', size: { w: 6, h: 8 } },
		'fs-timer': { make: timerWidget, name: 'Timer', desc: 'Focus timer with a sound at the end', icon: 'timer', size: { w: 6, h: 14 } },
		'fs-storage': { make: storageWidget, name: 'Storage', desc: 'How much of your space is used', icon: 'disk', size: { w: 6, h: 8 } },
		'fs-calc': { make: calcWidget, name: 'Calculator', desc: 'For quick sums', icon: 'calc', size: { w: 6, h: 17 } },
	}

	// Gallery: add and remove helper widgets
	/* ---------- ready-made layouts (48 columns, 8px rows) ---------- */
	// [id, x, y, w, h]. App widgets that are not installed are skipped.
	const PRESETS = [
		{
			id: 'standard', name: 'Standard', desc: 'Clock, weather, date and week on top, files, calendar, email, a note, to-dos, a quote and Talk',
			tiles: [
				['fs-digital', 0, 0, 6, 17], ['fs-miniweather', 6, 0, 6, 17], ['fs-week', 12, 0, 6, 17], ['fs-date', 18, 0, 6, 17],
				['recent', 0, 17, 24, 97],
				['fs-month', 24, 0, 12, 47], ['mail', 24, 47, 12, 67],
				['fs-note', 36, 0, 12, 47], ['fs-todo', 36, 47, 12, 44], ['fs-quote', 36, 91, 12, 23],
				['spreed', 0, 114, 48, 42],
			],
		},
		{
			id: 'workday', name: 'Workday', desc: 'Files, today at a glance, to-dos, a note, email and a quote',
			tiles: [
				['recent', 0, 0, 21, 110],
				['fs-date', 21, 0, 4, 16], ['fs-week', 25, 0, 4, 16], ['fs-analog', 29, 0, 4, 16],
				['fs-month', 21, 16, 12, 40], ['fs-todo', 21, 56, 12, 54],
				['fs-note', 33, 0, 15, 36], ['mail', 33, 36, 15, 50], ['fs-quote', 33, 86, 15, 24],
			],
		},
		{
			id: 'focus', name: 'Focus', desc: 'Your files first, with today and a to-do list beside them',
			tiles: [
				['fs-digital', 0, 0, 12, 18], ['fs-date', 12, 0, 8, 18], ['fs-week', 20, 0, 6, 18], ['fs-miniweather', 26, 0, 8, 18],
				['recent', 0, 18, 34, 86],
				['calendar', 34, 0, 14, 52], ['fs-todo', 34, 52, 14, 52],
			],
		},
		{
			id: 'comms', name: 'Communication', desc: 'Chat and email side by side, with what is coming up',
			tiles: [
				['spreed', 0, 0, 16, 72], ['mail', 16, 0, 16, 72],
				['fs-digital', 32, 0, 10, 18], ['fs-date', 42, 0, 6, 18],
				['calendar', 32, 18, 16, 54],
				['recent', 0, 72, 32, 64], ['user_status', 32, 72, 16, 64],
			],
		},
		{
			id: 'planner', name: 'Planner', desc: 'The week at a glance: calendar, cards, tasks and notes',
			tiles: [
				['fs-date', 0, 0, 7, 20], ['fs-week', 7, 0, 6, 20], ['fs-analog', 13, 0, 8, 20], ['fs-miniweather', 21, 0, 9, 20],
				['fs-month', 30, 0, 18, 40],
				['calendar', 0, 20, 15, 56], ['deckToday', 15, 20, 15, 56],
				['fs-todo', 30, 40, 18, 36],
				['tasks', 0, 76, 15, 48], ['fs-note', 15, 76, 15, 48], ['recent', 30, 76, 18, 48],
			],
		},
		{
			id: 'projects', name: 'Projects', desc: 'Deck cards and tasks up front, with a focus timer',
			tiles: [
				['deckToday', 0, 0, 16, 56], ['deck', 16, 0, 16, 56], ['fs-timer', 32, 0, 8, 49], ['fs-date', 40, 0, 8, 22], ['fs-week', 40, 22, 8, 27],
				['fs-todo', 32, 49, 16, 61],
				['tasks', 0, 56, 16, 54], ['recent', 16, 56, 16, 54],
			],
		},
		{
			id: 'overview', name: 'Overview', desc: 'A little of everything: messages, calendar, cards, files and storage',
			tiles: [
				['fs-digital', 0, 0, 10, 18], ['fs-date', 10, 0, 6, 18], ['fs-miniweather', 16, 0, 8, 18], ['fs-storage', 24, 0, 12, 18], ['fs-week', 36, 0, 12, 18],
				['spreed', 0, 18, 16, 60], ['mail', 16, 18, 16, 60], ['calendar', 32, 18, 16, 60],
				['recent', 0, 78, 32, 60], ['deckToday', 32, 78, 16, 60],
			],
		},
		{
			id: 'minimal', name: 'Calm', desc: 'Only the essentials, with plenty of air',
			tiles: [
				['fs-analog', 0, 0, 10, 26], ['fs-date', 10, 0, 8, 26], ['fs-note', 0, 26, 18, 48],
				['recent', 18, 0, 30, 74],
			],
		},
	]

	function presetPreview(preset) {
		const rows = Math.max(...preset.tiles.map((t) => t[2] + t[4]))
		const ns = 'http://www.w3.org/2000/svg'
		const svgEl = document.createElementNS(ns, 'svg')
		svgEl.setAttribute('viewBox', `0 0 48 ${rows / 2}`)
		svgEl.setAttribute('class', 'fsh-preset__pic')
		for (const [id, x, y, w, hh] of preset.tiles) {
			const r = document.createElementNS(ns, 'rect')
			r.setAttribute('x', x + 0.6)
			r.setAttribute('y', y / 2 + 0.6)
			r.setAttribute('width', w - 1.2)
			r.setAttribute('height', hh / 2 - 1.2)
			r.setAttribute('rx', 1.2)
			r.setAttribute('class', id === 'recent' ? 'fsh-preset__main' : HELPERS[id] ? 'fsh-preset__small' : 'fsh-preset__app')
			svgEl.appendChild(r)
		}
		return svgEl
	}

	// "Layout" menu: your own saved layouts, ready-made layouts, tidy up, reset
	function layoutMenu(board, grid) {
		const wrap = h('div', { class: 'fsh-bgpick' })
		const btn = h('button', { class: 'fsh-link', type: 'button', 'aria-haspopup': 'true' }, T('Layout'))
		const pop = h('div', { class: 'fsh-bgpick__pop fsh-presets', hidden: true })
		const close = () => { pop.hidden = true }
		const apply = async (tiles, wide) => {
			close()
			if (wide !== undefined && !!PREFS.wide !== wide) document.querySelector('.fsh-wide')?.click()
			await board.applyPreset(tiles)
		}
		const presetCard = (pr, name, desc, onDelete) => {
			const b = h('button', { class: 'fsh-preset', type: 'button' }, presetPreview(pr),
				h('span', { class: 'fsh-preset__text' }, h('strong', {}, name), desc ? h('span', {}, desc) : null))
			b.addEventListener('click', (e) => { e.stopPropagation(); apply(pr.tiles, pr.wide) })
			if (!onDelete) return b
			const del = h('button', { class: 'fsh-preset__del', type: 'button', title: T('Delete'), 'aria-label': T('Delete') }, '×')
			del.addEventListener('click', (e) => { e.stopPropagation(); onDelete() })
			return h('div', { class: 'fsh-preset__wrap' }, b, del)
		}

		function draw() {
			const saved = PREFS.saved || []
			// Save what you have now
			const name = h('input', { type: 'text', class: 'fsh-helper__input', maxlength: '40', placeholder: T('Name, e.g. Monday') })
			const saveBtn = h('button', { class: 'fsh-helper__btn fsh-helper__btn--primary', type: 'button' }, T('Save'))
			const doSave = () => {
				const n = name.value.trim() || T('My layout') + ' ' + (saved.length + 1)
				const tiles = Object.entries(grid.items()).map(([id, p]) => [id, p.x, p.y, p.w, p.h])
				const list = saved.filter((x) => x.name !== n) // same name replaces
				list.push({ name: n, tiles, wide: !!PREFS.wide, at: Date.now() })
				PREFS.saved = list.slice(-12)
				savePrefs()
				toast(T('Layout "{name}" saved', { name: n }))
				draw()
			}
			saveBtn.addEventListener('click', (e) => { e.stopPropagation(); doSave() })
			name.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSave() })
			name.addEventListener('click', (e) => e.stopPropagation())

			pop.replaceChildren(
				h('div', { class: 'fsh-gallery__title' }, T('Your layouts')),
				saved.length
					? h('div', { class: 'fsh-presets__grid' }, saved.map((sv) => presetCard(sv, sv.name,
						new Date(sv.at || Date.now()).toLocaleDateString(lang, { day: 'numeric', month: 'short' }),
						() => { PREFS.saved = saved.filter((x) => x !== sv); savePrefs(); draw() })))
					: h('p', { class: 'fsh-presets__empty' }, T('Arrange Home the way you like it, then save it here to switch back any time.')),
				h('div', { class: 'fsh-presets__save' }, name, saveBtn),
				h('div', { class: 'fsh-gallery__title fsh-gallery__title--sep' }, T('Ready-made layouts')),
				h('div', { class: 'fsh-presets__grid' }, PRESETS.map((pr) => presetCard(pr, T(pr.name), T(pr.desc)))),
				h('div', { class: 'fsh-presets__actions' }, tidy, reset))
		}
		const tidy = h('button', { class: 'fsh-preset__action', type: 'button' }, svg(ICON.broom, 16), T('Tidy up (close gaps)'))
		tidy.addEventListener('click', (e) => { e.stopPropagation(); close(); grid.tidy() })
		const reset = h('button', { class: 'fsh-preset__action', type: 'button' }, svg(ICON.left, 16), T('Reset layout'))
		// Reset = back to the default layout, Workday
		reset.addEventListener('click', (e) => { e.stopPropagation(); close(); board.applyPreset(PRESETS.find((p) => p.id === 'standard').tiles) })
		btn.addEventListener('click', (e) => { e.stopPropagation(); if (pop.hidden) draw(); pop.hidden = !pop.hidden })
		pop.addEventListener('click', (e) => e.stopPropagation())
		document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) close() })
		document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
		wrap.append(btn, pop)
		return wrap
	}

	// Widgets: a gallery window with live previews, search and filters
	const GLANCE = new Set(['fs-analog', 'fs-digital', 'fs-date', 'fs-week', 'fs-miniweather'])
	function widgetMenu(board) {
		const btn = h('button', { class: 'fsh-link', type: 'button', 'aria-haspopup': 'dialog' }, T('Widgets'))
		let modal = null
		let previews = []
		let filter = 'all'
		let query = ''

		function close() {
			previews.forEach((c) => clearInterval(c.timer))
			previews = []
			modal?.remove()
			modal = null
			document.removeEventListener('keydown', onKey)
			btn.focus()
		}
		const onKey = (e) => { if (e.key === 'Escape') close() }

		function card(id, kind, name, desc, art) {
			const on = board.isOn(id)
			const action = h('button', { class: 'fsh-wg__btn' + (on ? ' fsh-wg__btn--on' : ''), type: 'button' },
				on ? [svg('M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z', 14), T('Added')] : [svg(ICON.plus, 14), T('Add')])
			const el = h('article', { class: 'fsh-wg' + (on ? ' fsh-wg--on' : ''), 'data-kind': kind },
				h('div', { class: 'fsh-wg__art' }, art),
				h('div', { class: 'fsh-wg__meta' }, h('strong', {}, name), desc ? h('span', {}, desc) : null),
				action)
			action.addEventListener('click', async () => {
				action.disabled = true
				await board.toggle(id, !on)
				draw()
			})
			el.dataset.search = (name + ' ' + (desc || '')).toLowerCase()
			return el
		}
		function artFor(id, def) {
			if (GLANCE.has(id)) {
				// a live copy of the widget itself
				const c = def.make()
				previews.push(c)
				return h('div', { class: 'fsh-wg__live' }, c)
			}
			return h('div', { class: `fsh-wg__icon fsh-gallery__icon--${def.icon}` }, svg(ICON[def.icon], 34))
		}

		function draw() {
			previews.forEach((c) => clearInterval(c.timer))
			previews = []
			const grid = modal.querySelector('.fsh-wgm__grid')
			const small = Object.entries(HELPERS).map(([id, def]) => card(id, 'small', T(def.name), T(def.desc), artFor(id, def)))
			const apps = board.available().map((w) => card(w.id, 'apps', w.title, T('From your apps'),
				h('div', { class: 'fsh-wg__icon fsh-wg__icon--app' }, widgetIcon(w))))
			const show = (list) => list.filter((c) => (filter === 'all' || c.dataset.kind === filter || (filter === 'on' && c.classList.contains('fsh-wg--on')))
				&& (!query || c.dataset.search.includes(query)))
			const a = show(small)
			const b = show(apps)
			grid.replaceChildren(
				a.length ? h('h3', { class: 'fsh-wgm__section' }, T('Small widgets')) : null, ...a,
				b.length ? h('h3', { class: 'fsh-wgm__section' }, T('From your apps')) : null, ...b,
				!a.length && !b.length ? h('p', { class: 'fsh-wgm__none' }, T('No widgets found')) : null)
			modal.querySelectorAll('.fsh-wgm__chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === filter)))
		}

		function open() {
			if (modal) return // already open: never stack a second one
			const search = h('input', { type: 'search', class: 'fsh-wgm__search', placeholder: T('Search widgets'), 'aria-label': T('Search widgets') })
			search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); draw() })
			const chips = [['all', 'All'], ['small', 'Small widgets'], ['apps', 'From your apps'], ['on', 'Added']].map(([f, label]) => {
				const c = h('button', { class: 'fsh-wgm__chip', type: 'button', 'data-f': f }, T(label))
				c.addEventListener('click', () => { filter = f; draw() })
				return c
			})
			const x = h('button', { class: 'fsh-wgm__close', type: 'button', title: T('Close'), 'aria-label': T('Close') }, svg('M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4Z', 16))
			x.addEventListener('click', close)
			modal = h('div', { class: 'fsh-wgm', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Widgets') },
				h('div', { class: 'fsh-wgm__panel' },
					h('header', { class: 'fsh-wgm__head' },
						h('h2', {}, T('Widgets')),
						search, x),
					h('div', { class: 'fsh-wgm__chips' }, chips),
					h('div', { class: 'fsh-wgm__grid' })))
			modal.addEventListener('mousedown', (e) => { if (e.target === modal) close() })
			document.addEventListener('keydown', onKey)
			document.body.appendChild(modal)
			draw()
			search.focus()
		}
		btn.addEventListener('click', open)
		return btn
	}

	/* ---------- free grid (move + resize, saved per user on the server) ---------- */
	// Small cells, no gaps: the space between cards is padding inside each tile
	const COLS = 48
	const ROW = 8 // px per grid row
	const GAP = 0
	const MIN = { w: 4, h: 10 }

	function gridBoard() {
		const el = h('div', { class: 'fsh-board' })
		const hint = h('div', { class: 'fsh-board__hint', hidden: true }, T('Drag to move · corner to resize · arrows slide up to a neighbour, then past it · × removes'))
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

		// Put tiles in their cells. Tiles that move glide there (FLIP animation);
		// `skip` is the tile being dragged, which follows the pointer instead.
		function apply(skip) {
			const animate = el.isConnected && !matchMedia('(prefers-reduced-motion: reduce)').matches
			const old = new Map()
			if (animate) for (const id of order) if (id !== skip) old.set(id, tiles.get(id).getBoundingClientRect())
			for (const id of order) {
				if (id === skip) continue
				const t = tiles.get(id)
				const p = pos[id]
				t.style.gridColumn = `${p.x + 1} / span ${p.w}`
				t.style.gridRow = `${p.y + 1} / span ${p.h}`
				t.style.order = String(p.y * COLS + p.x) // reading order on small screens
			}
			if (!animate) return
			for (const [id, r0] of old) {
				const t = tiles.get(id)
				const r1 = t.getBoundingClientRect()
				const dx = r0.left - r1.left
				const dy = r0.top - r1.top
				if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
				t.getAnimations().forEach((a) => a.cancel())
				t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2, .8, .2, 1)' })
			}
		}

		// Nearest free spot for a tile that has to make room (same row first, then close by)
		function nearestSpot(q, avoid) {
			let best = null
			let cost = Infinity
			const floor = Math.max(q.y, ...avoid.map((a) => a.y + a.h)) // always free below everything
			for (let y = Math.max(0, q.y - 40); y <= floor; y++) {
				const dyc = Math.abs(y - q.y) * 1.6
				if (dyc >= cost) { if (y > q.y) break; else continue }
				for (let x = 0; x + q.w <= COLS; x++) {
					const c = dyc + Math.abs(x - q.x) + (y < q.y ? 4 : 0)
					if (c >= cost) continue
					const r = { x, y, w: q.w, h: q.h }
					if (avoid.some((a) => overlaps(r, a))) continue
					best = r
					cost = c
				}
			}
			return best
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
				t.addEventListener('keydown', (e) => {
					if (!editing || e.target !== t) return
					const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
					if (e.key === 'Delete' || e.key === 'Backspace') { if (id !== 'recent' && api.onRemove) api.onRemove(id); return }
					if (!d) return
					e.preventDefault()
					if (e.shiftKey) return jump(id, d[0], d[1])
					const p = pos[id]
					p.x = Math.max(0, Math.min(COLS - p.w, p.x + d[0]))
					p.y = Math.max(0, p.y + d[1] * 2)
					settle(id)
					apply()
					save()
				})
				// a resize handle in every corner
				const grip = ['se', 'sw', 'ne', 'nw'].map((c) => h('button', { class: `fsh-tile__resize fsh-tile__resize--${c}`, type: 'button', 'data-corner': c, title: T('Resize'), 'aria-label': T('Resize') }))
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
				t.append(card, ...grip, ...controls)
				tiles.set(id, t)
				wire(t, id, grip)
			} else {
				t.replaceChild(card, t.firstElementChild)
			}
			return t
		}

		// Arrows: slide to the nearest neighbour in that direction, hop over it on
		// the next press, or go to the edge if there is none. Sizes never change.
		function neighbour(id, dx, dy) {
			const p = pos[id]
			const others = order.filter((o) => o !== id && pos[o])
			const sideBySide = (q) => q.y < p.y + p.h && p.y < q.y + q.h
			const stacked = (q) => q.x < p.x + p.w && p.x < q.x + q.w
			const dist = (q) => dx < 0 ? p.x - (q.x + q.w) : dx > 0 ? q.x - (p.x + p.w) : dy < 0 ? p.y - (q.y + q.h) : q.y - (p.y + p.h)
			return others
				.filter((o) => (dx ? sideBySide(pos[o]) : stacked(pos[o])) && dist(pos[o]) >= 0)
				.sort((a, b) => dist(pos[a]) - dist(pos[b]) || Math.abs(pos[a].y - p.y) - Math.abs(pos[b].y - p.y))[0]
		}
		// Swap two tiles along one axis, keeping the gap between them:
		// [n][p] → [p][n]. Sizes and the other axis are unchanged.
		function swapAlong(p, n, axis) {
			const X = axis, W = axis === 'x' ? 'w' : 'h'
			const pFirst = p[X] < n[X]
			const [first, second] = pFirst ? [p, n] : [n, p]
			const gap = Math.max(0, second[X] - (first[X] + first[W]))
			const start = first[X]
			second[X] = start // the one that was second goes first
			first[X] = start + second[W] + gap
			if (axis === 'x' && first.x + first.w > COLS) { first.x = COLS - first.w; second.x = Math.max(0, first.x - gap - second.w) }
		}

		function jump(id, dx, dy) {
			const p = pos[id]
			const nid = neighbour(id, dx, dy)
			if (!nid) {
				// nothing in the way: go to the edge
				if (dx < 0) p.x = 0
				else if (dx > 0) p.x = COLS - p.w
				else if (dy < 0) p.y = 0
				else return
			} else {
				// first press: slide up against the neighbour (edge to edge);
				// next press: hop over it
				const n = pos[nid]
				const gap = dx < 0 ? p.x - (n.x + n.w) : dx > 0 ? n.x - (p.x + p.w) : dy < 0 ? p.y - (n.y + n.h) : n.y - (p.y + p.h)
				if (gap > 0) {
					if (dx) p.x += dx * gap
					else p.y += dy * gap
				} else {
					swapAlong(p, n, dx ? 'x' : 'y')
				}
			}
			settle(id)
			apply()
			save()
			const t = tiles.get(id)
			t.classList.add('fsh-tile--bump')
			setTimeout(() => t.classList.remove('fsh-tile--bump'), 250)
		}

		// "Tidy": close the gaps by floating every tile up as far as it can go
		function tidy() {
			const ids = [...order].sort((a, b) => pos[a].y - pos[b].y || pos[a].x - pos[b].x)
			const placed = []
			for (const id of ids) {
				const p = pos[id]
				p.x = Math.max(0, Math.min(COLS - p.w, p.x))
				p.y = 0
				while (placed.some((q) => overlaps(p, pos[q]))) p.y++
				placed.push(id)
			}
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
				// cards without a title bar (clocks, quote) move from anywhere on them
				const headless = t.querySelector('.fsh-bare, .fsh-quote') && !t.querySelector('.fsh-card__head')
				const head = e.target.closest('.fsh-card__head') || (headless && !e.target.closest('.fsh-tile__resize') ? t : null)
				if (!head || e.target.closest('a, button, input')) return
				e.preventDefault()
				drag(e, t, id, 'move')
			})
			// Resize: drag any corner
			for (const g of grip) {
				g.addEventListener('pointerdown', (e) => {
					if (!editing || e.button !== 0) return
					e.preventDefault()
					e.stopPropagation()
					drag(e, t, id, 'resize', g.dataset.corner)
				})
			}
		}

		// Dragging is only a preview: the tile follows the pointer, a shadow shows
		// where it will land and the others make room. Nothing is saved until you
		// let go; Escape puts everything back.
		function drag(e, t, id, mode, corner = 'se') {
			const start = { ...pos[id] }
			const before = Object.fromEntries(order.map((o) => [o, { ...pos[o] }]))
			const sx = e.clientX
			const sy = e.clientY
			const P = pitch()
			const ghost = h('div', { class: 'fsh-ghost', hidden: true })
			el.appendChild(ghost)
			t.classList.add('fsh-tile--drag')
			t.setPointerCapture(e.pointerId)
			let last = ''
			const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

			function layout(target) {
				// everyone starts from where they were before the drag
				for (const o of order) Object.assign(pos[o], before[o])
				const p = pos[id]
				Object.assign(p, target)
				const others = order.filter((o) => o !== id)
				// Mostly over one tile in the same row or column: swap neatly
				let best = null
				let bestA = 0
				for (const o of others) { const a = area(p, pos[o]); if (a > bestA) { bestA = a; best = o } }
				if (mode === 'move' && best && bestA >= 0.4 * Math.min(p.w * p.h, pos[best].w * pos[best].h)) {
					const n = pos[best]
					Object.assign(p, { x: start.x, y: start.y })
					if (p.y < n.y + n.h && n.y < p.y + p.h) swapAlong(p, n, 'x')
					else if (p.x < n.x + n.w && n.x < p.x + p.w) swapAlong(p, n, 'y')
					else if (Math.max(p.w * p.h, n.w * n.h) <= 2 * Math.min(p.w * p.h, n.w * n.h)) {
						// similar size, diagonal: trade places
						const ox = n.x, oy = n.y
						n.x = Math.min(COLS - n.w, start.x); n.y = start.y
						p.x = Math.min(COLS - p.w, ox); p.y = oy
					} else Object.assign(p, target) // very different sizes: stay where dropped
				}
				// Anything still in the way moves to the nearest free spot (not a chain reaction)
				const hit = others.filter((o) => overlaps(p, pos[o]))
					.sort((a, b) => Math.abs(pos[a].y - p.y) - Math.abs(pos[b].y - p.y))
				for (const o of hit) {
					const avoid = [p, ...others.filter((q) => q !== o).map((q) => pos[q])]
					const spot = nearestSpot(pos[o], avoid)
					if (spot) Object.assign(pos[o], spot)
				}
				settle(id) // safety net: never leave an overlap
			}

			const move = (ev) => {
				const dx = ev.clientX - sx
				const dy = ev.clientY - sy
				let target
				if (mode === 'move') {
					target = { ...start, x: Math.max(0, Math.min(COLS - start.w, Math.round(start.x + dx / P.x))), y: Math.max(0, Math.round(start.y + dy / P.y)) }
					t.style.transform = `translate(${dx}px, ${dy}px)`
				} else {
					// the opposite corner stays put
					const cx = Math.round(dx / P.x), cy = Math.round(dy / P.y)
					target = { ...start }
					if (corner.includes('e')) target.w = Math.max(MIN.w, Math.min(COLS - start.x, start.w + cx))
					else {
						const right = start.x + start.w
						target.x = Math.max(0, Math.min(right - MIN.w, start.x + cx))
						target.w = right - target.x
					}
					if (corner.includes('s')) target.h = Math.max(MIN.h, start.h + cy)
					else {
						const bottom = start.y + start.h
						target.y = Math.max(0, Math.min(bottom - MIN.h, start.y + cy))
						target.h = bottom - target.y
					}
					t.style.gridColumn = `${target.x + 1} / span ${target.w}`
					t.style.gridRow = `${target.y + 1} / span ${target.h}`
				}
				const key = JSON.stringify(target)
				if (key === last) return
				last = key
				layout(target)
				const p = pos[id]
				ghost.hidden = false
				ghost.style.gridColumn = `${p.x + 1} / span ${p.w}`
				ghost.style.gridRow = `${p.y + 1} / span ${p.h}`
				apply(id)
			}
			function finish(commit) {
				t.releasePointerCapture(e.pointerId)
				t.removeEventListener('pointermove', move)
				t.removeEventListener('pointerup', up)
				t.removeEventListener('pointercancel', cancel)
				document.removeEventListener('keydown', onKey, true)
				if (!commit) for (const o of order) Object.assign(pos[o], before[o])
				// glide from where it was let go into its cell
				const from = t.getBoundingClientRect()
				ghost.remove()
				t.classList.remove('fsh-tile--drag')
				t.style.transform = ''
				apply()
				const to = t.getBoundingClientRect()
				if (mode === 'move') t.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2, .8, .2, 1)' })
				if (commit && JSON.stringify(before) !== JSON.stringify(Object.fromEntries(order.map((o) => [o, pos[o]])))) save()
			}
			const up = () => finish(true)
			const cancel = () => finish(false)
			const onKey = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); finish(false) } }
			t.addEventListener('pointermove', move)
			t.addEventListener('pointerup', up)
			t.addEventListener('pointercancel', cancel)
			document.addEventListener('keydown', onKey, true)
		}

		const api = {
			el,
			hint,
			onRemove: null,
			tidy,
			items: () => JSON.parse(JSON.stringify(Object.fromEntries(order.map((o) => [o, pos[o]])))),
			setItems(items) {
				pos = items
				PREFS.items = pos
				save()
			},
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
				tiles.forEach((t) => { if (on) t.tabIndex = 0; else t.removeAttribute('tabindex') })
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
		el.fsGrid = api // handle for debugging in the console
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
		grid.el.fsBoard = board
		board.recent = recent
		const rendered = board.render()
		// First visit: start from the Standard layout (once the list of app widgets is known)
		if (PREFS.fresh) {
			delete PREFS.fresh
			rendered.then(() => board.applyPreset(PRESETS.find((p) => p.id === 'standard').tiles))
		}

		// Arrange mode: move and resize the widgets
		const arrange = h('button', { class: 'fsh-iconbtn fsh-arrange', type: 'button', 'aria-pressed': 'false', title: T('Arrange'), 'aria-label': T('Arrange') }, svg('M20.7 7.04a1 1 0 0 0 0-1.41l-2.33-2.33a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.82-1.84ZM3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Z', 18))
		arrange.addEventListener('click', () => {
			const on = !grid.el.classList.contains('fsh-board--edit')
			grid.setEditing(on)
			arrange.setAttribute('aria-pressed', String(on))
			arrange.title = on ? T('Done') : T('Arrange')
			arrange.setAttribute('aria-label', arrange.title)
			arrange.replaceChildren(svg(on ? 'M9 16.17 5.53 12.7a1 1 0 0 0-1.41 1.41l4.18 4.18a1 1 0 0 0 1.41 0L20.29 7.71a1 1 0 0 0-1.41-1.41L9 16.17Z' : 'M20.7 7.04a1 1 0 0 0 0-1.41l-2.33-2.33a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.82-1.84ZM3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Z', 18))
		})

		const customize = h('button', { class: 'fsh-link', type: 'button' }, T('Customize'))
		customize.addEventListener('click', () => board.customize())
		// Full width: the grid fills the window instead of a centred column
		const wide = h('button', { class: 'fsh-more__item fsh-wide', type: 'button', role: 'switch', title: T('Use the whole width of the window') },
			h('span', { class: 'fsh-wide__track' }, h('span', { class: 'fsh-wide__knob' })), T('Full width'))
		const applyWide = () => {
			wide.setAttribute('aria-checked', String(!!PREFS.wide))
			document.getElementById('fs-home')?.classList.toggle('fsh--wide', !!PREFS.wide)
		}
		wide.addEventListener('click', () => { PREFS.wide = !PREFS.wide; applyWide(); savePrefs() })
		applyBackground()
		matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyBackground)

		const classic = h('button', { class: 'fsh-more__item', type: 'button', role: 'menuitem' }, T('Classic dashboard'))
		classic.addEventListener('click', () => { localStorage.setItem('fs-home', 'off'); location.reload() })

		// The rest goes in a small "…" menu: background, full width, classic dashboard
		const bg = backgroundPicker()
		const bgBtn = bg.querySelector('button')
		const moreBtn = h('button', { class: 'fsh-iconbtn', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', title: T('More'), 'aria-label': T('More') }, svg('M6 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z', 18))
		const bgItem = h('button', { class: 'fsh-more__item', type: 'button', role: 'menuitem' }, T('Background'))
		const menu = h('div', { class: 'fsh-more__pop', role: 'menu', hidden: true }, bgItem, wide, classic)
		const more = h('div', { class: 'fsh-more' }, moreBtn, menu, bg)
		const showMenu = (on) => { menu.hidden = !on; moreBtn.setAttribute('aria-expanded', String(on)) }
		moreBtn.addEventListener('click', (e) => { e.stopPropagation(); showMenu(menu.hidden) })
		bgItem.addEventListener('click', (e) => { e.stopPropagation(); showMenu(false); bgBtn.click() })
		document.addEventListener('click', (e) => { if (!more.contains(e.target)) showMenu(false) })
		document.addEventListener('keydown', (e) => { if (e.key === 'Escape') showMenu(false) })

		const home = h('main', { id: 'fs-home', class: 'fsh' },
			h('header', { class: 'fsh-hero' },
				h('div', {},
					h('h1', {}, greeting()),
					h('p', { class: 'fsh-date' }, now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }))),
				h('div', { class: 'fsh-hero__tools' }, layoutMenu(board, grid), widgetMenu(board), backgroundSwitch(), more, arrange)),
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

	if (CLASSIC) addClassicToggle()
	else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
	else mount()
})()
