import assert from 'node:assert/strict'
import test from 'node:test'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import * as icons from 'lucide-react'
import { JSDOM } from 'jsdom'
import { loadTs } from './helpers/load-ts.mjs'
import { createI18nDependencies } from './helpers/i18n.mjs'

const { act, createElement: h } = React
const base = { react: React, 'react/jsx-runtime': jsx, ...createI18nDependencies() }
const loads = loadTs(new URL('../lib/load-data.ts', import.meta.url))
const materials = loadTs(new URL('../lib/materials-page.ts', import.meta.url), { './load-data': loads })
const pagination = loadTs(new URL('../lib/pagination.ts', import.meta.url), { './load-data': loads })
const loadHook = loadTs(new URL('../app/hooks/useDataLoad.ts', import.meta.url), { ...base, '@/lib/load-data': loads })
const feedback = loadTs(new URL('../app/components/LoadFeedback.tsx', import.meta.url), base)
const money = loadTs(new URL('../lib/money.ts', import.meta.url))
const calculation = loadTs(new URL('../lib/material-calculation.ts', import.meta.url), { './money': money })
const mutations = loadTs(new URL('../lib/confirmed-mutation.ts', import.meta.url))
const guard = loadTs(new URL('../app/components/MutationGuard.tsx', import.meta.url), { ...base, '@/lib/confirmed-mutation': { ...mutations, createMutationRunner: (notices, onPending, onUnconfirmed) => mutations.createMutationRunner(notices, onPending, onUnconfirmed, timeoutMs) } })

async function mount(t, landing = false, saveResponse = undefined, timeoutMs = 20000) {
  const dom = new JSDOM('<div id="root"></div>', { url: 'https://app.example/calcular' })
  globalThis.window = dom.window
  base['@/lib/locale-store'].setLocale('pt-BR')
  globalThis.document = dom.window.document
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const { createRoot } = await import('react-dom/client')
  const notices = [], successes = []
  const writes = [], reads = []
  const supabase = { from: table => ({
    select() {
      const query = { table }
      const chain = {
        ilike(column, pattern) { query.pattern = pattern; return chain },
        order() { return chain }, range(from, to) { query.range = [from, to]; return chain },
        abortSignal(signal) { reads.push({ ...query, signal }); return Promise.resolve({ data: [{ id: 42, titulo: 'Obra A' }], count: 1, error: null }) },
      }
      return chain
    },
    insert: rows => {
      writes.push({ table, rows })
      return { select: columns => {
        writes.at(-1).columns = columns
        return { single: async () => saveResponse === undefined
          ? { data: { id: 1, ...rows[0] }, error: null }
          : typeof saveResponse === 'function' ? saveResponse(rows[0]) : saveResponse }
      } }
    },
  }) }
  const picker = loadTs(new URL('../app/components/ProjectPicker.tsx', import.meta.url), {
    ...base, '@/lib/supabase': { supabase }, '@/lib/pagination': pagination, '@/lib/load-data': loads,
    '@/app/hooks/useDataLoad': loadHook, '@/app/components/LoadFeedback': feedback,
  })
  const toast = { error: text => notices.push(text), success: text => successes.push(text), dismiss() {}, loading: () => 'saving' }
  const actions = loadTs(new URL('../app/hooks/useConfirmedMutation.ts', import.meta.url), { ...base, 'react-hot-toast': { default: toast }, '@/lib/confirmed-mutation': { ...mutations, createMutationRunner: (notices, onPending, onUnconfirmed) => mutations.createMutationRunner(notices, onPending, onUnconfirmed, timeoutMs) } })
  const { default: Page } = loadTs(new URL(landing ? '../app/page.tsx' : '../app/(sistema)/calcular/page.tsx', import.meta.url), {
    ...createI18nDependencies(),
    ...base, 'lucide-react': icons, 'react-hot-toast': { default: toast },
    'next/link': { default: props => h('a', props) },
    '@/lib/material-calculation': calculation, '@/lib/materials-page': materials,
    '@/app/components/ProjectPicker': picker,
    '@/app/hooks/useConfirmedMutation': actions, '@/app/components/MutationGuard': guard,
    '@/lib/supabase': { supabase },
  })
  const root = createRoot(document.getElementById('root'))
  t.after(async () => {
    await act(() => root.unmount())
    dom.window.close()
    delete globalThis.window
    delete globalThis.document
    delete globalThis.IS_REACT_ACT_ENVIRONMENT
  })
  await act(() => root.render(h(Page)))
  const fill = async (id, value) => {
    const node = document.getElementById(id)
    const prototype = node.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype
    await act(() => {
      Object.getOwnPropertyDescriptor(prototype, 'value').set.call(node, value)
      node.dispatchEvent(new window.Event(node.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    })
  }
  const submit = () => act(() => document.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })))
  const prepare = async () => {
    await fill('superficie', 'piso'); await fill('material', 'Porcelanato')
    await fill('altura-1', '3'); await fill('largura-1', '4')
  }
  return { notices, successes, writes, reads, fill, submit, prepare }
}

test('calculadora bloqueia texto parcial e dimensões inválidas antes de oferecer salvar', async t => {
  const ui = await mount(t)
  assert.equal(ui.reads.length, 0, 'Não busca obras antes de calcular')
  await ui.prepare()
  await ui.fill('altura-1', '3abc')
  await ui.submit()
  assert.match(ui.notices.at(-1), /Área 1/)
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('altura-1', '3')
  await ui.fill('comprimento-peca', '0'); await ui.fill('largura-peca', '60')
  await ui.submit()
  assert.match(ui.notices.at(-1), /duas dimensões/)
  assert.equal(document.getElementById('projeto-calculo'), null)
  assert.equal(ui.writes.length, 0)
})

test('resultado com vírgula é salvo com quantidade e custo confirmados; editar invalida resultado', async t => {
  const ui = await mount(t)
  await ui.prepare()
  await ui.fill('comprimento-peca', '60,5'); await ui.fill('largura-peca', '60.5'); await ui.fill('preco-metro', '10')
  await ui.submit()
  assert.match(document.body.textContent, /37 unidades/)
  await ui.fill('altura-1', '3,5')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('altura-1', '3'); await ui.submit(); await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(button => button.textContent.includes('Salvar Material na Obra')).click())
  assert.equal(ui.writes.length, 1)
  const record = ui.writes[0].rows[0]
  assert.equal(record.quantidade, '13,20 m² (já c/ 10% de quebra) (~37 peças)')
  assert.equal(record.preco_total, 132)
  assert.equal(record.projeto_id, 42)
  assert.ok(ui.reads.every(read => read.table === 'projetos' && read.range[0] === 0 && read.range[1] === 19))
  assert.equal(document.getElementById('projeto-calculo'), null)
})

test('inclusões rápidas preservam as duas áreas e produzem IDs únicos', async t => {
  await mount(t)
  const button = [...document.querySelectorAll('button')].find(button => button.textContent.includes('Nova Área'))
  await act(() => { button.click(); button.click() })
  const inputs = [...document.querySelectorAll('input[id^="altura-"]')]
  assert.equal(inputs.length, 3)
  assert.equal(new Set(inputs.map(input => input.id)).size, 3)
  await act(() => document.querySelector('[aria-label="Remover área 2"]').click())
  assert.equal(document.getElementById('altura-2'), null)
  assert.ok(document.getElementById('altura-3'))
})

test('simulação pública aceita vírgula e não mostra quantidades calculadas sobre negativas', async t => {
  const ui = await mount(t, true)
  await ui.fill('simulacao-largura', '4,5'); await ui.fill('simulacao-altura', '3')
  assert.match(document.body.textContent, /13,50 m²/)
  assert.match(document.body.textContent, /338 un\./)
  await ui.fill('simulacao-largura', '-4'); await ui.fill('simulacao-altura', '-3')
  assert.match(document.body.textContent, /— m²/)
  assert.match(document.querySelector('[role="status"]').textContent, /maiores que zero/)
})

test('calculadora preserva estimativa e bloqueia outro salvamento após timeout', async t => {
  let resolve
  const ui = await mount(t, false, new Promise(done => { resolve = done }), 10)
  await ui.prepare()
  await ui.submit()
  await ui.fill('projeto-calculo', '42')
  const save = () => [...document.querySelectorAll('button')].find(button => button.textContent.includes('Salvar Material na Obra'))
  await act(async () => { save().click(); await new Promise(done => setTimeout(done, 30)) })
  assert.equal(ui.writes.length, 1)
  assert.ok(document.getElementById('projeto-calculo'))
  assert.equal(save().matches(':disabled'), true)
  assert.equal(document.getElementById('superficie').matches(':disabled'), true)
  const alert = document.querySelector('[role="alert"]')
  assert.equal(document.activeElement, alert)
  assert.equal(alert.querySelector('button').matches(':disabled'), false)
  await act(() => { resolve({ data: { id: 1 }, error: null }) })
  assert.ok(document.getElementById('projeto-calculo'))
  assert.equal(save().matches(':disabled'), true)
  assert.equal(ui.writes.length, 1)
})

test('calculadora traduz opções e estimativa sem alterar seleção, medidas ou payload salvo', async t => {
  const ui = await mount(t)
  await ui.prepare()
  await ui.fill('preco-metro', '10,50')
  await ui.fill('comprimento-peca', '60'); await ui.fill('largura-peca', '60')
  await ui.submit()
  await ui.fill('projeto-calculo', '42')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.equal(document.querySelector('#material').value, 'Porcelanato')
  assert.equal(document.querySelector('#material option:checked').textContent, 'Porcelain tile')
  assert.equal(document.querySelector('#superficie option:checked').textContent, 'Floor')
  assert.equal(document.querySelector('#preco-metro').value, '10,50')
  assert.equal(document.querySelector('#projeto-calculo').value, '42')
  assert.match(document.body.textContent, /13.20/)
  assert.match(document.body.textContent, /including 10% waste allowance/)
  assert.match(document.body.textContent, /R\$138\.60/)
  assert.match(document.body.textContent, /37 units/)
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes.length, 1)
  assert.equal(ui.writes[0].rows[0].nome, 'Porcelanato')
  assert.equal(ui.writes[0].rows[0].quantidade, '13,20 m² (já c/ 10% de quebra) (~37 peças)')
  assert.equal(ui.writes[0].rows[0].preco_total, 138.6)
})

test('validações da calculadora em inglês mantêm identificação da área e regras monetárias', async t => {
  const ui = await mount(t)
  await ui.prepare()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.fill('altura-1', '-3'); await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Area 1: enter height and width greater than zero/)
  await ui.fill('altura-1', '3'); await ui.fill('preco-metro', 'abc'); await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Price per m²: Use a value/)
  assert.equal(ui.notices.at(-1).props.lang, 'en')
  assert.equal(ui.writes.length, 0)
})

for (const patch of [{ nome: null }, { projeto_id: 99 }, { quantidade: 'Outra quantidade' },
  { preco_total: null }, { preco_total: 1 }, { preco_total: '0' }, { id: -1 }]) {
  test(`calculadora: retorno incompatível ${JSON.stringify(patch)} preserva estimativa e bloqueia reenvio`, async t => {
    const ui = await mount(t, false, payload => ({ data: { id: 1, ...payload, ...patch }, error: null }))
    await ui.prepare(); await ui.submit(); await ui.fill('projeto-calculo', '42')
    const save = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Salvar Material na Obra'))
    const successes = ui.successes.length
    await act(() => { save.click(); save.click() })
    assert.equal(ui.writes.length, 1)
    assert.equal(ui.writes[0].columns, 'id, nome, quantidade, projeto_id, preco_total')
    assert.equal(document.getElementById('projeto-calculo').value, '42')
    assert.equal(document.getElementById('altura-1').value, '3')
    assert.equal(document.getElementById('material').value, 'Porcelanato')
    assert.equal(save.matches(':disabled'), true)
    assert.equal(ui.successes.length, successes)
    assert.match(document.querySelector('[role="alert"]').textContent, /Ela pode ter sido concluída/)
    await act(() => base['@/lib/locale-store'].setLocale('en'))
    assert.match(document.querySelector('[role="alert"]').textContent, /It may have completed/)
    await act(() => save.click())
    assert.equal(ui.writes.length, 1)
  })
}

test('calculadora: retorno apenas com ID não limpa cálculo', async t => {
  const ui = await mount(t, false, { data: { id: 1 }, error: null })
  await ui.prepare(); await ui.submit(); await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Salvar Material na Obra')).click())
  assert.ok(document.getElementById('projeto-calculo'))
  assert.equal(ui.writes[0].rows[0].preco_total, 0)
  assert.ok(document.querySelector('[role="alert"]'))
})

test('calculadora: confirmação completa com custo zero limpa cálculo uma única vez', async t => {
  const ui = await mount(t)
  await ui.prepare(); await ui.submit(); await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Salvar Material na Obra')).click())
  assert.equal(ui.writes.length, 1)
  assert.equal(ui.writes[0].rows[0].preco_total, 0)
  assert.equal(document.getElementById('projeto-calculo'), null)
  assert.equal(ui.successes.filter(s => s === 'Material e preço salvos no projeto!').length, 1)
})


test('cerâmica salva caixas inteiras e custo; troca de material limpa configurações', async t => {
  const ui = await mount(t)
  await ui.prepare()
  await ui.fill('cobertura-caixa', '2')
  await ui.fill('unidade-preco', 'caixa')
  await ui.fill('preco-metro', '100')
  await ui.submit()
  assert.match(document.body.textContent, /Compra: 7 caixas/)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 7 boxes/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 700)
  assert.match(ui.writes[0].rows[0].quantidade, /7 caixas; compra: 14,00 m²/)
  await ui.fill('superficie', 'piso'); await ui.fill('material', 'Porcelanato')
  await ui.fill('cobertura-caixa', '2')
  await ui.fill('material', 'Epóxi (Porcelanato Líquido)')
  assert.equal(document.getElementById('comprimento-peca'), null)
  assert.equal(document.getElementById('cobertura-caixa'), null)
  await ui.fill('material', 'Cerâmica')
  assert.equal(document.getElementById('cobertura-caixa').value, '')
  assert.equal(document.getElementById('margem-perda').value, '10')
})

test('revestimento cerâmico permite perda configurável; edição invalida resultado', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'revestimento'); await ui.fill('material', 'Cerâmica/Azulejo')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('margem-perda', '12,5'); await ui.fill('cobertura-caixa', '2')
  await ui.submit()
  assert.match(document.body.textContent, /13,50/)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /12.5% waste allowance/)
  await ui.fill('margem-perda', '0')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('unidade-preco', 'caixa'); await ui.fill('cobertura-caixa', '')
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter box coverage/)
})


test('pintura: traduz, invalida ao editar, salva embalagens e limpa ao trocar material', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'pintura'); await ui.fill('material', 'Tinta Acrílica')
  await ui.fill('altura-1', '5'); await ui.fill('largura-1', '10')
  await ui.fill('rendimento-tinta', '40'); await ui.fill('volume-tinta', '3,6')
  await ui.fill('preco-metro', '100'); await ui.submit()
  assert.match(document.body.textContent, /Compra: 2 embalagens/)
  assert.equal(document.getElementById('demaos'), null)
  await ui.fill('tipo-rendimento', 'demao')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('demaos', '3'); await ui.submit()
  assert.match(document.body.textContent, /Compra: 4 embalagens/)
  await ui.fill('tipo-rendimento', 'acabado'); await ui.submit()
  assert.match(document.body.textContent, /Compra: 2 embalagens/)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 2 containers/)
  assert.equal(document.getElementById('volume-tinta').value, '3,6')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 200)
  assert.match(ui.writes[0].rows[0].quantidade, /2 embalagens de 3,6 L; compra: 7,20 L/)
  await ui.fill('superficie', 'pintura'); await ui.fill('material', 'Tinta Acrílica')
  await ui.fill('rendimento-tinta', '40'); await ui.fill('material', 'Tinta Látex (PVA)')
  assert.equal(document.getElementById('rendimento-tinta').value, '')
  await ui.fill('superficie', 'piso')
  assert.equal(document.getElementById('volume-tinta'), null)
})

test('pintura: rendimento ausente bloqueia salvamento e mostra erro traduzido', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'pintura'); await ui.fill('material', 'Tinta Acrílica')
  await ui.fill('altura-1', '5'); await ui.fill('largura-1', '10')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter coverage/)
  assert.equal(document.getElementById('projeto-calculo'), null)
  assert.equal(ui.writes.length, 0)
})


test('contrapiso: traduz, invalida edição e salva sacos e custo da compra', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'contrapiso'); await ui.fill('material', 'Argamassa niveladora')
  await ui.fill('altura-1', '4'); await ui.fill('largura-1', '5')
  await ui.fill('espessura-camada', '1,5'); await ui.fill('consumo-camada', '17')
  await ui.fill('peso-saco', '20'); await ui.fill('preco-metro', '30')
  await ui.submit()
  assert.match(document.body.textContent, /Compra: 26 sacos/)
  await ui.fill('perda-camada', '10')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  assert.match(document.body.textContent, /Compra: 29 sacos/)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 29 bags/)
  assert.equal(document.getElementById('espessura-camada').value, '1,5')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 870)
  assert.match(ui.writes[0].rows[0].quantidade, /29 sacos de 20 kg; compra: 580,00 kg/)
})

test('reboco tradicional usa volume e limpa configurações ao trocar material', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'reboco'); await ui.fill('material', 'Gesso')
  await ui.fill('espessura-camada', '1'); await ui.fill('consumo-camada', '10')
  await ui.fill('material', 'Tradicional (Cimento e Areia)')
  assert.equal(document.getElementById('consumo-camada'), null)
  assert.equal(document.getElementById('espessura-camada').value, '')
  await ui.fill('altura-1', '1'); await ui.fill('largura-1', '1')
  await ui.fill('espessura-camada', '0,1'); await ui.fill('preco-metro', '100')
  await ui.submit()
  assert.match(document.body.textContent, /0,001/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Salvar Material na Obra')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 0.1)
  assert.match(ui.writes[0].rows[0].quantidade, /0,001 m³ estimados/)
})

test('camada exige espessura antes de permitir salvar, inclusive em inglês', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'contrapiso'); await ui.fill('material', 'Concreto Usinado')
  await ui.fill('altura-1', '4'); await ui.fill('largura-1', '5')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter a thickness/)
  assert.equal(document.getElementById('projeto-calculo'), null)
})


test('alvenaria: calcula unidades, traduz e salva premissas e custo', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'parede'); await ui.fill('material', 'Bloco de concreto')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('altura-bloco', '19'); await ui.fill('comprimento-bloco', '39')
  await ui.fill('junta-bloco', '10'); await ui.fill('preco-metro', '2')
  await ui.submit()
  assert.match(document.body.textContent, /150unidades estimadas/)
  await ui.fill('perda-alvenaria', '10')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /165estimated units/)
  assert.equal(document.getElementById('altura-bloco').value, '19')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 330)
  assert.match(ui.writes[0].rows[0].quantidade, /165 unidades estimadas/)
  assert.match(ui.writes[0].rows[0].quantidade, /face: 39 × 19 cm; junta horizontal e vertical: 10 mm; perda: 10%/)
})

test('alvenaria exige junta explícita e limpa campos ao trocar material', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'parede'); await ui.fill('material', 'Tijolo ecológico')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('altura-bloco', '20'); await ui.fill('comprimento-bloco', '40')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter the joint/)
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('junta-bloco', '0'); await ui.submit()
  assert.ok(document.getElementById('projeto-calculo'))
  await ui.fill('material', 'Drywall')
  assert.equal(document.getElementById('altura-bloco'), null)
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('material', 'Bloco cerâmico')
  assert.equal(document.getElementById('altura-bloco').value, '')
  assert.equal(document.getElementById('junta-bloco').value, '')
  assert.equal(document.getElementById('perda-alvenaria').value, '0')
})


test('impermeabilizante: calcula embalagens, traduz, invalida edição e salva premissas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'impermeabilizacao'); await ui.fill('material', 'Argamassa Polimérica')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('consumo-impermeabilizante', '3'); await ui.fill('conteudo-impermeabilizante', '18')
  await ui.fill('preco-metro', '100'); await ui.submit()
  assert.match(document.body.textContent, /Compra: 2 embalagens/)
  await ui.fill('perda-impermeabilizante', '10')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 3 containers/)
  assert.match(document.body.textContent, /Purchased quantity: 54.00 kg/)
  assert.equal(document.getElementById('consumo-impermeabilizante').value, '3')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 300)
  assert.match(ui.writes[0].rows[0].quantidade, /3 embalagens de 18 kg; compra: 54,00 kg; consumo total: 3 kg\/m²/)
})

test('impermeabilização: troca de unidade limpa consumo e preço; manta exige cobertura', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'impermeabilizacao'); await ui.fill('material', 'Manta Líquida')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('consumo-impermeabilizante', '3'); await ui.fill('conteudo-impermeabilizante', '18')
  await ui.fill('preco-metro', '100'); await ui.fill('unidade-impermeabilizante', 'L')
  assert.equal(document.getElementById('consumo-impermeabilizante').value, '')
  assert.equal(document.getElementById('conteudo-impermeabilizante').value, '')
  assert.equal(document.getElementById('preco-metro').value, '')
  await ui.fill('material', 'Manta Asfáltica')
  assert.equal(document.getElementById('consumo-impermeabilizante'), null)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter effective coverage/)
  await ui.fill('cobertura-rolo', '8'); await ui.fill('preco-metro', '100'); await ui.submit()
  assert.match(document.body.textContent, /Purchase: 2 rolls/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 200)
  assert.match(ui.writes[0].rows[0].quantidade, /2 rolos; cobertura útil por rolo: 8 m²/)
  assert.doesNotMatch(ui.writes[0].rows[0].quantidade, /embalagens de.* L/)
})


test('telhado: corrige área horizontal, traduz e salva compra com premissas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'telhado'); await ui.fill('material', 'Telha de Fibrocimento')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('medicao-telhado', 'horizontal'); await ui.fill('inclinacao-telhado', '75')
  await ui.fill('rendimento-telhado', '2'); await ui.fill('preco-metro', '50')
  await ui.submit()
  assert.match(document.body.textContent, /Área da cobertura sem perda: 15,00 m²/)
  assert.match(document.body.textContent, /Compra: 8 peças/)
  await ui.fill('perda-telhado', '10')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 9 units/)
  assert.equal(document.getElementById('inclinacao-telhado').value, '75')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 450)
  assert.match(ui.writes[0].rows[0].quantidade, /9 peças; medidas horizontais; inclinação: 75%/)
  assert.match(ui.writes[0].rows[0].quantidade, /cobertura útil comprada: 18,00 m²/)
})

test('telhado exige tipo de medição e limpa rendimento ao trocar unidade ou modo', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'telhado'); await ui.fill('material', 'Shingle')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Specify whether/)
  await ui.fill('medicao-telhado', 'horizontal'); await ui.fill('inclinacao-telhado', '75')
  await ui.fill('medicao-telhado', 'inclinada')
  assert.equal(document.getElementById('inclinacao-telhado'), null)
  await ui.fill('rendimento-telhado', '2'); await ui.fill('preco-metro', '50')
  await ui.fill('unidade-telhado', 'pacote')
  assert.equal(document.getElementById('rendimento-telhado').value, '')
  assert.equal(document.getElementById('preco-metro').value, '')
  await ui.fill('rendimento-telhado', '3'); await ui.submit()
  assert.match(document.body.textContent, /Purchase: 4 packs/)
  await ui.fill('tipo-rendimento-telhado', 'consumo')
  assert.equal(document.getElementById('rendimento-telhado').value, '')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('material', 'Telha Cerâmica (Barro)')
  assert.equal(document.getElementById('medicao-telhado').value, '')
  assert.equal(document.getElementById('unidade-telhado').value, 'peca')
})


test('forro: calcula peças, invalida ao editar, traduz e salva custo e premissas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'forro'); await ui.fill('material', 'Gesso acartonado (Drywall)')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('cobertura-forro', '2,88'); await ui.fill('preco-metro', '50')
  await ui.submit()
  assert.match(document.body.textContent, /Compra: 5 peças/)
  assert.match(document.body.textContent, /Cobertura útil comprada: 14,40 m²/)
  await ui.fill('perda-forro', '25')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 6 units/)
  assert.equal(document.getElementById('cobertura-forro').value, '2,88')
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 300)
  assert.match(ui.writes[0].rows[0].quantidade, /6 peças; área do forro: 12,00 m²/)
  assert.match(ui.writes[0].rows[0].quantidade, /cobertura útil comprada: 17,28 m²; uma camada/)
})

test('forro: pacote limpa preço e cobertura; validação e troca de material preservam coerência', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'forro'); await ui.fill('material', 'PVC')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('cobertura-forro', '1,2'); await ui.fill('preco-metro', '20')
  await ui.fill('unidade-forro', 'pacote')
  assert.equal(document.getElementById('cobertura-forro').value, '')
  assert.equal(document.getElementById('preco-metro').value, '')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter ceiling effective coverage/)
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('cobertura-forro', '6'); await ui.fill('preco-metro', '100'); await ui.submit()
  assert.match(document.body.textContent, /Purchase: 2 packs/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 200)
  assert.match(ui.writes[0].rows[0].quantidade, /2 pacotes/)
  await ui.fill('superficie', 'forro'); await ui.fill('material', 'PVC')
  await ui.fill('cobertura-forro', '6'); await ui.fill('material', 'Madeira')
  assert.equal(document.getElementById('cobertura-forro').value, '')
  assert.equal(document.getElementById('unidade-forro').value, 'peca')
  await ui.fill('superficie', 'piso')
  assert.equal(document.getElementById('cobertura-forro'), null)
})


test('laje maciça: calcula volume, traduz, invalida edição e salva como concreto', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'laje'); await ui.fill('material', 'Laje Maciça')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('espessura-laje', '10'); await ui.fill('preco-metro', '400')
  await ui.submit()
  assert.match(document.body.textContent, /1,200m³ de concreto estimados/)
  await ui.fill('perda-laje', '5')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Slab concrete — Solid slab/)
  assert.match(document.body.textContent, /1.260estimated m³ of concrete/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].nome, 'Concreto para laje — Laje Maciça')
  assert.equal(ui.writes[0].rows[0].preco_total, 504)
  assert.match(ui.writes[0].rows[0].quantidade, /espessura uniforme: 10 cm/)
})

test('laje EPS exige consumo, limpa ao trocar unidade e não salva volume como EPS', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'laje'); await ui.fill('material', 'EPS (Isopor)')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  assert.equal(document.getElementById('espessura-laje'), null)
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter the project concrete consumption/)
  await ui.fill('consumo-laje', '0,06'); await ui.fill('unidade-consumo-laje', 'L')
  assert.equal(document.getElementById('consumo-laje').value, '')
  await ui.fill('consumo-laje', '60'); await ui.fill('preco-metro', '400'); await ui.submit()
  assert.match(document.body.textContent, /0.720estimated m³ of concrete/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].nome, 'Concreto para laje — EPS (Isopor)')
  assert.equal(ui.writes[0].rows[0].preco_total, 288)
  assert.match(ui.writes[0].rows[0].quantidade, /60 L\/m²/)
  await ui.fill('superficie', 'laje'); await ui.fill('material', 'Laje Maciça')
  await ui.fill('espessura-laje', '10'); await ui.fill('material', 'Pré-moldada (treliçada)')
  assert.equal(document.getElementById('espessura-laje'), null)
  assert.equal(document.getElementById('consumo-laje').value, '')
})

test('massas: calcula, invalida edição, traduz e salva compra com premissas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'revestimento'); await ui.fill('material', 'Massa Corrida')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('valor-revestimento', '2'); await ui.fill('peso-revestimento', '20'); await ui.fill('preco-metro', '80')
  await ui.submit()
  assert.match(document.body.textContent, /24,00kg estimados/)
  await ui.fill('perda-revestimento', '10')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Purchase: 2 containers/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 160)
  assert.match(ui.writes[0].rows[0].quantidade, /2 embalagens de 20 kg/)
  assert.match(ui.writes[0].rows[0].quantidade, /consumo total: 2 kg\/m²/)
})

test('texturas: troca de unidade limpa coeficiente e material limpa embalagem', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'revestimento'); await ui.fill('material', 'Monocapa')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('valor-revestimento', '2'); await ui.fill('peso-revestimento', '30')
  await ui.fill('tipo-revestimento', 'consumo_espessura')
  assert.equal(document.getElementById('valor-revestimento').value, '')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.fill('valor-revestimento', '18'); await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter the coating thickness/)
  await ui.fill('espessura-revestimento', '1.5'); await ui.submit()
  assert.match(document.body.textContent, /Purchase: 11 containers/)
  await ui.fill('tipo-revestimento', 'rendimento_acabado')
  assert.equal(document.getElementById('espessura-revestimento'), null)
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.fill('valor-revestimento', '15'); await ui.submit()
  assert.match(document.body.textContent, /Purchase: 1 containers/)
  await ui.fill('material', 'Textura tradicional')
  assert.equal(document.getElementById('peso-revestimento').value, '')
  await ui.fill('material', 'Cerâmica/Azulejo')
  assert.equal(document.getElementById('tipo-revestimento'), null)
})

test('pastilhas: traduz placas, invalida edição e salva caixas e premissas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'revestimento'); await ui.fill('material', 'Pastilhas')
  assert.equal(document.getElementById('comprimento-peca'), null)
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await ui.fill('cobertura-placa', '0,09'); await ui.fill('cobertura-caixa', '1,5')
  await ui.fill('unidade-preco', 'caixa'); await ui.fill('preco-metro', '100'); await ui.submit()
  assert.match(document.body.textContent, /Estimativa: 147 placas\/telas/)
  assert.match(document.body.textContent, /Compra: 9 caixas/)
  await ui.fill('margem-perda', '0')
  assert.equal(document.getElementById('projeto-calculo'), null)
  await ui.submit()
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  assert.match(document.body.textContent, /Estimate: 134 mosaic sheets/)
  await ui.fill('projeto-calculo', '42')
  await act(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Save material to project')).click())
  assert.equal(ui.writes[0].rows[0].preco_total, 800)
  assert.match(ui.writes[0].rows[0].quantidade, /8 caixas; compra: 12,00 m²/)
  assert.match(ui.writes[0].rows[0].quantidade, /~134 placas\/telas/)
})
test('pastilhas: erro em inglês e troca de material limpam coberturas', async t => {
  const ui = await mount(t)
  await ui.fill('superficie', 'revestimento'); await ui.fill('material', 'Pastilhas')
  await ui.fill('altura-1', '3'); await ui.fill('largura-1', '4')
  await act(() => base['@/lib/locale-store'].setLocale('en'))
  await ui.fill('cobertura-placa', '0'); await ui.submit()
  assert.match(ui.notices.at(-1).props.children, /Enter sheet coverage greater than zero/)
  await ui.fill('cobertura-caixa', '1.5'); await ui.fill('material', 'Cerâmica/Azulejo')
  assert.equal(document.getElementById('cobertura-placa'), null)
  assert.equal(document.getElementById('cobertura-caixa').value, '')
  assert.ok(document.getElementById('comprimento-peca'))
  await ui.fill('material', 'Pastilhas')
  assert.equal(document.getElementById('cobertura-placa').value, '')
})
