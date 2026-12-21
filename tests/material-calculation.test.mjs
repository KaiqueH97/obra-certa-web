import assert from 'node:assert/strict'
import test from 'node:test'
import { loadTs } from './helpers/load-ts.mjs'

const money = loadTs(new URL('../lib/money.ts', import.meta.url))
const { parseMeasurement, calculateArea, calculateMaterial } = loadTs(new URL('../lib/material-calculation.ts', import.meta.url), { './money': money })
const input = overrides => ({ material: 'Porcelanato', superficie: 'piso', medidas: [{ altura: '3', largura: '4' }], comprimentoPiso: '', larguraPiso: '', precoUnitario: '', ...overrides })

test('medidas aceitam decimais completos com vírgula, ponto e espaços externos', () => {
  for (const text of ['3,50', '3.50', ' 3,50 ']) assert.equal(parseMeasurement(text), 3.5)
})

for (const text of ['', '0', '-3', '-0,5', '3abc', '3m', '1e3', 'Infinity', 'NaN', '1,2,3', '1.000,50', '3.', '0x10', '9'.repeat(400)]) {
  test(`recusa medida inválida: ${text.slice(0, 30) || 'vazia'}`, () => assert.equal(parseMeasurement(text), null))
}

test('valida cada área, soma medidas e impede duas negativas de produzir área positiva', () => {
  assert.equal(calculateArea([{ altura: '3,5', largura: '4' }, { altura: '2', largura: '1.5' }]).value, 17)
  assert.equal(calculateArea([{ altura: '-3', largura: '-4' }]).ok, false)
  assert.match(calculateArea([{ altura: '3', largura: '4' }, { altura: '2abc', largura: '1' }]).error, /Área 2/)
  assert.equal(calculateArea([]).ok, false)
})

test('recusa overflow, subfluxo e área que apareceria como zero', () => {
  for (const measure of ['9'.repeat(200), '0.' + '0'.repeat(200) + '1', '0.01']) {
    assert.equal(calculateArea([{ altura: measure, largura: measure }]).ok, false)
  }
  assert.equal(calculateArea([{ altura: '1', largura: '0.01' }]).value, 0.01)
})

test('mantém margem, converte cm para m e calcula custo por m², não por peça', () => {
  const result = calculateMaterial(input({ comprimentoPiso: '60,5', larguraPiso: '60.5', precoUnitario: '10,00' }))
  assert.equal(result.ok, true)
  assert.equal(result.value.area, '12,00')
  assert.equal(result.value.quantidade, '13,20')
  assert.equal(result.value.totalPecas, 37)
  assert.equal(result.value.precoTotalEstimado, 132)
})

for (const [length, width] of [['0', '60'], ['-1', '60'], ['60', ''], ['', '60'], ['60abc', '60'], ['1e3', '60'], ['0.' + '0'.repeat(200) + '1', '0.1'], ['9'.repeat(200), '9'.repeat(200)]]) {
  test(`peça inválida não produz estimativa salvável: ${length.slice(0, 15)}/${width.slice(0, 15)}`, () => {
    assert.equal(calculateMaterial(input({ comprimentoPiso: length, larguraPiso: width })).ok, false)
  })
}

test('peças são opcionais somente quando os dois campos estão vazios', () => {
  const result = calculateMaterial(input({ comprimentoPiso: ' ', larguraPiso: ' ' }))
  assert.equal(result.ok, true)
  assert.equal(result.value.totalPecas, undefined)
  assert.equal(result.value.precoTotalEstimado, 0)
})

test('preserva regras das superfícies de área e ignora dimensões de piso em outra superfície', () => {
  for (const superficie of ['piso']) {
    assert.equal(calculateMaterial(input({ superficie })).value.quantidade, '13,20')
  }
  for (const superficie of ['parede', 'revestimento']) {
    assert.equal(calculateMaterial(input({ superficie, comprimentoPiso: '0' })).value.quantidade, '12,00')
  }
  assert.equal(calculateMaterial(input({ superficie: '' })).ok, false)
})

test('validação financeira anterior permanece ativa', () => {
  assert.equal(calculateMaterial(input({ precoUnitario: '10abc' })).ok, false)
  assert.equal(calculateMaterial(input({ precoUnitario: '99.999.999,99' })).ok, false)
  assert.equal(calculateMaterial(input({ precoUnitario: '0,29', superficie: 'parede', medidas: [{ altura: '3,5', largura: '1' }] })).value.precoTotalEstimado, 1.02)
})

for (const [superficie, material] of [['piso', 'Cerâmica'], ['piso', 'Porcelanato'], ['revestimento', 'Cerâmica/Azulejo']]) {
  test(`compra por caixas e custo por unidade: ${superficie}/${material}`, () => {
    const params = input({ superficie, material, margemPerda: '10', coberturaCaixa: '2', precoUnitario: '10' })
    const areaPrice = calculateMaterial(params).value
    assert.equal(areaPrice.totalCaixas, 7)
    assert.equal(areaPrice.areaCompra, '14,00')
    assert.equal(areaPrice.precoTotalEstimado, 140)
    assert.equal(calculateMaterial({ ...params, unidadePreco: 'caixa' }).value.precoTotalEstimado, 70)
    assert.equal(calculateMaterial({ ...params, margemPerda: '0' }).value.totalCaixas, 6)
    assert.equal(calculateMaterial({ ...params, margemPerda: '12,5' }).value.quantidade, '13,50')
  })
}

test('caixas e peças não ganham unidade extra por ruído de ponto flutuante', () => {
  const result = calculateMaterial(input({ medidas: [{ altura: '1', largura: '1.1' }], margemPerda: '0', coberturaCaixa: '0.1', comprimentoPiso: '10', larguraPiso: '100' }))
  assert.equal(result.value.totalCaixas, 11)
  assert.equal(result.value.totalPecas, 11)
  assert.equal(calculateMaterial(input({ medidas: [{ altura: '1', largura: '1.100001' }], margemPerda: '0', coberturaCaixa: '0.1' })).value.totalCaixas, 12)
})

for (const patch of [{ margemPerda: '' }, { margemPerda: '-1' }, { margemPerda: '101' }, { margemPerda: '10abc' }, { coberturaCaixa: '0' }, { coberturaCaixa: 'abc' }, { coberturaCaixa: '0.' + '0'.repeat(200) + '1' }, { unidadePreco: 'caixa' }]) {
  test(`recusa configuração de compra inválida: ${JSON.stringify(patch)}`, () => {
    assert.equal(calculateMaterial(input(patch)).ok, false)
  })
}

test('epóxi usa kits e ignora peças e caixas cerâmicas', () => {
  const result = calculateMaterial(input({ material: 'Epóxi (Porcelanato Líquido)', epoxi: { tipo: 'total', consumo: '3', pesoKit: '10', espessura: '', perda: '0' }, comprimentoPiso: '60', larguraPiso: '60', coberturaCaixa: '2', unidadePreco: 'caixa' })).value
  assert.equal(result.totalPecas, undefined)
  assert.equal(result.totalCaixas, undefined)
})


test('cobertura grande ainda exige uma caixa, e custo por caixa mantém limite monetário', () => {
  assert.equal(calculateMaterial(input({ coberturaCaixa: '10000000000000' })).value.totalCaixas, 1)
  assert.equal(calculateMaterial(input({ coberturaCaixa: '2', unidadePreco: 'caixa', precoUnitario: '99.999.999,99' })).ok, false)
})


const paint = overrides => input({ superficie: 'pintura', material: 'Tinta Acrílica',
  medidas: [{ altura: '5', largura: '10' }], rendimentoEmbalagem: '40', litrosEmbalagem: '3,6',
  tipoRendimento: 'acabado', precoUnitario: '100', ...overrides })

test('pintura acabada ignora demãos e calcula litros e embalagens inteiras', () => {
  const result = calculateMaterial(paint({ demaos: '3' })).value
  assert.equal(result.quantidade, '4,50')
  assert.equal(result.totalEmbalagens, 2)
  assert.equal(result.litrosCompra, '7,20')
  assert.equal(result.precoTotalEstimado, 200)
  const coats = calculateMaterial(paint({ tipoRendimento: 'demao', demaos: '3' })).value
  assert.equal(coats.quantidade, '13,50')
  assert.equal(coats.totalEmbalagens, 4)
  assert.equal(coats.precoTotalEstimado, 400)
})

test('pintura respeita múltiplos exatos e preço vazio', () => {
  const result = calculateMaterial(paint({ medidas: [{ altura: '4', largura: '10' }], precoUnitario: '' })).value
  assert.equal(result.totalEmbalagens, 1)
  assert.equal(result.quantidade, '3,60')
  assert.equal(result.precoTotalEstimado, 0)
})

for (const patch of [{ rendimentoEmbalagem: '' }, { rendimentoEmbalagem: '-1' }, { rendimentoEmbalagem: '1abc' },
  { litrosEmbalagem: '0' }, { litrosEmbalagem: 'Infinity' }, { tipoRendimento: 'outro' },
  { tipoRendimento: 'demao', demaos: '0' }, { tipoRendimento: 'demao', demaos: '2.5' },
  { tipoRendimento: 'demao', demaos: '' }, { tipoRendimento: 'demao', demaos: '101' },
  { rendimentoEmbalagem: '0.' + '0'.repeat(200) + '1' }, { litrosEmbalagem: '9'.repeat(200) },
  { precoUnitario: '99.999.999,99' }]) {
  test(`pintura bloqueia configuração inválida: ${JSON.stringify(patch)}`, () => {
    assert.equal(calculateMaterial(paint(patch)).ok, false)
  })
}


const layerInput = overrides => input({ superficie: 'contrapiso', material: 'Concreto Usinado',
  medidas: [{ altura: '4', largura: '5' }], espessuraCm: '5', perdaCamada: '0', precoUnitario: '100', ...overrides })

test('camada calcula volume por espessura e custo por m³ sem assumir traço', () => {
  const result = calculateMaterial(layerInput({})).value
  assert.equal(result.quantidade, '1,000')
  assert.equal(result.unidade, 'm³ estimados')
  assert.equal(result.precoTotalEstimado, 100)
  assert.equal(result.totalSacos, undefined)
  assert.equal(calculateMaterial(layerInput({ perdaCamada: '12,5' })).value.quantidade, '1,125')
  assert.equal(calculateMaterial(layerInput({ superficie: 'reboco', material: 'Tradicional (Cimento e Areia)', espessuraCm: '1,5' })).value.quantidade, '0,300')
})

for (const [superficie, material] of [['contrapiso', 'Argamassa niveladora'], ['contrapiso', 'Argamassa Autonivelante'], ['reboco', 'Monocapa'], ['reboco', 'Gesso']]) {
  test(`sacos por consumo específico: ${superficie}/${material}`, () => {
    const params = layerInput({ superficie, material, espessuraCm: '1,5', consumoCamada: '17', pesoSaco: '20', precoUnitario: '30' })
    const result = calculateMaterial(params).value
    assert.equal(result.quantidade, '510,00')
    assert.equal(result.volumeCamada, '0,300')
    assert.equal(result.totalSacos, 26)
    assert.equal(result.pesoCompra, '520,00')
    assert.equal(result.precoTotalEstimado, 780)
    assert.equal(calculateMaterial({ ...params, perdaCamada: '10' }).value.totalSacos, 29)
    assert.equal(calculateMaterial({ ...params, consumoCamada: '20' }).value.totalSacos, 30)
  })
}

for (const patch of [{ espessuraCm: '' }, { espessuraCm: '0' }, { espessuraCm: '-1' },
  { espessuraCm: '1mm' }, { espessuraCm: '9'.repeat(200) }, { espessuraCm: '0.00001' },
  { perdaCamada: '101' }, { perdaCamada: '-1' }, { perdaCamada: '' },
  { material: 'Gesso', superficie: 'reboco', consumoCamada: '', pesoSaco: '20' },
  { material: 'Argamassa niveladora', consumoCamada: '17', pesoSaco: '0' },
  { material: 'Argamassa niveladora', consumoCamada: '9'.repeat(200), pesoSaco: '20' }]) {
  test(`camada rejeita entradas inválidas: ${JSON.stringify(patch)}`, () => {
    assert.equal(calculateMaterial(layerInput(patch)).ok, false)
  })
}

test('camada preserva precisão de milésimos e permite custo vazio', () => {
  const result = calculateMaterial(layerInput({ medidas: [{ altura: '1', largura: '1' }], espessuraCm: '0,1', precoUnitario: '' })).value
  assert.equal(result.quantidade, '0,001')
  assert.equal(result.precoTotalEstimado, 0)
})


const masonryInput = overrides => input({ superficie: 'parede', material: 'Bloco de concreto',
  alturaBloco: '19', comprimentoBloco: '39', juntaMm: '10', perdaAlvenaria: '0', precoUnitario: '2', ...overrides })

for (const material of ['Bloco de concreto', 'Bloco cerâmico', 'Tijolo ecológico', 'Tijolinho maciço']) {
  test(`alvenaria usa face e junta com conversão de mm para cm: ${material}`, () => {
    const result = calculateMaterial(masonryInput({ material })).value
    assert.equal(result.quantidade, '150')
    assert.equal(result.unidade, 'unidades estimadas')
    assert.equal(result.precoTotalEstimado, 300)
    const loss = calculateMaterial(masonryInput({ material, perdaAlvenaria: '10' })).value
    assert.equal(loss.quantidade, '165')
    assert.equal(loss.precoTotalEstimado, 330)
  })
}

test('alvenaria arredonda apenas o total e admite dimensões modulares com junta zero', () => {
  assert.equal(calculateMaterial(masonryInput({ alturaBloco: '20', comprimentoBloco: '40', juntaMm: '0' })).value.quantidade, '150')
  assert.equal(calculateMaterial(masonryInput({ perdaAlvenaria: '5' })).value.quantidade, '158')
  assert.equal(calculateMaterial(masonryInput({ alturaBloco: '19,5', comprimentoBloco: '39.5', juntaMm: '5', precoUnitario: '' })).value.precoTotalEstimado, 0)
  assert.equal(calculateMaterial(masonryInput({ medidas: [{ altura: '3', largura: '4.000001' }] })).value.quantidade, '151')
})

for (const patch of [{ alturaBloco: '' }, { alturaBloco: '0' }, { comprimentoBloco: '-1' },
  { comprimentoBloco: '39cm' }, { juntaMm: '' }, { juntaMm: '-1' }, { juntaMm: '1e2' },
  { perdaAlvenaria: '101' }, { perdaAlvenaria: '-1' }, { perdaAlvenaria: '' },
  { alturaBloco: '9'.repeat(200), comprimentoBloco: '9'.repeat(200) },
  { alturaBloco: '0.' + '0'.repeat(200) + '1', comprimentoBloco: '0.' + '0'.repeat(200) + '1', juntaMm: '0' },
  { precoUnitario: '99.999.999,99' }]) {
  test(`alvenaria rejeita entrada inválida: ${JSON.stringify(patch)}`, () => {
    assert.equal(calculateMaterial(masonryInput(patch)).ok, false)
  })
}

test('drywall e placa cimentícia não reutilizam dimensões de blocos como chapas', () => {
  for (const material of ['Drywall', 'Placa Cimentícia']) {
    const result = calculateMaterial(masonryInput({ material }))
    assert.equal(result.ok, false)
    assert.match(result.error, /Selecione um ou dois lados/)
  }
})


const waterproofInput = (config = {}, overrides = {}) => input({ superficie: 'impermeabilizacao', material: 'Manta Líquida', precoUnitario: '100',
  impermeabilizacao: { coberturaRolo: '', consumo: '3', unidade: 'kg', conteudo: '18', perda: '0', ...config }, ...overrides })

for (const material of ['Manta Líquida', 'Argamassa Polimérica', 'Emulsão Asfáltica']) {
  test(`impermeabilização usa consumo total sem multiplicar demãos: ${material}`, () => {
    const result = calculateMaterial(waterproofInput({}, { material, demaos: '3' })).value
    assert.equal(result.quantidade, '36,00')
    assert.equal(result.impermeabilizacao.embalagens, 2)
    assert.equal(result.impermeabilizacao.quantidadeCompra, '36,00')
    assert.equal(result.precoTotalEstimado, 200)
    const loss = calculateMaterial(waterproofInput({ perda: '10' }, { material })).value
    assert.equal(loss.quantidade, '39,60')
    assert.equal(loss.impermeabilizacao.embalagens, 3)
    assert.equal(loss.impermeabilizacao.quantidadeCompra, '54,00')
  })
}

test('impermeabilizante em litros usa a unidade sem conversão de densidade', () => {
  const result = calculateMaterial(waterproofInput({ unidade: 'L', consumo: '0,5', conteudo: '5' })).value
  assert.equal(result.quantidade, '6,00')
  assert.equal(result.unidade, 'L estimados')
  assert.equal(result.impermeabilizacao.quantidadeCompra, '10,00')
  assert.equal(result.precoTotalEstimado, 200)
})

test('manta calcula rolos pela cobertura útil, sem margem implícita de 10%', () => {
  const params = waterproofInput({ coberturaRolo: '8', consumo: '', conteudo: '' }, { material: 'Manta Asfáltica' })
  const result = calculateMaterial(params).value
  assert.equal(result.quantidade, '12,00')
  assert.equal(result.impermeabilizacao.embalagens, 2)
  assert.equal(result.impermeabilizacao.quantidadeCompra, '16,00')
  assert.equal(result.precoTotalEstimado, 200)
  const exact = calculateMaterial({ ...params, medidas: [{ altura: '4', largura: '4' }], precoUnitario: '' }).value
  assert.equal(exact.impermeabilizacao.embalagens, 2)
  assert.equal(exact.precoTotalEstimado, 0)
})

for (const config of [{ consumo: '' }, { consumo: '-1' }, { consumo: '3kg' }, { conteudo: '0' }, { conteudo: 'NaN' },
  { unidade: 'm²' }, { perda: '' }, { perda: '-1' }, { perda: '101' },
  { conteudo: '0.' + '0'.repeat(200) + '1' }, { consumo: '9'.repeat(200) }]) {
  test(`impermeabilizante bloqueia configuração inválida: ${JSON.stringify(config)}`, () => {
    assert.equal(calculateMaterial(waterproofInput(config)).ok, false)
  })
}

test('manta exige cobertura útil e aplica limites monetários', () => {
  assert.equal(calculateMaterial(waterproofInput({}, { material: 'Manta Asfáltica' })).ok, false)
  assert.equal(calculateMaterial(waterproofInput({ coberturaRolo: '0' }, { material: 'Manta Asfáltica' })).ok, false)
  assert.equal(calculateMaterial(waterproofInput({ coberturaRolo: '8' }, { material: 'Manta Asfáltica', precoUnitario: '99.999.999,99' })).ok, false)
  assert.equal(calculateMaterial(waterproofInput({}, { impermeabilizacao: undefined })).ok, false)
})


const roofInput = (config = {}, overrides = {}) => input({ superficie: 'telhado', material: 'Telha de Fibrocimento', precoUnitario: '50',
  telhado: { medicao: 'horizontal', inclinacao: '75', tipoRendimento: 'cobertura', rendimento: '2', unidadeCompra: 'peca', perda: '0', ...config }, ...overrides })

test('telhado horizontal aplica inclinação percentual antes da margem e da compra', () => {
  const result = calculateMaterial(roofInput()).value
  assert.equal(result.area, '12,00')
  assert.equal(result.quantidade, '15,00')
  assert.equal(result.telhado.areaCobertura, '15,00')
  assert.equal(result.telhado.unidades, 8)
  assert.equal(result.telhado.coberturaCompra, '16,00')
  assert.equal(result.precoTotalEstimado, 400)
  const loss = calculateMaterial(roofInput({ perda: '10' })).value
  assert.equal(loss.quantidade, '16,50')
  assert.equal(loss.telhado.unidades, 9)
  assert.equal(loss.precoTotalEstimado, 450)
})

test('medição inclinada não aplica inclinação novamente; zero horizontal é aceito', () => {
  assert.equal(calculateMaterial(roofInput({ medicao: 'inclinada', inclinacao: '75' })).value.quantidade, '12,00')
  assert.equal(calculateMaterial(roofInput({ inclinacao: '0' })).value.quantidade, '12,00')
  assert.equal(calculateMaterial(roofInput({ inclinacao: '30,5' })).ok, true)
})

test('telhado admite consumo por m², pacotes e arredonda apenas compra total', () => {
  const result = calculateMaterial(roofInput({ medicao: 'inclinada', tipoRendimento: 'consumo', rendimento: '16', unidadeCompra: 'peca' })).value
  assert.equal(result.telhado.unidades, 192)
  assert.equal(result.telhado.coberturaCompra, '12,00')
  const packs = calculateMaterial(roofInput({ medicao: 'inclinada', rendimento: '3', unidadeCompra: 'pacote' }, { material: 'Shingle', precoUnitario: '' })).value
  assert.equal(packs.telhado.unidades, 4)
  assert.equal(packs.precoTotalEstimado, 0)
  assert.match(packs.telhado.detalhes, /4 pacotes/)
  const above = calculateMaterial(roofInput({ medicao: 'inclinada', rendimento: '3' }, { medidas: [{ altura: '3', largura: '4.000001' }] })).value
  assert.equal(above.telhado.unidades, 5)
})

for (const config of [{ medicao: '' }, { medicao: 'outro' }, { inclinacao: '' }, { inclinacao: '-1' }, { inclinacao: '30%' },
  { tipoRendimento: 'outro' }, { unidadeCompra: 'm2' }, { rendimento: '' }, { rendimento: '0' }, { rendimento: '-1' },
  { perda: '' }, { perda: '-1' }, { perda: '101' }, { inclinacao: '9'.repeat(200) },
  { rendimento: '0.' + '0'.repeat(200) + '1' }, { tipoRendimento: 'consumo', rendimento: '0.' + '0'.repeat(200) + '1' }]) {
  test(`telhado bloqueia configuração inválida: ${JSON.stringify(config)}`, () => {
    assert.equal(calculateMaterial(roofInput(config)).ok, false)
  })
}

test('telhado exige configuração e limita valor monetário', () => {
  assert.equal(calculateMaterial(roofInput({}, { telhado: undefined })).ok, false)
  assert.equal(calculateMaterial(roofInput({}, { precoUnitario: '99.999.999,99' })).ok, false)
})


const ceilingInput = (config = {}, overrides = {}) => input({ superficie: 'forro', material: 'Gesso acartonado (Drywall)', precoUnitario: '50',
  forro: { unidadeCompra: 'peca', cobertura: '2,88', perda: '0', ...config }, ...overrides })

for (const material of ['Gesso acartonado (Drywall)', 'Gesso em placas', 'PVC', 'Madeira', 'Metálico', 'Fibra Mineral (Acústico)']) {
  test(`forro compra peças inteiras pela cobertura informada: ${material}`, () => {
    const result = calculateMaterial(ceilingInput({}, { material })).value
    assert.equal(result.quantidade, '12,00')
    assert.equal(result.forro.unidades, 5)
    assert.equal(result.forro.coberturaCompra, '14,40')
    assert.equal(result.precoTotalEstimado, 250)
    const loss = calculateMaterial(ceilingInput({ perda: '25' }, { material })).value
    assert.equal(loss.quantidade, '15,00')
    assert.equal(loss.forro.unidades, 6)
    assert.equal(loss.precoTotalEstimado, 300)
  })
}

test('forro: pacote usa cobertura total; múltiplos exatos não ganham outra unidade', () => {
  const result = calculateMaterial(ceilingInput({ unidadeCompra: 'pacote', cobertura: '6' })).value
  assert.equal(result.forro.unidades, 2)
  assert.equal(result.forro.coberturaCompra, '12,00')
  assert.equal(result.precoTotalEstimado, 100)
  assert.match(result.forro.detalhes, /2 pacotes/)
  assert.equal(calculateMaterial(ceilingInput({ cobertura: '1.2' })).value.forro.unidades, 10)
  assert.equal(calculateMaterial(ceilingInput({ cobertura: '1.2' }, { medidas: [{ altura: '3', largura: '4.000001' }] })).value.forro.unidades, 11)
  assert.equal(calculateMaterial(ceilingInput({}, { precoUnitario: '' })).value.precoTotalEstimado, 0)
})

for (const config of [{ cobertura: '' }, { cobertura: '0' }, { cobertura: '-1' }, { cobertura: '2m2' },
  { unidadeCompra: 'm2' }, { perda: '' }, { perda: '101' }, { perda: '-1' },
  { cobertura: '0.' + '0'.repeat(200) + '1' }, { cobertura: '9'.repeat(200) }]) {
  test(`forro bloqueia configuração inválida: ${JSON.stringify(config)}`, () => {
    assert.equal(calculateMaterial(ceilingInput(config)).ok, false)
  })
}

test('forro exige configuração, mantém limite monetário e isola outras famílias', () => {
  assert.equal(calculateMaterial(ceilingInput({}, { forro: undefined })).ok, false)
  assert.equal(calculateMaterial(ceilingInput({}, { precoUnitario: '99.999.999,99' })).ok, false)
  const floor = calculateMaterial(ceilingInput({}, { superficie: 'piso', material: 'Cerâmica' })).value
  assert.equal(floor.forro, undefined)
  assert.equal(floor.quantidade, '13,20')
})


const slabInput = (config = {}, overrides = {}) => input({ superficie: 'laje', material: 'Laje Maciça', precoUnitario: '400',
  laje: { espessura: '10', consumo: '', unidadeConsumo: 'm3', perda: '0', ...config }, ...overrides })

test('laje maciça usa espessura uniforme e preço por m³, sem 10% automático', () => {
  const result = calculateMaterial(slabInput()).value
  assert.equal(result.quantidade, '1,200')
  assert.equal(result.laje.volumeSemPerda, '1,200')
  assert.equal(result.laje.nome, 'Concreto para laje — Laje Maciça')
  assert.equal(result.precoTotalEstimado, 480)
  const loss = calculateMaterial(slabInput({ perda: '5' })).value
  assert.equal(loss.quantidade, '1,260')
  assert.equal(loss.precoTotalEstimado, 504)
})

for (const material of ['Concreto armado', 'Lajota cerâmica', 'Pré-moldada (treliçada)', 'EPS (Isopor)']) {
  test(`laje ${material} exige coeficiente do projeto e não usa espessura total`, () => {
    assert.equal(calculateMaterial(slabInput({}, { material })).ok, false)
    const m3 = calculateMaterial(slabInput({ consumo: '0,06', espessura: '100' }, { material })).value
    const litres = calculateMaterial(slabInput({ consumo: '60', unidadeConsumo: 'L' }, { material })).value
    assert.equal(m3.quantidade, '0,720')
    assert.equal(litres.quantidade, m3.quantidade)
    assert.equal(m3.precoTotalEstimado, 288)
    assert.equal(m3.laje.nome, `Concreto para laje — ${material}`)
  })
}

for (const config of [{ espessura: '' }, { espessura: '0' }, { espessura: '-1' }, { espessura: '10cm' },
  { perda: '' }, { perda: '-1' }, { perda: '101' }, { espessura: '9'.repeat(200) }, { espessura: '0.00001' }]) {
  test(`laje maciça bloqueia configuração inválida: ${JSON.stringify(config)}`, () => {
    assert.equal(calculateMaterial(slabInput(config)).ok, false)
  })
}

test('laje: consumo inválido, configuração ausente e limite monetário são recusados', () => {
  for (const config of [{ consumo: '0' }, { consumo: '-1' }, { consumo: '60L' }, { consumo: '1', unidadeConsumo: 'kg' }, { consumo: '9'.repeat(200) }]) {
    assert.equal(calculateMaterial(slabInput(config, { material: 'EPS (Isopor)' })).ok, false)
  }
  assert.equal(calculateMaterial(slabInput({}, { laje: undefined })).ok, false)
  assert.equal(calculateMaterial(slabInput({}, { precoUnitario: '99.999.999,99' })).ok, false)
  assert.equal(calculateMaterial(slabInput({}, { precoUnitario: '' })).value.precoTotalEstimado, 0)
})

test('laje preserva volume mínimo representável de 0,001 m³', () => {
  const result = calculateMaterial(slabInput({ espessura: '0,1' }, { medidas: [{ altura: '1', largura: '1' }] })).value
  assert.equal(result.quantidade, '0,001')
  assert.equal(result.precoTotalEstimado, 0.4)
})

const coatingInput = overrides => input({ superficie: 'revestimento', material: 'Massa Corrida', precoUnitario: '80',
  revestimento: { tipo: 'consumo_total', valor: '2', pesoEmbalagem: '20', espessura: '', perda: '0', ...overrides } })

for (const material of ['Massa Corrida', 'Textura tradicional', 'Textura Projetada', 'Monocapa']) {
  test(`revestimento ${material}: compra embalagens inteiras e aplica perda uma vez`, () => {
    const result = calculateMaterial({ ...coatingInput({ perda: '10' }), material })
    assert.equal(result.ok, true)
    assert.equal(result.value.quantidade, '26,40')
    assert.equal(result.value.revestimento.embalagens, 2)
    assert.equal(result.value.revestimento.pesoCompra, '40,00')
    assert.equal(result.value.precoTotalEstimado, 160)
    assert.match(result.value.revestimento.detalhes, /consumo total: 2 kg\/m²/)
  })
}
test('revestimento: rendimento acabado já inclui todas as demãos', () => {
  const result = calculateMaterial(coatingInput({ tipo: 'rendimento_acabado', valor: '15' }))
  assert.equal(result.value.quantidade, '16,00')
  assert.equal(result.value.revestimento.embalagens, 1)
  assert.equal(result.value.precoTotalEstimado, 80)
})
test('revestimento: consumo por cm usa espessura total e aceita vírgula', () => {
  const result = calculateMaterial(coatingInput({ tipo: 'consumo_espessura', valor: '18', espessura: '1,5', pesoEmbalagem: '30' }))
  assert.equal(result.value.quantidade, '324,00')
  assert.equal(result.value.revestimento.embalagens, 11)
  assert.equal(result.value.precoTotalEstimado, 880)
  assert.match(result.value.revestimento.detalhes, /espessura: 1,5 cm/)
})
for (const config of [{ valor: '' }, { valor: '0' }, { valor: '2kg' }, { pesoEmbalagem: '0' }, { perda: '-1' }, { perda: '101' }, { tipo: 'invalido' }, { tipo: 'consumo_espessura', espessura: '' }, { valor: '9'.repeat(400) }, { valor: '0.0000001' }, { pesoEmbalagem: '0.0000000000000001' }]) {
  test(`revestimento recusa configuração inválida ${JSON.stringify(config).slice(0,80)}`, () => {
    assert.equal(calculateMaterial(coatingInput(config)).ok, false)
  })
}
test('revestimento exige configuração e não interfere em cerâmicas', () => {
  assert.equal(calculateMaterial({ ...coatingInput(), revestimento: undefined }).ok, false)
  const ceramic = calculateMaterial({ ...coatingInput(), material: 'Cerâmica/Azulejo' })
  assert.equal(ceramic.ok, true)
  assert.equal(ceramic.value.revestimento, undefined)
})

const mosaicInput = overrides => input({ superficie: 'revestimento', material: 'Pastilhas', margemPerda: '10', coberturaPlaca: '0,09', coberturaCaixa: '1,5', precoUnitario: '100', unidadePreco: 'caixa', ...overrides })
test('pastilhas: separa placas necessárias de caixas compradas e calcula custo', () => {
  const result = calculateMaterial(mosaicInput())
  assert.equal(result.ok, true)
  assert.equal(result.value.quantidade, '13,20')
  assert.equal(result.value.pastilhas.placas, 147)
  assert.equal(result.value.totalCaixas, 9)
  assert.equal(result.value.areaCompra, '13,50')
  assert.equal(result.value.totalPecas, undefined)
  assert.equal(result.value.precoTotalEstimado, 900)
  assert.match(result.value.pastilhas.detalhes, /cobertura por placa\/tela: 0,09 m²/)
  assert.equal(calculateMaterial(mosaicInput({ unidadePreco: 'm2' })).value.precoTotalEstimado, 1350)
})
test('pastilhas: cobertura opcional permite área sem inventar placas ou caixas', () => {
  const result = calculateMaterial(mosaicInput({ coberturaPlaca: '', coberturaCaixa: '', unidadePreco: 'm2', margemPerda: '0' }))
  assert.equal(result.value.quantidade, '12,00')
  assert.equal(result.value.pastilhas.placas, undefined)
  assert.equal(result.value.totalCaixas, undefined)
  assert.equal(result.value.precoTotalEstimado, 1200)
})
for (const config of [{ coberturaPlaca: '0' }, { coberturaPlaca: '-1' }, { coberturaPlaca: '1m²' }, { coberturaPlaca: '0.00000000000000001' }, { coberturaCaixa: '0' }, { coberturaCaixa: '' }, { margemPerda: '101' }]) {
  test(`pastilhas rejeitam ${JSON.stringify(config)}`, () => assert.equal(calculateMaterial(mosaicInput(config)).ok, false))
}
test('pastilhas: dimensões antigas de peças são ignoradas e arredondamento exato não adiciona placa', () => {
  const result = calculateMaterial(mosaicInput({ margemPerda: '0', coberturaPlaca: '0.1', comprimentoPiso: '2', larguraPiso: '2' }))
  assert.equal(result.value.pastilhas.placas, 120)
  assert.equal(calculateMaterial(input({ coberturaPlaca: '0' })).ok, true)
})

const laminateInput = overrides => input({ material: 'Laminado', margemPerda: '7', coberturaCaixa: '2,5', unidadePreco: 'caixa', precoUnitario: '100', ...overrides })
test('laminado: perda ajustável, caixas inteiras e preço pela compra', () => {
  const result = calculateMaterial(laminateInput())
  assert.equal(result.ok, true)
  assert.equal(result.value.quantidade, '12,84')
  assert.equal(result.value.unidade, 'm² (perda de 7%)')
  assert.equal(result.value.totalCaixas, 6)
  assert.equal(result.value.areaCompra, '15,00')
  assert.equal(result.value.precoTotalEstimado, 600)
  assert.match(result.value.laminado.detalhes, /perda: 7%; cobertura por caixa: 2,5 m²/)
  assert.equal(calculateMaterial(laminateInput({ unidadePreco: 'm2' })).value.precoTotalEstimado, 1500)
})
test('laminado: sem embalagem estima área e não inventa quantidade de réguas', () => {
  const result = calculateMaterial(laminateInput({ coberturaCaixa: '', unidadePreco: 'm2', margemPerda: '0', comprimentoPiso: '134', larguraPiso: '18.7' }))
  assert.equal(result.value.quantidade, '12,00')
  assert.equal(result.value.totalCaixas, undefined)
  assert.equal(result.value.totalPecas, undefined)
  assert.equal(result.value.precoTotalEstimado, 1200)
  assert.match(result.value.laminado.detalhes, /sem caixas/)
})
test('laminado: arredonda apenas a compra e preserva precisão da cobertura', () => {
  const result = calculateMaterial(laminateInput({ medidas: [{ altura: '2', largura: '2.5' }], margemPerda: '0' }))
  assert.equal(result.value.totalCaixas, 2)
  const precise = calculateMaterial(laminateInput({ coberturaCaixa: '2.2552' }))
  assert.equal(precise.value.totalCaixas, 6)
  assert.match(precise.value.laminado.detalhes, /2,2552 m²/)
})
for (const config of [{ margemPerda: '-1' }, { margemPerda: '101' }, { margemPerda: '' }, { coberturaCaixa: '' }, { coberturaCaixa: '0' }, { coberturaCaixa: '2m²' }, { coberturaCaixa: '0.00000000000000001' }, { precoUnitario: 'abc' }]) {
  test(`laminado recusa ${JSON.stringify(config)}`, () => assert.equal(calculateMaterial(laminateInput(config)).ok, false))
}
test('laminado não altera vinílico ou cerâmica nem aplica regra fora de piso', () => {
  for (const config of [{ material: 'Vinílico', pisoFlexivel: { formato: 'caixa', cobertura: '2', perda: '0' } }, { material: 'Cerâmica' }, { superficie: 'parede', material: 'Laminado' }]) {
    assert.equal(calculateMaterial(input(config)).value.laminado, undefined)
  }
})

const wallBoardInput = overrides => input({ superficie: 'parede', material: 'Drywall', precoUnitario: '50',
  chapasParede: { faces: '2', camadas: '1', cobertura: '2,88', perda: '0', ...overrides } })
for (const material of ['Drywall', 'Placa Cimentícia']) {
  test(`chapas de parede ${material}: multiplica lados, arredonda compra e calcula custo`, () => {
    const result = calculateMaterial({ ...wallBoardInput(), material })
    assert.equal(result.ok, true)
    assert.equal(result.value.quantidade, '9')
    assert.equal(result.value.unidade, 'chapas')
    assert.equal(result.value.area, '12,00')
    assert.equal(result.value.chapasParede.areaChapas, '24,00')
    assert.equal(result.value.chapasParede.areaCompra, '25,92')
    assert.equal(result.value.chapasParede.nome, `Chapas para parede — ${material}`)
    assert.equal(result.value.precoTotalEstimado, 450)
  })
}
test('chapas: camadas e perda são aplicadas uma vez; um lado não duplica área', () => {
  const result = calculateMaterial(wallBoardInput({ camadas: '2', perda: '10' }))
  assert.equal(result.value.chapasParede.areaChapas, '52,80')
  assert.equal(result.value.quantidade, '19')
  assert.equal(result.value.precoTotalEstimado, 950)
  assert.match(result.value.chapasParede.detalhes, /lados: 2; camadas por lado: 2/)
  const single = calculateMaterial(wallBoardInput({ faces: '1', cobertura: '3' }))
  assert.equal(single.value.quantidade, '4')
  assert.equal(single.value.precoTotalEstimado, 200)
})
test('chapas: soma paredes antes de aplicar faces e aceita preço vazio', () => {
  const result = calculateMaterial({ ...wallBoardInput({ cobertura: '3' }), precoUnitario: '', medidas: [{ altura: '3', largura: '4' }, { altura: '2', largura: '3' }] })
  assert.equal(result.value.quantidade, '12')
  assert.equal(result.value.precoTotalEstimado, 0)
  assert.equal(result.value.area, '18,00')
})
for (const config of [{ faces: '' }, { faces: '3' }, { camadas: '' }, { camadas: '0' }, { camadas: '1.5' }, { camadas: '11' }, { cobertura: '' }, { cobertura: '0' }, { cobertura: '2m²' }, { cobertura: '0.00000000000000001' }, { cobertura: '9'.repeat(400) }, { perda: '-1' }, { perda: '101' }]) {
  test(`chapas recusam ${JSON.stringify(config).slice(0, 80)}`, () => assert.equal(calculateMaterial(wallBoardInput(config)).ok, false))
}
test('chapas: configuração obrigatória, limite financeiro e isolamento de outras superfícies', () => {
  assert.equal(calculateMaterial({ ...wallBoardInput(), chapasParede: undefined }).ok, false)
  assert.equal(calculateMaterial({ ...wallBoardInput(), precoUnitario: '99.999.999,99' }).ok, false)
  assert.equal(calculateMaterial(input({ material: 'Cerâmica' })).value.chapasParede, undefined)
  const ceiling = calculateMaterial(input({ superficie: 'forro', material: 'Gesso acartonado (Drywall)', forro: { unidadeCompra: 'peca', cobertura: '3', perda: '0' } }))
  assert.equal(ceiling.ok, true)
  assert.equal(ceiling.value.chapasParede, undefined)
})

const flexibleInput = overrides => input({ material: 'Vinílico', precoUnitario: '100',
  pisoFlexivel: { formato: 'caixa', cobertura: '2.5', perda: '10', largura: '2', larguraUtil: '2', sobraCm: '0', ...overrides } })
for (const material of ['Vinílico', 'Emborrachado']) {
  test(`${material}: caixas com perda e preço por caixa`, () => {
    const result = calculateMaterial({ ...flexibleInput(), material })
    assert.equal(result.ok, true)
    assert.equal(result.value.quantidade, '6')
    assert.equal(result.value.unidade, 'caixas')
    assert.equal(result.value.pisoFlexivel.areaCompra, '15,00')
    assert.equal(result.value.precoTotalEstimado, 600)
  })
}
test('manta: largura obriga faixas inteiras, não usa área dividida pela largura', () => {
  const result = calculateMaterial({ ...flexibleInput({ formato: 'manta', sobraCm: '10' }), medidas: [{ altura: '3', largura: '5' }] })
  assert.equal(result.value.quantidade, '9,30')
  assert.equal(result.value.precoTotalEstimado, 930)
  assert.equal(result.value.pisoFlexivel.areaCompra, '18,60')
  assert.equal(result.value.pisoFlexivel.cortes.length, 1)
  assert.equal(result.value.pisoFlexivel.cortes[0].faixas, 3)
  assert.equal(result.value.pisoFlexivel.cortes[0].comprimento, '3,10')
  assert.match(result.value.pisoFlexivel.detalhes, /3 faixas de 3,10 m/)
})
test('manta: largura útil, orientação e múltiplos retângulos alteram compra', () => {
  const trimmed = calculateMaterial(flexibleInput({ formato: 'manta', larguraUtil: '1.9' }))
  assert.equal(trimmed.value.quantidade, '9,00')
  const rotated = calculateMaterial({ ...flexibleInput({ formato: 'manta' }), medidas: [{ altura: '4', largura: '3' }] })
  assert.equal(rotated.value.quantidade, '8,00')
  const multiple = calculateMaterial({ ...flexibleInput({ formato: 'manta' }), medidas: [{ altura: '3', largura: '1' }, { altura: '3', largura: '1' }] })
  assert.equal(multiple.value.quantidade, '6,00') // não encaixa as duas áreas numa única faixa
})
test('manta arredonda cada faixa ao centímetro sem acrescentar margem percentual oculta', () => {
  const result = calculateMaterial({ ...flexibleInput({ formato: 'manta', perda: '99' }), medidas: [{ altura: '3.001', largura: '4' }] })
  assert.equal(result.value.quantidade, '6,02')
  assert.equal(result.value.precoTotalEstimado, 602)
  assert.equal(calculateMaterial(flexibleInput({ formato: 'manta' })).value.quantidade, '6,00')
})
for (const config of [{ formato: '' }, { formato: 'rolo' }, { cobertura: '0' }, { perda: '101' }, { cobertura: '0.000000000000000001' }, { formato: 'manta', larguraUtil: '3' }, { formato: 'manta', largura: '0' }, { formato: 'manta', larguraUtil: '0.000000000000000001' }, { formato: 'manta', sobraCm: '' }, { formato: 'manta', sobraCm: '-1' }, { formato: 'manta', sobraCm: '1001' }]) {
  test(`piso flexível rejeita ${JSON.stringify(config)}`, () => assert.equal(calculateMaterial(flexibleInput(config)).ok, false))
}
test('piso flexível exige formato e preserva validação financeira', () => {
  assert.equal(calculateMaterial({ ...flexibleInput(), pisoFlexivel: undefined }).ok, false)
  assert.equal(calculateMaterial({ ...flexibleInput(), precoUnitario: '99.999.999,99' }).ok, false)
  assert.equal(calculateMaterial(input()).value.pisoFlexivel, undefined)
})

const mineralInput = overrides => input({ material: 'Cimentício', precoUnitario: '50',
  pisoMineral: { formato: 'peca', cobertura: '0.36', espessura: '5', perda: '10', ...overrides } })
for (const material of ['Cimentício', 'Pedras Naturais']) {
  test(`${material}: compra peças inteiras e usa preço por peça`, () => {
    const result = calculateMaterial({ ...mineralInput(), material })
    assert.equal(result.ok, true)
    assert.equal(result.value.quantidade, '37')
    assert.equal(result.value.unidade, 'peças')
    assert.equal(result.value.pisoMineral.areaCompra, '13,32')
    assert.equal(result.value.precoTotalEstimado, 1850)
    assert.match(result.value.pisoMineral.detalhes, /cobertura: 0,36 m²/)
  })
}
test('piso mineral: embalagem e m² têm custos e arredondamentos distintos', () => {
  const pack = calculateMaterial(mineralInput({ formato: 'embalagem', cobertura: '2.5' }))
  assert.equal(pack.value.quantidade, '6')
  assert.equal(pack.value.unidade, 'embalagens')
  assert.equal(pack.value.pisoMineral.areaCompra, '15,00')
  assert.equal(pack.value.precoTotalEstimado, 300)
  const area = calculateMaterial(mineralInput({ formato: 'area', cobertura: '' }))
  assert.equal(area.value.quantidade, '13,20')
  assert.equal(area.value.precoTotalEstimado, 660)
})
test('cimentício moldado: espessura e perda geram volume da mistura, não cimento puro', () => {
  const result = calculateMaterial(mineralInput({ formato: 'moldado', espessura: '5' }))
  assert.equal(result.value.quantidade, '0,660')
  assert.equal(result.value.unidade, 'm³ de mistura estimados')
  assert.equal(result.value.precoTotalEstimado, 33)
  assert.equal(result.value.pisoMineral.nome, 'Mistura para piso cimentício moldado')
  assert.equal(result.value.pisoMineral.areaCompra, undefined)
  assert.match(result.value.pisoMineral.detalhes, /espessura: 5 cm/)
  assert.equal(calculateMaterial({ ...mineralInput({ formato: 'moldado' }), material: 'Pedras Naturais' }).ok, false)
})
for (const config of [{ formato: '' }, { formato: 'invalido' }, { cobertura: '' }, { cobertura: '0' }, { cobertura: '2m²' }, { cobertura: '0.00000000000000001' }, { perda: '-1' }, { perda: '101' }, { formato: 'moldado', espessura: '' }, { formato: 'moldado', espessura: '0.0001' }, { formato: 'moldado', espessura: '9'.repeat(400) }]) {
  test(`piso mineral rejeita ${JSON.stringify(config).slice(0,80)}`, () => assert.equal(calculateMaterial(mineralInput(config)).ok, false))
}
test('piso mineral: soma áreas, aceita perda zero e preserva limites monetários', () => {
  const result = calculateMaterial({ ...mineralInput({ perda: '0', cobertura: '3' }), medidas: [{ altura: '3', largura: '4' }, { altura: '2', largura: '3' }] })
  assert.equal(result.value.quantidade, '6')
  assert.equal(result.value.area, '18,00')
  assert.equal(calculateMaterial({ ...mineralInput(), precoUnitario: '' }).value.precoTotalEstimado, 0)
  assert.equal(calculateMaterial({ ...mineralInput(), precoUnitario: '99.999.999,99' }).ok, false)
  assert.equal(calculateMaterial({ ...mineralInput(), pisoMineral: undefined }).ok, false)
  assert.equal(calculateMaterial(input()).value.pisoMineral, undefined)
})

const epoxyInput = overrides => input({ material: 'Epóxi (Porcelanato Líquido)', precoUnitario: '300',
  epoxi: { tipo: 'espessura', consumo: '1,5', espessura: '2', pesoKit: '10', perda: '0', ...overrides } })
test('epóxi: espessura em mm e compra por kit completo', () => {
  const result = calculateMaterial(epoxyInput())
  assert.equal(result.ok, true)
  assert.equal(result.value.quantidade, '36,00')
  assert.equal(result.value.epoxi.kits, 4)
  assert.equal(result.value.epoxi.pesoCompra, '40,00')
  assert.equal(result.value.precoTotalEstimado, 1200)
  assert.match(result.value.epoxi.detalhes, /1,5 kg\/m²\/mm; espessura: 2 mm/)
})
test('epóxi: consumo total não multiplica espessura e perda é aplicada uma vez', () => {
  const result = calculateMaterial(epoxyInput({ tipo: 'total', consumo: '3', espessura: '200', perda: '10' }))
  assert.equal(result.value.quantidade, '39,60')
  assert.equal(result.value.epoxi.kits, 4)
  assert.match(result.value.epoxi.detalhes, /3 kg\/m² total/)
  assert.doesNotMatch(result.value.epoxi.detalhes, /espessura:/)
})
test('epóxi: embalagens exatas, soma de áreas e preço vazio', () => {
  const result = calculateMaterial({ ...epoxyInput({ pesoKit: '9' }), precoUnitario: '', medidas: [{ altura: '2', largura: '3' }, { altura: '2', largura: '3' }] })
  assert.equal(result.value.epoxi.kits, 4)
  assert.equal(result.value.precoTotalEstimado, 0)
})
for (const config of [{ tipo: '' }, { tipo: 'demao' }, { consumo: '' }, { consumo: '0' }, { consumo: '2kg' }, { consumo: '9'.repeat(400) }, { consumo: '0.000001' }, { pesoKit: '0' }, { pesoKit: '0.00000000000000001' }, { espessura: '' }, { espessura: '-1' }, { perda: '101' }, { perda: '-1' }]) {
  test(`epóxi rejeita ${JSON.stringify(config).slice(0,80)}`, () => assert.equal(calculateMaterial(epoxyInput(config)).ok, false))
}
test('epóxi: configuração obrigatória, limite de custo e distinção da tinta', () => {
  assert.equal(calculateMaterial({ ...epoxyInput(), epoxi: undefined }).ok, false)
  assert.equal(calculateMaterial({ ...epoxyInput(), precoUnitario: '99.999.999,99' }).ok, false)
  const paint = calculateMaterial(input({ superficie: 'pintura', material: 'Tinta Epóxi', rendimentoEmbalagem: '20', litrosEmbalagem: '3.6', tipoRendimento: 'acabado' }))
  assert.equal(paint.ok, true)
  assert.equal(paint.value.epoxi, undefined)
  assert.equal(paint.value.unidade, 'L estimados')
})

const mortarInput = overrides => input({ superficie: 'reboco', material: 'Projetado', modoArgamassa: 'produto', precoUnitario: '50',
  revestimento: { tipo: 'consumo_espessura', valor: '17', pesoEmbalagem: '20', espessura: '1.5', perda: '0' }, ...overrides })
for (const material of ['Projetado', 'Argamassa Polimérica']) {
  test(`reboco ${material}: consumo por cm e embalagens inteiras`, () => {
    const result = calculateMaterial(mortarInput({ material }))
    assert.equal(result.ok, true)
    assert.equal(result.value.quantidade, '306,00')
    assert.equal(result.value.revestimento.embalagens, 16)
    assert.equal(result.value.revestimento.pesoCompra, '320,00')
    assert.equal(result.value.precoTotalEstimado, 800)
    assert.equal(result.value.revestimento.nome, `Argamassa para reboco — ${material}`)
    assert.match(result.value.revestimento.detalhes, /espessura: 1,5 cm/)
  })
}
test('reboco industrializado: total não usa espessura e rendimento acabado considera embalagem', () => {
  const total = calculateMaterial(mortarInput({ revestimento: { tipo: 'consumo_total', valor: '2', pesoEmbalagem: '20', espessura: '999', perda: '10' } }))
  assert.equal(total.value.quantidade, '26,40')
  assert.equal(total.value.revestimento.embalagens, 2)
  assert.equal(total.value.volumeCamada, undefined)
  const coverage = calculateMaterial(mortarInput({ revestimento: { tipo: 'rendimento_acabado', valor: '15', pesoEmbalagem: '20', espessura: '', perda: '0' } }))
  assert.equal(coverage.value.quantidade, '16,00')
  assert.equal(coverage.value.revestimento.embalagens, 1)
})
test('reboco projetado: volume exige escolha explícita e não estima sacos', () => {
  const result = calculateMaterial(mortarInput({ modoArgamassa: 'volume', espessuraCm: '1.5', perdaCamada: '10', precoUnitario: '400' }))
  assert.equal(result.value.quantidade, '0,198')
  assert.equal(result.value.precoTotalEstimado, 79.2)
  assert.equal(result.value.nomeCamada, 'Mistura para reboco projetado')
  assert.equal(result.value.revestimento, undefined)
  assert.equal(result.value.totalSacos, undefined)
})
for (const patch of [{ modoArgamassa: '' }, { modoArgamassa: undefined }, { modoArgamassa: 'outro' }, { material: 'Argamassa Polimérica', modoArgamassa: 'volume' }, { revestimento: undefined }]) {
  test(`reboco genérico rejeita ${JSON.stringify(patch)}`, () => assert.equal(calculateMaterial(mortarInput(patch)).ok, false))
}
test('misturas volumétricas recebem nome explícito e preservam preço por m³', () => {
  const screed = calculateMaterial(input({ superficie: 'contrapiso', material: 'Cimento', espessuraCm: '5', precoUnitario: '400' }))
  assert.equal(screed.value.nomeCamada, 'Mistura para contrapiso')
  assert.equal(screed.value.precoTotalEstimado, 240)
  const plaster = calculateMaterial(input({ superficie: 'reboco', material: 'Tradicional (Cimento e Areia)', espessuraCm: '2' }))
  assert.equal(plaster.value.nomeCamada, 'Mistura para reboco tradicional')
})
