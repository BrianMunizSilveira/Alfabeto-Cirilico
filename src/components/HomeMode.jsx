import React, { useState, useEffect } from 'react'

// Tela inicial (visual novo): painel com o progresso salvo de todos os
// modos, revisão vencida de hoje, sequência de dias e atalhos.
// Lê as chaves que cada modo já salva; não grava nada além dos dias de
// estudo (para a sequência).

const DAYS_KEY = 'aprenda-cirilico-dias-estudo-v1'

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch (e) {
    return null
  }
}

const todayKey = (offsetDays = 0) => {
  const date = new Date()
  date.setDate(date.getDate() - offsetDays)
  return date.toISOString().slice(0, 10)
}

const MODES = [
  { key: 'aprender', icon: 'menu_book', titulo: 'Aprender', texto: 'As 33 letras, falsas amigas e dicas em português.', acao: 'Abrir alfabeto' },
  { key: 'praticar', icon: 'style', titulo: 'Praticar', texto: 'Flashcards de letras com áudio.', acao: 'Treinar com cartões' },
  { key: 'testar', icon: 'quiz', titulo: 'Testar', texto: 'Quiz do alfabeto em sessão de 20, com revisão de erros.', acao: 'Iniciar quiz' },
  { key: 'palavras', icon: 'translate', titulo: 'Palavras', texto: '200 palavras por tema, flashcards e quiz de leitura.', acao: 'Ler palavras' },
  { key: 'frases', icon: 'forum', titulo: 'Frases', texto: '30 frases e 4 mini-diálogos para conversar.', acao: 'Explorar frases' },
  { key: 'ditado', icon: 'keyboard', titulo: 'Ditado', texto: 'Ouça, escreva no teclado ЙЦУКЕН e revise no dia certo.', acao: 'Praticar escrita' }
]

export function HomeMode({ onNavigate }) {
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    const days = new Set(readJson(DAYS_KEY) || [])
    days.add(todayKey())
    try {
      localStorage.setItem(DAYS_KEY, JSON.stringify([...days].slice(-90)))
    } catch (e) {
      // segue sem salvar
    }
    let count = 0
    while (days.has(todayKey(count))) count++
    setStreak(count)
  }, [])

  const alphabet = readJson('aprenda-cirilico-progresso-v1')
  const words = readJson('aprenda-cirilico-palavras-v1')
  const phrases = readJson('aprenda-cirilico-frases-v1')
  const dictation = readJson('aprenda-cirilico-ditado-v1')

  const lettersMastered = alphabet && alphabet.progresso && alphabet.progresso.letras
    ? Object.values(alphabet.progresso.letras).filter(
        entry => entry.tentativas >= 3 && entry.acertos / entry.tentativas >= 0.8
      ).length
    : 0
  const wordsSeen = words && words.palavras
    ? Object.keys(words.palavras).length
    : 0
  const dueToday = dictation && dictation.schedule
    ? Object.values(dictation.schedule).filter(entry => entry.next <= Date.now()).length
    : 0
  const dailyDone = (() => {
    const daily = readJson('aprenda-cirilico-revisao-dia-v1')
    return daily && daily.date === todayKey() ? daily : null
  })()

  const stats = [
    { valor: `${lettersMastered}/33`, rotulo: 'letras dominadas' },
    { valor: `${wordsSeen}/200`, rotulo: 'palavras estudadas' },
    { valor: phrases ? `${phrases.totalAcertos}/${phrases.totalRespondidas}` : '0/0', rotulo: 'exercícios de frase' },
    { valor: streak === 1 ? '1 dia' : `${streak} dias`, rotulo: 'de sequência de estudo' }
  ]

  return (
    <div className='home-mode'>
      <section className='home-hero'>
        <div className='home-hero-text'>
          <p className='home-hero-kicker'>Guia interativo para falantes de português</p>
          <h2>Domine o alfabeto cirílico russo sem ruído visual.</h2>
          <p>
            Leitura em português, áudio em todas as palavras e revisão no
            dia certo — no seu ritmo, 10 minutos por dia.
          </p>
          <div className='home-hero-actions'>
            <button
              className='words-btn words-btn-primary home-hero-cta'
              onClick={() => onNavigate('revisao')}
            >
              {dailyDone
                ? `Revisão de hoje feita (${dailyDone.acertos}/${dailyDone.total}) — fazer outra`
                : dueToday > 0
                  ? `Estudar 10 minutos — ${dueToday} ${dueToday === 1 ? 'palavra vencida' : 'palavras vencidas'}`
                  : 'Estudar 10 minutos'}
            </button>
            <button className='words-btn home-hero-cta' onClick={() => onNavigate('praticar')}>
              Ir para Flashcards
            </button>
          </div>
        </div>
        <div className='home-false-friend'>
          <p className='home-false-friend-label'>Falsa amiga em foco</p>
          <div className='home-false-friend-glyph'>В в</div>
          <div className='home-false-friend-badges'>
            <span className='home-badge red'>Som de “V”</span>
            <span className='home-badge'>Nunca som de B</span>
          </div>
          <p className='home-false-friend-example'>
            вода <span className='home-mono'>(vadá)</span> — água
          </p>
          <p>
            Parece um B, mas soa V. É uma das 6 falsas amigas que mais
            confundem quem lê em português.
          </p>
        </div>
      </section>

      <section className='home-stats' aria-label='Seu progresso'>
        {stats.map(stat => (
          <div key={stat.rotulo} className='home-stat'>
            <span className='home-stat-value'>{stat.valor}</span>
            <span className='home-stat-label'>{stat.rotulo}</span>
          </div>
        ))}
      </section>

      <h3 className='home-section-title'>Trilha recomendada de estudo</h3>
      <section className='home-modes' aria-label='Trilha recomendada de estudo'>
        {MODES.map(mode => (
          <button
            key={mode.key}
            className='home-mode-card'
            onClick={() => onNavigate(mode.key)}
          >
            <span className='home-mode-icon material-symbols-outlined' aria-hidden='true'>{mode.icon}</span>
            <span className='home-mode-step'>Etapa {MODES.indexOf(mode) + 1}</span>
            <span className='home-mode-title'>{mode.titulo}</span>
            <span className='home-mode-text'>{mode.texto}</span>
            <span className='home-mode-action'>{mode.acao} →</span>
          </button>
        ))}
      </section>
    </div>
  )
}

export default HomeMode
