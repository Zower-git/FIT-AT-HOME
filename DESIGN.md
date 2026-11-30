# Virada 15: identidade visual

Gravado em 30/11/2026 a partir do que o app já faz (`src/1-shell.html`), não de intenção. Este arquivo é só do Virada 15. Nenhuma decisão daqui vale para outro projeto, e nada de outro projeto entra aqui sem o dono pedir.

## Produto e uso
- **O que é:** treino de 15 minutos e comida sem dieta maluca, para quem está voltando a se mexer (primeiro usuário: Hugo, ~40 anos, sobrepeso).
- **Onde se usa:** no celular, quase sempre com uma mão, entre outras coisas, às vezes de pé na cozinha ou suado depois do treino. Funciona sem internet (PWA).
- **Tom:** direto e sem culpa. "Faltar adia a fase; não pune." Frases curtas, verbo exato no botão ("Fazer Força A · 13 min"), nada de frase motivacional vazia.

## Teste de identidade
Se a tela servisse a outro app trocando o logo, está genérica. Toda escolha visual precisa de um motivo ligado a quem usa e à situação de uso.

## Tipografia
- **Títulos e números grandes:** Archivo, peso 800, largura 62% (condensada). É o que dá a cara do app: números enormes e legíveis de relance (kcal, gramas, minutos, o placar de proteína). Classe `.display`.
- **Texto:** Inter, 400 a 800, 16 px, entrelinha 1,5.
- Números sempre com `tabular-nums`. Fontes embutidas no arquivo, nunca por CDN (o app funciona offline).
- Não usar a Archivo em texto corrido nem em caixa-alta.

## Cor
Três paletas escolhidas em Configuração, cada uma com tema claro e escuro. O padrão é **Brasa**. Tudo é variável CSS; texto ≥ 4,5:1 nos dois temas.

| | Fundo | Texto | Destaque | Tema |
|---|---|---|---|---|
| Brasa | #FAF4F0 | #1B1310 | #C24A0E | claro |
| Brasa | #121011 | #F6F1EE | #FF6A2B | escuro |
| Lima (volt) | #F3F4EE | #121410 | #4F7A00 | claro |
| Lima (volt) | #0F1012 | #F3F4EF | #C6F432 | escuro |
| Elétrico | #F1F4F9 | #0D1420 | #0A64D8 | claro |
| Elétrico | #0C0F15 | #F0F4FA | #4DB8FF | escuro |

- Um destaque só por tela. Verde `--ok` e vermelho `--bad` só para estado, sempre com texto junto (nada depende só de cor).
- Seleção = o mesmo tom um degrau acima (`--sel`, `--sel2`), não uma cor nova.

## Layout
- **Cor sólida na tela toda. Listas e espaço no lugar de cartões.** O cartão só aparece onde há objeto de verdade: o treino do dia e o prato.
- Canto `--r` 12 px; botões e campos com alvo ≥ 44 px; margem lateral 16 a 20 px.
- Celular primeiro (360 px). Abas fixas embaixo (63 px + área segura): é a única navegação entre telas. Não há trilha "x de 5".
- **Hoje:** o placar é o dia. Dia de treino: os minutos do treino (enche quando termina), depois o cartão com figura e o botão. Dia de descanso: "x de 2" (caminhada e alongamento), marcados ali mesmo. Falta justificada usa o mesmo "x de 2" com o título "Falta justificada"; antes do início, o número é fixo: dias até a virada. A data e a semana ficam numa linha pequena no fim do placar. "Para hoje" vem antes do cartão em dia sem treino e depois dele em dia de treino. O botão de começar fica preso acima das abas (`.dock`) quando há treino por fazer. O resto (semana, hábitos, passos, pausas) fica recolhido em "Semana, hábitos, passos e pausas".
- **Dia de descanso:** o placar "Descanso ativo" abre a tela, sem botão de treino preso; o próximo treino aparece em cartão abaixo.
- **Saber:** abre com "118 movimentos" (número fixo, contado da biblioteca que a tela mostra).
- **Placar (assinatura do app):** cada aba abre com um número enorme em Archivo ("2 de 3", "125,0 kg", gramas de proteína), um rótulo pequeno em cima e uma frase curta embaixo. O número enche de baixo para cima conforme a meta (`placarN()` em `5-views.js`, classe `.gauge`). Sem linhas separando itens de lista: espaço, não tabela. Todas as abas seguem o padrão. Onde não há meta a encher (Saber), o número é fixo (`.fixo`), na cor do texto, sem medidor.
- **Agenda:** placar de treinos da semana + fita de 7 dias (`.sq`: feito = cor cheia, sem treino = contorno cinza, planejado = contorno fino, hoje = anel). Calendário do mês e lista de treinos ficam recolhidos em "Mês".
- **Comida:** abre com o placar de proteína. O número grande enche de baixo para cima (corte seco, sem degradê) conforme as refeições marcadas. O total é o que as refeições do plano entregam; a meta do dia aparece em texto. O app não conta caloria e isso não muda.

## Movimento
- Curto e só como resposta a um toque: marcar um item solta faíscas e uma batida (`pop`); o resto da tela não se mexe sozinho.
- Curva `cubic-bezier(.2,.8,.2,1)`. Respeitar "reduzir movimento".

## Voz e texto
- Português do Brasil, frase curta, verbo no botão, a mesma palavra na ação e na confirmação.
- Número só com fonte (TACO/UFG nas porções) ou marcado como estimativa. Sem número inventado.
- Estado vazio diz o que fazer ("Marque cada refeição que fizer.").

## Evitar (cara de IA)
Gradiente decorativo, cartão em volta de tudo, vidro sem motivo, emoji no lugar de ícone, foto de banco de imagens, tudo centralizado, frase motivacional, fonte ou paleta padrão de ferramenta. O gradiente do placar é exceção de propósito: é o medidor, não enfeite.

## Antes de dar uma tela como pronta
Capturar a tela real em 360 e 375 px, nos temas claro e escuro, e passar código e capturas ao agente `frontend-senior`.
