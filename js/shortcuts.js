/**
 * Fluent Skin: your own app shortcuts in the top bar, next to the app launcher.
 *
 * Each user picks which apps sit there (and in which order) from the small
 * edit button at the end of the row. The choice is saved as the user
 * preference fluentskin/header_pins, so it follows you to other devices.
 */
(function () {
	'use strict'
	if (!window.OC || !OC.currentUser) return

	const root = OC.webroot || ''
	const no = /^(nb|nn|no)\b/i.test(document.documentElement.lang || '')
	const T = (en, nb) => (no ? nb : en)
	const KEY = 'fs-pins'

	const loadApps = () => {
		try {
			const a = OCP.InitialState.loadState('core', 'apps', null) || {}
			return (Array.isArray(a) ? a : Object.values(a)).filter((x) => x && x.id && x.href)
		} catch (e) { return [] }
	}
	const loadPins = () => {
		let v = null
		try { v = OCP.InitialState.loadState('fluentskin', 'header_pins', null) } catch (e) { /* none */ }
		if (!v) v = localStorage.getItem(KEY)
		try { const a = JSON.parse(v); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : [] } catch (e) { return [] }
	}

	const apps = loadApps()
	let pins = loadPins()
	let timer = 0
	const save = () => {
		const value = JSON.stringify(pins)
		localStorage.setItem(KEY, value)
		clearTimeout(timer)
		timer = setTimeout(() => {
			fetch(`${root}/ocs/v2.php/apps/provisioning_api/api/v1/config/users/fluentskin/header_pins`, {
				method: 'POST',
				headers: { 'OCS-APIRequest': 'true', Accept: 'application/json', 'Content-Type': 'application/json', requesttoken: OC.requestToken },
				body: JSON.stringify({ configValue: value }),
			}).catch(() => {})
		}, 400)
	}

	const el = (tag, attrs, ...kids) => {
		const n = document.createElement(tag)
		for (const [k, v] of Object.entries(attrs || {})) {
			if (v === false || v == null) continue
			if (k === 'class') n.className = v
			else n.setAttribute(k, v === true ? '' : v)
		}
		for (const k of kids.flat()) if (k != null) n.append(k)
		return n
	}
	const icon = (d) => {
		const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
		s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '16'); s.setAttribute('height', '16'); s.setAttribute('aria-hidden', 'true')
		const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.append(p)
		return s
	}
	const EDIT = 'M20.7 7.04a1 1 0 0 0 0-1.41l-2.33-2.33a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.82-1.84ZM3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25Z'
	const PLUS = 'M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1Z'
	const UP = 'M7.4 14.6 12 10l4.6 4.6L18 13.2l-6-6-6 6 1.4 1.4Z'
	const DOWN = 'M7.4 9.4 12 14l4.6-4.6L18 10.8l-6 6-6-6 1.4-1.4Z'

	// Keep clicks inside our row from opening the app launcher underneath
	const keep = (n) => { for (const t of ['click', 'pointerdown', 'mousedown', 'keydown']) n.addEventListener(t, (e) => e.stopPropagation()) }

	const row = el('div', { class: 'fs-pins', role: 'toolbar', 'aria-label': T('Shortcuts', 'Snarveier') })
	keep(row)

	function render() {
		const byId = new Map(apps.map((a) => [a.id, a]))
		const list = pins.map((id) => byId.get(id)).filter(Boolean)
		const edit = el('button', { class: 'fs-pins__edit', type: 'button', 'aria-haspopup': 'dialog',
			title: list.length ? T('Edit shortcuts', 'Endre snarveier') : T('Add shortcuts', 'Legg til snarveier'),
			'aria-label': list.length ? T('Edit shortcuts', 'Endre snarveier') : T('Add shortcuts', 'Legg til snarveier') },
		icon(list.length ? EDIT : PLUS))
		edit.addEventListener('click', openEditor)
		row.replaceChildren(...list.map((a) => el('a', { class: 'fs-pins__app' + (a.active ? ' fs-pins__app--active' : ''), href: a.href, title: a.name, 'aria-label': a.name },
			el('img', { src: a.icon, alt: '' }))), edit)
		row.classList.toggle('fs-pins--empty', !list.length)
	}

	/* ---------- editor: tick the apps you want, move them up and down ---------- */
	let dialog = null
	function openEditor() {
		if (dialog) return
		const listEl = el('ul', { class: 'fs-pins-dlg__list' })
		const draw = () => {
			const chosen = pins.filter((id) => apps.some((a) => a.id === id))
			const rest = apps.filter((a) => !chosen.includes(a.id))
			const item = (a, on, i) => {
				const cb = el('input', { type: 'checkbox', checked: on, id: `fs-pin-${a.id}` })
				cb.addEventListener('change', () => {
					pins = cb.checked ? [...chosen, a.id] : chosen.filter((x) => x !== a.id)
					save(); render(); draw()
				})
				const move = (d) => {
					const j = i + d
					if (j < 0 || j >= chosen.length) return
					const next = [...chosen]; [next[i], next[j]] = [next[j], next[i]]
					pins = next; save(); render(); draw()
					listEl.querySelectorAll('.fs-pins-dlg__mv')[2 * j + (d < 0 ? 0 : 1)]?.focus()
				}
				const up = el('button', { class: 'fs-pins-dlg__mv', type: 'button', title: T('Move up', 'Flytt opp'), 'aria-label': T('Move up', 'Flytt opp'), disabled: !on || i === 0 }, icon(UP))
				const down = el('button', { class: 'fs-pins-dlg__mv', type: 'button', title: T('Move down', 'Flytt ned'), 'aria-label': T('Move down', 'Flytt ned'), disabled: !on || i === chosen.length - 1 }, icon(DOWN))
				up.addEventListener('click', () => move(-1)); down.addEventListener('click', () => move(1))
				return el('li', { class: on ? 'is-on' : '' },
					el('label', { for: `fs-pin-${a.id}` }, cb, el('span', { class: 'fs-pins-dlg__ico' }, el('img', { src: a.icon, alt: '' })), el('span', {}, a.name)),
					on ? el('span', { class: 'fs-pins-dlg__mvs' }, up, down) : null)
			}
			listEl.replaceChildren(
				...chosen.map((id, i) => item(apps.find((a) => a.id === id), true, i)),
				chosen.length && rest.length ? el('li', { class: 'fs-pins-dlg__sep', role: 'separator' }) : null,
				...rest.map((a) => item(a, false, -1)))
		}
		draw()
		const close = () => { dialog?.remove(); dialog = null; document.removeEventListener('keydown', esc); row.querySelector('.fs-pins__edit')?.focus() }
		const esc = (e) => { if (e.key === 'Escape') close() }
		const x = el('button', { class: 'fs-pins-dlg__close', type: 'button', title: T('Close', 'Lukk'), 'aria-label': T('Close', 'Lukk') },
			icon('M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4Z'))
		x.addEventListener('click', close)
		const box = el('div', { class: 'fs-pins-dlg__box', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Shortcuts in the top bar', 'Snarveier i toppfeltet') },
			el('header', {}, el('div', {}, el('h2', {}, T('Shortcuts in the top bar', 'Snarveier i toppfeltet')),
				el('p', {}, T('Tick the apps you want next to the app launcher.', 'Kryss av appene du vil ha ved siden av appmenyen.'))), x),
			listEl)
		dialog = el('div', { class: 'fs-pins-dlg' }, box)
		dialog.addEventListener('click', (e) => { if (e.target === dialog) close() })
		document.addEventListener('keydown', esc)
		document.body.append(dialog)
		listEl.querySelector('input')?.focus()
	}

	/* ---------- put the row next to the launcher, and keep it there ---------- */
	// The launcher opens on hover anywhere inside its trigger, so the row must not
	// sit inside it: it goes after it in the bar, is drawn right after the waffle
	// button, and the waffle gets a margin as wide as the row to make room.
	const fit = () => {
		const nav = row.parentElement
		if (nav) nav.style.setProperty('--fs-pins-w', `${row.offsetWidth}px`)
	}
	new ResizeObserver(fit).observe(row)
	function place() {
		const nav = document.querySelector('#header .app-menu')
		if (!nav || !nav.querySelector('.app-menu__waffle')) return
		if (row.parentElement !== nav || nav.lastElementChild !== row) { nav.append(row); nav.classList.add('fs-has-pins'); fit() }
	}
	render()
	const watch = () => {
		place()
		const header = document.getElementById('header')
		if (header) new MutationObserver(place).observe(header, { childList: true, subtree: true })
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch)
	else watch()
})()
