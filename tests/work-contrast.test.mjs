import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { loadTs } from './helpers/load-ts.mjs'

// Cores reais do tema, sem depender de aproximações da paleta OKLCH do Tailwind.
const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const palette = source => Object.fromEntries([...source.matchAll(/--color-work-([\w-]+):\s*(#[\da-f]{6});/gi)]
  .map(([, name, hex]) => [name, hex]))
const lightColors = palette(css.split(':root[data-theme="dark"]')[0])
const darkColors = palette(css.split(':root[data-theme="dark"]')[1].split('}')[0])
function luminance(hex) {
  assert.match(hex ?? '', /^#[\da-f]{6}$/i, 'Cor ausente ou formato não suportado')
  const rgb = hex.slice(1).match(/../g).map(value => {
    const channel = parseInt(value, 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
}
function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}
const dark = ['ink', 'muted', 'accent', 'positive', 'negative', 'info']
const light = ['surface', 'canvas', 'soft', 'accent-soft', 'positive-soft', 'negative-soft', 'info-soft']
for (const [mode, colors] of [['claro', lightColors], ['escuro', darkColors]]) {
test(`navegação ${mode}: texto e fundo >= 7:1`, () => {
  assert.ok(contrast(colors['navigation'], colors['navigation-ink']) >= 7)
})
for (const foreground of dark) {
  for (const background of light) {
    test(`contraste ${mode}: ${foreground} / ${background} >= 7:1`, () => {
      const ratio = contrast(colors[foreground], colors[background])
      assert.ok(ratio >= 7, `${foreground}/${background}: ${ratio}:1`)
    })
  }
}
}
test('referência da fórmula: preto e branco têm contraste 21:1', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21)
  assert.equal(contrast('#ffffff', '#ffffff'), 1)
})


const { toastOptions } = loadTs(new URL('../lib/toast-theme.ts', import.meta.url))
function themeColor(value, colors) {
  const match = /^var\(--color-work-([\w-]+)\)$/.exec(value)
  assert.ok(match, `Notificação deve usar a paleta compartilhada: ${value}`)
  return colors[match[1]]
}
for (const [mode, colors] of [['claro', lightColors], ['escuro', darkColors]]) {
test(`notificações ${mode}: texto e fundo configurados mantêm pelo menos 7:1`, () => {
  assert.ok(contrast(themeColor(toastOptions.style.color, colors), themeColor(toastOptions.style.background, colors)) >= 7)
})
for (const type of ['success', 'error', 'loading']) {
  test(`notificações: ícone ${type} ${mode} mantém contraste com fundo e desenho`, () => {
    const theme = toastOptions[type].iconTheme
    assert.ok(contrast(themeColor(theme.primary, colors), themeColor(theme.secondary, colors)) >= 7)
    assert.ok(contrast(themeColor(theme.primary, colors), themeColor(toastOptions.style.background, colors)) >= 7)
  })
}

}
