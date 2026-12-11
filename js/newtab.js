/**
 * Fluent Skin: files created from the Files app's "New" menu open in a new tab.
 *
 * Flow: pick an entry in the New menu -> name dialog -> "Create".
 * The tab is opened during the Create click/Enter (otherwise it's blocked as
 * a pop-up), and gets the file's URL once Files tries to open it in place
 * (the route gains ?openfile=true). The in-page viewer is then closed.
 */
(function () {
	'use strict'
	if (!/\/apps\/files(\/|$)/.test(location.pathname)) return

	const root = (window.OC && OC.webroot) || ''
	let armedUntil = 0 // a "New file" entry was picked
	let pending = null // { tab, until }

	const isFileEntry = (id) => id && id !== 'newFolder' && id !== 'file-request'
		&& id !== 'upload-file' && id !== 'upload-folder'

	function openTab() {
		if (pending || Date.now() > armedUntil) return
		const tab = window.open('', '_blank')
		if (!tab) return
		try {
			const no = /^(nb|nn|no)\b/i.test(document.documentElement.lang || '')
			tab.document.title = no ? 'Åpner…' : 'Opening…'
			tab.document.body.style.cssText = 'font:15px -apple-system,system-ui,sans-serif;color:#616161;display:grid;place-items:center;height:100vh;margin:0'
			tab.document.body.textContent = no ? 'Oppretter fil…' : 'Creating file…'
		} catch (e) { /* ignore */ }
		armedUntil = 0
		pending = { tab, until: Date.now() + 30000 }
		setTimeout(() => {
			if (pending && pending.tab === tab) {
				try { tab.close() } catch (e) { /* ignore */ }
				pending = null
			}
		}, 30000)
	}

	// 1. Remember that a "new file" entry was chosen
	document.addEventListener('click', (e) => {
		const entry = e.target.closest('[data-cy-upload-picker-menu-entry]')
		if (entry) {
			armedUntil = isFileEntry(entry.getAttribute('data-cy-upload-picker-menu-entry')) ? Date.now() + 120000 : 0
			return
		}
		// 2. "Create" (any language) in the name dialog or template picker
		const btn = e.target.closest('.modal-mask button, [role="dialog"] button')
		if (btn && !btn.matches('.modal-container__close, .prev, .next, [aria-label*="lose" i]')
			&& btn.textContent.trim()) openTab()
	}, true)

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' && !e.isComposing && e.target.closest('.modal-mask form, [role="dialog"] form')) openTab()
	}, true)

	// 3. Files tries to open the new file in place: send it to the tab instead
	function check() {
		if (!pending) return
		if (Date.now() > pending.until) { pending = null; return }
		const url = new URL(location.href)
		if (url.searchParams.get('openfile') !== 'true') return
		const m = url.pathname.match(/\/apps\/files\/[^/]+\/(\d+)/)
		const id = m ? m[1] : (window.OCP?.Files?.Router?.params?.fileid)
		if (!id) return
		const { tab } = pending
		pending = null
		if (tab.closed) return
		tab.location.href = `${root}/index.php/f/${id}`
		setTimeout(() => {
			try { window.OCA?.Viewer?.close?.() } catch (e) { /* ignore */ }
			const r = window.OCP?.Files?.Router
			if (r?.query?.openfile) {
				const q = { ...r.query }
				delete q.openfile
				r.goToRoute(null, { ...r.params }, q, true)
			}
		}, 150)
	}
	for (const fn of ['pushState', 'replaceState']) {
		const orig = history[fn]
		history[fn] = function () {
			const out = orig.apply(this, arguments)
			setTimeout(check, 0)
			return out
		}
	}
	window.addEventListener('popstate', check)
	setInterval(check, 500)
})()
