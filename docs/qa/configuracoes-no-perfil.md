# Configurações no perfil — 03/12/2026

Idioma, tamanho do texto e aparência ficam na seção Configurações do perfil.
Os menus desktop e mobile não repetem esses controles. A seção também permanece
acessível durante carregamento/erro dos dados de perfil.

Nas páginas públicas, um único controle Configurações/Settings abre as três
preferências. Isso permite ajustar leitura e idioma antes de fazer login.
Português, texto padrão e modo claro continuam sendo os valores iniciais.
Preferências já salvas são respeitadas: a mudança de localização não as apaga.
As escolhas são locais ao navegador e aplicadas imediatamente, sem Salvar nem
alteração dos metadados da conta. Não são sincronizadas entre aparelhos.

A aplicação do tamanho do texto agora é global, independente da presença do
seletor na página, assim como idioma e tema.

## Conferir

1. Sem preferência salva, confirmar português, texto padrão e modo claro.
2. Em login/inicial, abrir Configurações com Enter; navegar por Tab e alterar
   as três opções. Fechar o painel deve devolver a apresentação compacta.
3. Após login, confirmar ausência dos seletores nos menus e acesso por Perfil.
4. Abrir a seção no perfil e alterar opções durante edição de nome/telefone:
   o rascunho deve continuar intacto, sem envio automático ao Supabase.
5. Navegar para obras e calculadora e recarregar: idioma, texto e tema devem
   permanecer aplicados mesmo sem os seletores visíveis.
6. Testar português/inglês, celular, texto extragrande e zoom real de 200%/400%.
   Conferir foco, quebra de linha e leitura das configurações.

Os testes de navegador das páginas públicas abrem Configurações antes da
análise axe; também conferem que os seletores começam ocultos. Testes de
componente cobrem a seção do perfil e o tamanho do texto sem controles montados.
A navegação autenticada em navegador real continua como verificação manual.

## Validação executada

Lint, build e 686 testes de unidade/componente aprovados. Os 50 testes de
navegador passaram, incluindo axe, painéis públicos recolhidos, abertura por
teclado e preservação das preferências. A tela de login em 375 px também foi
inspecionada visualmente com o painel fechado.

## Visual compacto das preferências

Os seletores foram substituídos por grupos de botões arredondados: PT/EN,
três amostras Aa em tamanhos diferentes e ícones de sol/lua. Os grupos conservam
rótulos visíveis; cada botão tem nome acessível, tooltip e estado `aria-pressed`.
A escolha ativa tem fundo próprio. Tab percorre as opções e Enter/Espaço ativam
sem enviar formulários. As áreas de toque permanecem com piso de 48 px.

Nas telas públicas, Configurações continua recolhido, agora com ícone e formato
arredondado. No perfil, as três preferências ficam expostas na mesma seção,
sem painéis internos adicionais. Validar claro/escuro, foco e toque no celular;
confirmar os nomes anunciados pelo leitor de tela e a seleção após recarga.

Validação do visual compacto: lint/build, 686 testes de unidade/componente e
50 cenários de navegador aprovados. Após a análise axe, os nomes acessíveis de
idioma passaram a incluir PT/EN para corresponder ao texto visível. Os 33 testes
afetados por esse ajuste também passaram novamente. Painel aberto inspecionado
visualmente no login em 375 px; telas autenticadas seguem no roteiro manual.
