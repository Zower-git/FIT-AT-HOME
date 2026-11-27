# Decisões e fontes

Regras de negócio do app. Cada uma tem um número (Dxx) que aparece nos comentários do código.

## Decisões

- **D01** (26/11/2026): com kettlebell, o rodízio é A→B→C→K; sem ele, A→B→C.
- **D02/D03** (26/11/2026): os exercícios `hard` abrem com fase ≥ 3 e último peso ≤ a linha do IMC 28,6 (por exemplo, 87,6 kg para 1,75 m). A pessoa pode digitar outro limite em Ajustes. Se o peso subir, travam de novo.
- **D04** (26/11/2026): cada degrau pode ter um exercício alternado (ALT) do mesmo nível, que entra nos treinos ímpares do mesmo tipo.
- **D05** (26/11/2026): 40 níveis novos no topo de todas as escadas, todos `hard`. Entram só no fim, para o índice salvo não mudar.
- **D06** (27/11/2026): o cadastro pergunta a rotina de exercício. Parado há anos: fase 1, nível 1. Treinou no último ano e parou: fase 2, nível 2. Ativo: fase 3, nível 3. Marcar qualquer item de saúde leva ao começo mais fácil e mostra um aviso para falar com um médico. A fase inicial não conta como conquista.
- **D07** (27/11/2026): o cadastro também pergunta sobre alimentação: café da manhã, onde almoça, se é vegetariano, se não toma lactose e o que mais pega (doce, beliscar à noite, fome à tarde, refrigerante, fim de semana). O cardápio e as dicas seguem essas respostas.
  - As porções são em gramas, calculadas pela meta de kcal e proteína de cada pessoa. A divisão por refeição (20% das kcal do prato para óleo e salada, 70/30 arroz e feijão em kcal, ovo e queijo em até 55% do prato, tetos por alimento) é regra do app, **sem fonte científica**.
  - Tudo que se responde no cadastro dá para mudar em Ajustes. Mudar a rotina de exercício depois de treinar pergunta antes de recomeçar fase e níveis. Marcar um item de saúde depois mostra o aviso nos 3 treinos seguintes.
  - Quem se cadastrou antes da D07 fica com a rotina padrão (`FOOD_PADRAO`: pula café, almoça fora, come de tudo, doce e fim de semana).

## Fontes da alimentação (D07)

- kcal e proteína por 100 g: Tabela TACO, 4ª edição (NEPA/Unicamp, 2011), cópia do CFN: https://www.cfn.org.br/wp-content/uploads/2017/03/taco_4_edicao_ampliada_e_revisada.pdf . Leite integral está sem valor na TACO, por isso o app manda ver o rótulo.
- Peso de colheres, conchas e fatias: "Medidas caseiras", Faculdade de Nutrição da UFG, Profa. Mara Reis Silva (ano não verificado): https://arquivos.sistemas.ufg.br/arquivos/202323520705d426578949a3badfbf988/Medidas_caseiras_atualizada.pdf . A concha de 160 g é a de "feijão em caldo".

## Fontes do cadastro (D06)

- "Ativo" (30 min ou mais, pelo menos 3 dias por semana, nos últimos 3 meses): ACSM, Riebe et al. 2015, conforme https://pmc.ncbi.nlm.nih.gov/articles/PMC7059860 . O artigo original não foi lido.
- Perguntas de saúde: as 7 perguntas gerais do PAR-Q+ 2025 (PAR-Q+ Collaboration), em tradução livre, lidas em https://form.jotform.com/221436864485060 .

## Fontes das metas

As demais fontes (Mifflin-St Jeor, IOM/DRI 2005 para fibra e água, estudos citados na aba Saber) estão nos comentários de `src/3-logic.js` e nos links dentro do app.
