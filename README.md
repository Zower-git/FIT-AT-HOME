# Virada 15

App de treino em casa e alimentação, feito para rodar como Artefato no [claude.ai](https://claude.ai). É um arquivo HTML só, sem servidor e sem dependências.

- Treinos curtos com o peso do corpo (e kettlebell, se tiver), com níveis que sobem ou descem conforme a pessoa avalia cada exercício.
- Cadastro com rotina de exercício, triagem de saúde (PAR-Q+) e rotina alimentar; tudo editável depois em Configuração.
- Metas de kcal e proteína e porções em gramas calculadas pelo perfil de cada pessoa.
- Cada pessoa logada no claude.ai tem os próprios dados, privados. Sem login, os dados ficam só no aparelho.

App publicado: https://claude.ai/artifact/N7FW29NzXgTcGB5PZN5Nt3

## Instalar no celular

O mesmo app também roda como app instalável (PWA), publicado no GitHub Pages: https://zower-git.github.io/FIT-AT-HOME/

- **Android (Chrome):** abra o link e toque em "Instalar app" (ou menu ⋮ → "Adicionar à tela inicial").
- **iPhone (Safari):** abra o link, toque em Compartilhar → "Adicionar à Tela de Início".

Instalado, ele abre em tela cheia, com uma abertura animada, funciona sem internet e se atualiza sozinho quando há versão nova (no meio de um treino, espera ele acabar). Os dados ficam só naquele aparelho, separados dos dados do Artefato: para levar de um para o outro, use "Copiar backup" e "Colar backup" em Configuração.

## Como rodar

Precisa só do [Node.js](https://nodejs.org) 18 ou mais novo.

```
npm run build   # gera dist/virada15.html
npm test        # testa as regras (níveis, travas, rodízio, porções)
npm start       # abre um servidor local em http://127.0.0.1:5178
```

## Estrutura

```
src/
  1-shell.html     HTML e CSS
  2-data.js        exercícios, animações, escadas de nível, músculos, tabela de alimentos
  3-logic.js       regras: subida de nível, travas, rodízio, metas e porções
  4-fig-store.js   boneco animado e armazenamento
  5-views.js       telas
  6-app.js         eventos e player do treino
fonts/             Inter e Archivo em base64, com as licenças (OFL)
pwa/               manifest, service worker (offline) e ícones da versão instalável
dist/virada15.html arquivo final, publicado como Artefato
dist/index.html    versão instalável, publicada no GitHub Pages (.github/workflows/pages.yml)
docs/DECISOES.md   regras de negócio (D01 a D07) e fontes científicas
build.js · test.js · serve.js
```

`dist/` fica no repositório de propósito, para dar para republicar sem rodar o build. A cada push na `main`, o GitHub Actions roda os testes e publica `dist/` no Pages (ligar uma vez em Settings → Pages → Source = "GitHub Actions").

## Como publicar

Publicar `dist/virada15.html` como Artefato no claude.ai com estas permissões (capabilities). Sem elas, os dados privados de cada pessoa não funcionam:

```json
{"db":{"rules":[
  {"path":"app","read":"owner","write":"owner"},
  {"path":"data/users","read":"self","write":"self"},
  {"path":"data/users/{self}","read":"interact","write":"interact"}
]},"user":{}}
```

Os dados de cada pessoa ficam em `data/users/<id>/state`, dentro do Artefato, e nunca neste repositório. Se o Artefato for excluído, os dados vão junto; o botão "Copiar backup" em Configuração guarda uma cópia.

## Aviso

O app dá orientações gerais de exercício e alimentação. Não substitui médico nem nutricionista.

## Licença

Código sob a licença [MIT](LICENSE). As fontes [Inter](https://github.com/rsms/inter) e [Archivo](https://github.com/Omnibus-Type/Archivo) seguem a SIL Open Font License 1.1 (textos em `fonts/`).
