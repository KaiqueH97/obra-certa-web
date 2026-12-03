import * as icons from 'lucide-react'
import assert from 'node:assert/strict'
import test from 'node:test'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import { renderToString } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { loadTs } from './helpers/load-ts.mjs'
const { act, createElement: h } = React
async function fixture(t, saved, blocked = false) {
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://app.example' })
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  if (saved) window.localStorage.setItem('obra-certa:theme', saved)
  if (blocked) Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })
  const store = loadTs(new URL('../lib/theme-store.ts', import.meta.url))
  const i18n = loadTs(new URL('../lib/i18n.ts', import.meta.url))
  let locale = 'pt-BR'
  const { ThemeControl, DocumentTheme } = loadTs(new URL('../app/components/ThemeControl.tsx', import.meta.url), {
    react: React, 'react/jsx-runtime': jsx, 'lucide-react': icons, '@/lib/theme-store': store,
    '@/app/hooks/useLocale': { useLocale: () => ({ t: key => i18n.translate(locale, key) }) },
  })
  const tree = () => h('div', null, h(DocumentTheme), h('input', { defaultValue: 'Rascunho' }), h(ThemeControl), h(ThemeControl))
  const { createRoot, hydrateRoot } = await import('react-dom/client')
  let root
  t.after(async () => {
    if (root) await act(() => root.unmount())
    dom.window.close()
    delete globalThis.window; delete globalThis.document; delete globalThis.IS_REACT_ACT_ENVIRONMENT
  })
  return {
    store,
    mount: async (hydrate = false) => {
      const node = document.getElementById('root')
      if (hydrate) {
        node.innerHTML = renderToString(tree())
        assert.equal(node.querySelector('[aria-pressed="true"]').getAttribute('aria-label'), 'Claro')
        const errors = []
        await act(() => { root = hydrateRoot(node, tree(), { onRecoverableError: e => errors.push(e) }) })
        assert.deepEqual(errors, [])
      } else { root = createRoot(node); await act(() => root.render(tree())) }
    },
    choose: value => act(() => {
      const name = i18n.translate(locale, value === 'dark' ? 'themeDark' : 'themeLight')
      document.querySelector(`button[aria-label="${name}"]`).click()
    }),
    english: async () => { locale = 'en'; await act(() => root.render(tree())) },
  }
}
test('tema: sincroniza controles, persiste, traduz e preserva rascunho', async t => {
  const ui = await fixture(t)
  await ui.mount()
  assert.equal(document.documentElement.dataset.theme, 'light')
  const input = document.querySelector('input')
  input.value = 'Não salvo'
  await ui.choose('dark')
  assert.equal(document.documentElement.dataset.theme, 'dark')
  assert.equal(window.localStorage.getItem(ui.store.THEME_STORAGE_KEY), 'dark')
  assert.equal(document.querySelectorAll('[aria-pressed="true"][aria-label="Escuro"]').length, 2)
  await ui.english()
  assert.equal(document.querySelector('p').textContent, 'Appearance')
  assert.ok(document.querySelector('button[aria-label="Dark"]'))
  assert.equal(document.querySelector('input'), input)
  assert.equal(input.value, 'Não salvo')
  await ui.choose('light')
  assert.equal(document.documentElement.dataset.theme, 'light')
})
test('tema: preferência salva hidrata sem divergência', async t => {
  const ui = await fixture(t, 'dark')
  await ui.mount(true)
  assert.equal(document.documentElement.dataset.theme, 'dark')
})
test('tema: storage bloqueado mantém escolha nesta aba', async t => {
  const ui = await fixture(t, undefined, true)
  await ui.mount()
  await ui.choose('dark')
  assert.equal(document.documentElement.dataset.theme, 'dark')
})
test('tema: ignora valores inválidos e acompanha alteração/remoção em outra aba', async t => {
  const ui = await fixture(t, 'invalid')
  await ui.mount()
  await act(() => ui.store.setTheme('invalid'))
  assert.equal(ui.store.getTheme(), 'light')
  await act(() => {
    window.localStorage.setItem(ui.store.THEME_STORAGE_KEY, 'dark')
    window.dispatchEvent(new window.StorageEvent('storage', { key: ui.store.THEME_STORAGE_KEY }))
  })
  assert.equal(document.documentElement.dataset.theme, 'dark')
  await act(() => {
    window.localStorage.clear()
    window.dispatchEvent(new window.StorageEvent('storage', { key: null }))
  })
  assert.equal(document.documentElement.dataset.theme, 'light')
})
