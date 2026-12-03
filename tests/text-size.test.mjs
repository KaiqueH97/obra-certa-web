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
  if (saved) window.localStorage.setItem('obra-certa:text-size', saved)
  if (blocked) Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })
  const store = loadTs(new URL('../lib/text-size-store.ts', import.meta.url))
  const i18n = loadTs(new URL('../lib/i18n.ts', import.meta.url))
  let locale = 'pt-BR'
  const { TextSizeControl, DocumentTextSize } = loadTs(new URL('../app/components/TextSizeControl.tsx', import.meta.url), {
    react: React, 'react/jsx-runtime': jsx, '@/lib/text-size-store': store,
    '@/app/hooks/useLocale': { useLocale: () => ({ t: key => i18n.translate(locale, key) }) },
  })
  const tree = () => h('div', null, h(DocumentTextSize), h('input', { defaultValue: 'Rascunho da obra' }), h(TextSizeControl), h(TextSizeControl))
  const { createRoot, hydrateRoot } = await import('react-dom/client')
  let root
  t.after(async () => {
    if (root) await act(() => root.unmount())
    dom.window.close()
    delete globalThis.window; delete globalThis.document; delete globalThis.IS_REACT_ACT_ENVIRONMENT
  })
  return {
    store,
    hideControls: async () => { await act(() => root.render(h(DocumentTextSize))) },
    mount: async (hydrate = false) => {
      const node = document.getElementById('root')
      if (hydrate) {
        node.innerHTML = renderToString(tree())
        assert.equal(node.querySelector('[aria-pressed="true"]').getAttribute('aria-label'), 'Padrão')
        const errors = []
        await act(() => { root = hydrateRoot(node, tree(), { onRecoverableError: e => errors.push(e) }) })
        assert.deepEqual(errors, [])
      } else { root = createRoot(node); await act(() => root.render(tree())) }
    },
    click: label => act(() => [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label') === label).click()),
    english: async () => { locale = 'en'; await act(() => root.render(tree())) },
  }
}
test('tamanho: sincroniza controles, salva preferência, preserva campo e acompanha idioma', async t => {
  const ui = await fixture(t)
  await ui.mount()
  assert.equal(document.documentElement.dataset.textSize, 'standard')
  const input = document.querySelector('input')
  input.value = 'Medida não salva'
  await ui.click('Grande')
  assert.equal(document.documentElement.dataset.textSize, 'large')
  assert.equal(window.localStorage.getItem(ui.store.TEXT_SIZE_STORAGE_KEY), 'large')
  assert.equal(document.querySelectorAll('[aria-pressed="true"]').length, 2)
  assert.ok([...document.querySelectorAll('[aria-pressed="true"]')].every(b => b.getAttribute('aria-label') === 'Grande'))
  await ui.english()
  assert.equal(document.querySelector('p').textContent, 'Text size')
  await ui.click('Extra large')
  assert.equal(document.documentElement.dataset.textSize, 'extra-large')
  assert.equal(document.querySelector('input'), input)
  assert.equal(input.value, 'Medida não salva')
  await ui.click('Standard')
  assert.equal(document.documentElement.dataset.textSize, 'standard')
})
test('tamanho: preferência salva hidrata HTML padrão sem divergência', async t => {
  const ui = await fixture(t, 'extra-large')
  await ui.mount(true)
  assert.equal(document.documentElement.dataset.textSize, 'extra-large')
})
test('tamanho: storage bloqueado mantém alteração na aba', async t => {
  const ui = await fixture(t, undefined, true)
  await ui.mount()
  await ui.click('Grande')
  assert.equal(ui.store.getTextSize(), 'large')
  assert.equal(document.documentElement.dataset.textSize, 'large')
})
test('tamanho: ignora valores inválidos e sincroniza remoção/alteração em outra aba', async t => {
  const ui = await fixture(t, '2000%')
  await ui.mount()
  assert.equal(ui.store.getTextSize(), 'standard')
  await act(() => ui.store.setTextSize('invalid'))
  assert.equal(ui.store.getTextSize(), 'standard')
  await act(() => {
    window.localStorage.setItem(ui.store.TEXT_SIZE_STORAGE_KEY, 'large')
    window.dispatchEvent(new window.StorageEvent('storage', { key: ui.store.TEXT_SIZE_STORAGE_KEY }))
  })
  assert.equal(document.documentElement.dataset.textSize, 'large')
  await act(() => {
    window.localStorage.clear()
    window.dispatchEvent(new window.StorageEvent('storage', { key: null }))
  })
  assert.equal(document.documentElement.dataset.textSize, 'standard')
})


test('tamanho continua aplicado e sincronizado em páginas sem controles', async t => {
  const ui = await fixture(t, 'extra-large')
  await ui.mount()
  await ui.hideControls()
  assert.equal(document.querySelector('button'), null)
  assert.equal(document.documentElement.dataset.textSize, 'extra-large')
  await act(() => ui.store.setTextSize('large'))
  assert.equal(document.documentElement.dataset.textSize, 'large')
})
