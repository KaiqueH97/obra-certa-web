# Compra de forros

## Escopo

Forro → Gesso acartonado (Drywall), Gesso em placas, PVC, Madeira, Metálico e
Fibra Mineral (Acústico). O usuário informa cobertura útil por peça (placa/régua)
ou por pacote, em m². A categoria não presume rendimento nem composição do sistema.

A área medida é a superfície real do forro, incluindo trechos inclinados e
verticais quando existirem; não aplica correção de inclinação. Cada cálculo
considera uma camada. Para outras camadas, registrar cálculos separados.

## Regras

- Necessidade em m² = área × (1 + margem / 100).
- Margem configurável de 0 a 100%, padrão 0%.
- Compra = teto(necessidade / cobertura útil por unidade de compra).
- Cobertura útil comprada = unidades inteiras × cobertura por unidade.
- Custo = unidades inteiras × preço por peça/pacote; preço vazio resulta em zero.

Usar a cobertura útil do fabricante. Para uma peça retangular, largura útil ×
comprimento em metros. Para pacote, usar cobertura do pacote completo.
Encaixes não devem ser contados como área útil.

Estimativa por área, sem plano de cortes, direção das réguas ou aproveitamento
das sobras por ambiente. Não dimensiona sustentação e não inclui perfis,
pendurais, fixadores, acabamentos ou tratamento de juntas. A margem deve ser
ajustada aos recortes do serviço; não há valor universal presumido.

Trocar unidade limpa cobertura e preço. Trocar material/superfície limpa os
campos específicos. Editar invalida o resultado; trocar PT/EN preserva os dados.

Sem migração SQL: quantidade salva registra área, cobertura, margem, peças ou
pacotes, cobertura comprada e uma camada. O preço_total representa a compra.
Registros anteriores não são recalculados. Parede/Drywall permanece fora desta
etapa e continua com sua estimativa de área.

## Conferência manual

Dados abaixo são exemplos aritméticos, não recomendações de um sistema.

1. Forro / Gesso acartonado, área 3 × 4 m, cobertura 2,88 m²/peça, margem 0,
   R$ 50/peça: necessidade 12 m², 5 peças, compra 14,40 m², R$ 250.
2. Margem 25%: necessidade 15 m², 6 peças, compra 17,28 m², R$ 300.
3. Forro / PVC: pacote com 6 m², área 12 m², margem 0, R$ 100/pacote:
   2 pacotes, compra 12 m², R$ 200.
4. Trocar peça/pacote deve limpar cobertura e preço.
5. Cobertura vazia, zero, negativa ou com texto; margem vazia ou fora de 0–100:
   bloquear cálculo e não permitir salvar.
6. Editar após calcular remove resultado. Trocar material limpa configuração.
7. PT/EN, salvar em obra de teste e conferir premissas e custo nos materiais.
8. Conferir teclado, mobile 320 px, texto ampliado e temas claro/escuro.

## Automação

`npm run test:calculator` cobre as seis opções de forro, margem, múltiplos
exatos, arredondamento, pacotes, limites, tradução, invalidação e salvamento.
