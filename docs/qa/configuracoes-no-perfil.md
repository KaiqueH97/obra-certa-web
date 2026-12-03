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
