# Tamanho do texto — 02/12/2026

## Uso e comportamento

Junto ao seletor de idioma, abrir **Tamanho do texto** e escolher Padrão (100%),
Grande (120%) ou Extragrande (140%). Em inglês, o controle aparece como **Text
size**. O grupo de botões indica a opção ativa com `aria-pressed`, além da cor.
Fechar o painel devolve espaço ao cabeçalho.

A escala altera a fonte raiz em porcentagem, ampliando os textos em `rem` e os
espaçamentos relacionados. Respeita a fonte padrão do navegador e complementa
o zoom. Não amplia ícones com medidas fixas nem garante automaticamente reflow
em todos os componentes.

A preferência fica em `localStorage` (`obra-certa:text-size`), por navegador e
origem. Não está ligada à conta e permanece após logout. Abas abertas sincronizam
a mudança. Se o armazenamento estiver bloqueado, a mudança funciona na aba,
mas pode não sobreviver à próxima abertura.

O servidor entrega o tamanho padrão; a preferência salva é aplicada depois da
hidratação. Pode haver um breve ajuste visual inicial. Trocar o tamanho não
recarrega a página, remonta formulários ou envia dados ao Supabase.

No layout autenticado, o menu mobile ocupa espaço próprio abaixo do conteúdo,
em vez de cobri-lo. A área central rola separadamente. O menu lateral também
permite rolagem quando o conteúdo ampliado ultrapassa a altura disponível.

## Verificação automatizada

`node --test tests/text-size.test.mjs` verifica preferência persistida, idioma,
controles sincronizados, preservação de campo, hidratação, storage bloqueado e
eventos de outra aba. A suíte entra automaticamente em `npm test`.

## Roteiro manual

1. No login, escolher Grande e Extragrande. Conferir que valores já digitados
   permanecem e que retornar a Padrão restaura a escala.
2. Recarregar e navegar entre login, página pública e sistema: a preferência
   deve permanecer. Trocar o idioma sem perder a seleção.
3. Abrir duas abas e alterar o tamanho; ambas devem acompanhar. Conferir também
   o PWA instalado, que pode ter armazenamento diferente conforme o navegador.
4. Em 320, 375 e 768 px, revisar cabeçalho, menu inferior, formulários, tabelas,
   confirmações, caixa e calculadora. O último controle deve continuar acessível
   pela rolagem e nenhum botão deve ficar coberto pelo menu.
5. Combinar Extragrande com zoom de 200%. Registrar qualquer corte, sobreposição
   ou rolagem horizontal que impeça ler e operar a página.
6. Usar Tab/Enter/Espaço para abrir o painel e escolher as opções. Com leitor de
   tela, conferir rótulos e estado pressionado dos botões nos dois idiomas.
7. Conferir a leitura no celular sob iluminação externa.

Testes DOM não validam geometria, zoom ou a experiência sob sol. Este recurso
não equivale à certificação de todos os critérios de redimensionamento/reflow.
