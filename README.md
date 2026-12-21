# Aprenda Cirílico — Алфавит Русский

![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-brightgreen) ![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-yellow)

Plataforma interativa para brasileiros aprenderem russo do zero, começando pelo alfabeto cirílico: pronúncia aproximada em português, falsas amigas sinalizadas, áudio em todas as etapas e progresso salvo no navegador — sem conta e sem servidor.

**Site:** https://alfabeto-cirilico.vercel.app/

![Tela inicial do Aprenda Cirílico](docs/screenshot-home.png)

## Por que existe

Criei esta página porque queria aprender russo e não conhecia ninguém que falasse a língua para me ensinar. Ela é a minha ferramenta de estudo: cada modo nasceu de uma necessidade real de quem está aprendendo, e o conteúdo segue a ordem natural de quem sai do alfabeto para as primeiras conversas.

## Modos de estudo

- **Início** — tela inicial com seu progresso real: letras dominadas, palavras estudadas, exercícios de frase e sequência de dias, além da trilha recomendada
- **Aprender** — as 33 letras com pronúncia em português, dica, exemplo com leitura e tradução, áudio e filtros honestos (iguais ao latim, falsas amigas, vogais, consoantes, sinais)
- **Praticar** — flashcards com dica e áudio da letra
- **Testar** — quiz de sessão com 20 perguntas, tipos variados (incluindo ouvir o som), feedback explicativo, mapa de domínio das letras e revisão só dos erros
- **Palavras** — 200 palavras por tema com leitura em português, tradução, dica de leitura e áudio; flashcards, quiz de leitura e mapa de domínio
- **Frases** — 30 frases do dia a dia com nota gramatical, exercícios de montar frase e completar lacuna, e mini-diálogos com áudio fala a fala
- **Ditado** — ouça a palavra e escreva em cirílico no teclado virtual ЙЦУКЕН, com correção letra a letra e revisão espaçada

## Destaques

- Pronúncia pensada para brasileiros: Ж = j, Ш = ch, Ч = tch, Х = rr, Ю = iú, Я = iá
- Falsas amigas em destaque: В = v, Н = n, Р = r, С = s, Х = rr, У = u
- Progresso salvo no navegador (`localStorage`): domínio por letra e por palavra, sessões, revisão espaçada
- Tema claro/escuro que segue a preferência do sistema, com botão para forçar
- Identidade visual Papel Editorial Eslavo: papel quente, vermelho eslavo, azul-marinho e serifada nos glifos
- Acessibilidade: foco visível no teclado, feedback anunciado para leitor de tela, alvos de toque de 44px e `prefers-reduced-motion` respeitado
- Responsivo, com menu hamburger, feedback em modal no celular e ajustes próprios para mobile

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
                       # WordsMode, PhrasesMode, DictationMode, Header, Footer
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
