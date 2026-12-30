<div align="center">

# Aprenda Cirílico

### Russo para brasileiros, sem ruído visual

Plataforma interativa para aprender russo do zero, começando pelo alfabeto cirílico:
pronúncia aproximada em português, falsas amigas sinalizadas, áudio em todas as
etapas e progresso salvo no navegador — sem conta e sem servidor.

[![Site no ar](https://img.shields.io/badge/%E2%96%B6%20Estudar%20agora-alfabeto--cirilico.vercel.app-b91c1c?style=for-the-badge)](https://alfabeto-cirilico.vercel.app/)

[![Release](https://img.shields.io/github/v/release/BrianMunizSilveira/Alfabeto-Cirilico?color=1e3a5f&label=release)](https://github.com/BrianMunizSilveira/Alfabeto-Cirilico/releases)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-yellow)](LICENSE)
[![Feito com React](https://img.shields.io/badge/React-19-1e3a5f)](https://react.dev/)

**33 letras · 200 palavras · 30 frases · 4 diálogos · 250+ áudios · 8 modos de estudo**

![Tela inicial do Aprenda Cirílico](docs/screenshot-home.png)

</div>

## Por que existe

Criei esta página porque queria aprender russo e não conhecia ninguém que falasse a língua para me ensinar. Ela é a minha ferramenta de estudo: cada modo nasceu de uma necessidade real de quem está aprendendo, e o conteúdo segue a ordem natural de quem sai do alfabeto para as primeiras conversas.

## Como estudar: 10 minutos por dia

Não sabe por onde começar? Aperte **“Estudar 10 minutos”** na tela inicial. A revisão do dia monta uma sessão curta a partir do seu progresso — palavras vencidas da revisão espaçada, suas letras mais fracas, palavras novas e uma frase — com feedback explicado em cada item. O que você erra volta amanhã; o que acerta, volta espaçado. É assim que fixa.

## Modos de estudo

| Modo | O que faz |
| --- | --- |
| **Início** | Seu progresso real: letras dominadas, palavras estudadas, exercícios de frase, sequência de dias e a trilha recomendada |
| **Aprender** | As 33 letras com pronúncia em português, dica, exemplo com leitura e tradução, áudio e filtros honestos (iguais ao latim, falsas amigas, vogais, consoantes, sinais) |
| **Praticar** | Flashcards com etiqueta do grupo da letra, contagem e progresso dentro do card, dica e áudio |
| **Testar** | Quiz em sessão de 20 perguntas, tipos variados (incluindo ouvir o som), feedback explicativo, mapa de domínio e revisão só dos erros |
| **Palavras** | 200 palavras por tema com leitura em português, tradução, dica e áudio; flashcards, quiz de leitura e mapa de domínio |
| **Frases** | 30 frases do dia a dia com nota gramatical, exercícios de montar e completar, e mini-diálogos com áudio fala a fala |
| **Ditado** | Ouça a palavra e escreva em cirílico no teclado virtual ЙЦУКЕН, com correção letra a letra e revisão espaçada |
| **Revisão** | A sessão guiada do dia: vencidas, letras fracas, palavras e uma frase, montada do seu progresso |

## Destaques

- **Pronúncia pensada para brasileiros:** Ж = j, Ш = ch, Ч = tch, Х = rr, Ю = iú, Я = iá
- **Falsas amigas em destaque:** В = v, Н = n, Р = r, С = s, Х = rr, У = u
- **Progresso que acumula:** domínio por letra e por palavra, sessões, sequência de dias e revisão espaçada, tudo salvo no navegador (`localStorage`)
- **Tema claro/escuro** que segue a preferência do sistema, com botão para forçar
- **Identidade Papel Editorial Eslavo:** papel quente, vermelho eslavo, azul-marinho e serifada nos glifos
- **Acessibilidade:** foco visível no teclado, feedback anunciado para leitor de tela, alvos de toque de 44px e `prefers-reduced-motion` respeitado
- **Responsivo:** menu hamburger, feedback em modal no celular e ajustes próprios para mobile

## Tecnologias

- React (Create React App) com componentes em `src/components/`
- CSS próprio em `src/styles/modern.css`, sem biblioteca de UI
- Fontes Geologica, PT Serif e Azeret Mono; ícones Material Symbols
- Áudios MP3 gerados localmente com voz russa sintetizada (Piper)
- Deploy na Vercel

## Como executar

Pré-requisitos: Node.js 18+ e npm.

```bash
git clone https://github.com/BrianMunizSilveira/Alfabeto-Cirilico.git
cd Alfabeto-Cirilico
npm install
npm start
```

O projeto abre em `http://localhost:3000`. Para gerar a versão de produção:

```bash
npm run build
```

## Estrutura

```
public/
  assets/audio/        # MP3 das letras, palavras e frases
  index.html
src/
  components/          # HomeMode, LearningMode, PracticeMode, TestMode,
                       # WordsMode, PhrasesMode, DictationMode,
                       # DailyReviewMode, Header, Footer
  data/                # alphabetData, wordsData, phrasesData
  styles/modern.css
  App.js
```

## Atividade do repositório

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/BrianMunizSilveira/BrianMunizSilveira/main/glancecard/Alfabeto-Cirilico-dark.svg">
  <img src="https://raw.githubusercontent.com/BrianMunizSilveira/BrianMunizSilveira/main/glancecard/Alfabeto-Cirilico-light.svg" width="880" alt="Atividade do repositório Alfabeto-Cirilico">
</picture><br>
<sub>Feito com <a href="https://github.com/gfazioli/glancecard">glancecard</a> · atualizado diariamente</sub>

</div>

## Licença

MIT — veja [LICENSE](LICENSE).

## Contato

Brian Muniz Silveira — [GitHub](https://github.com/BrianMunizSilveira) · [LinkedIn](https://www.linkedin.com/in/brian-muniz-silveira/)

<div align="center">

*Я учу русский язык.* — Eu estudo russo. Vem junto?

</div>
