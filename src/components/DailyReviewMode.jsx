import React, { useMemo, useState } from 'react'
import alphabetData from '../data/alphabetData'
import wordsData from '../data/wordsData'
import phrasesData from '../data/phrasesData'

// Revisão do dia guiada (V2.3.0): uma sessão curta montada a partir do
// progresso que os outros modos já salvam — palavras vencidas do ditado,
// letras mais fracas, palavras pouco vistas e uma frase. Responder aqui
// atualiza os mesmos progressos, então nada se perde entre os modos.

const DAY = 24 * 60 * 60 * 1000
const DAILY_KEY = 'aprenda-cirilico-revisao-dia-v1'

const readJson = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch (e) {
    return null
  }
}

const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    // segue sem salvar
  }
}

const shuffle = (list) => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const audioSlug = (leitura) =>
  leitura
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const playAudio = (path) => {
  const audio = new Audio(`${process.env.PUBLIC_URL}${path}`)
  audio.play().catch(() => {})
}

const optionsFor = (correct, pool, pick) => {
  const wrong = shuffle(pool.filter(item => pick(item) !== correct))
    .slice(0, 3)
    .map(pick)
  return shuffle([correct, ...wrong])
}

const accuracy = (entry) =>
  entry && entry.tentativas > 0 ? entry.acertos / entry.tentativas : -1

function buildSession() {
  const alphabet = readJson('aprenda-cirilico-progresso-v1')
  const words = readJson('aprenda-cirilico-palavras-v1')
  const dictation = readJson('aprenda-cirilico-ditado-v1')
  const now = Date.now()
  const items = []

  // 1) Palavras vencidas da revisão espaçada (até 5)
  const dueWords = wordsData.filter(word => {
    const entry = dictation && dictation.schedule && dictation.schedule[word.palavra]
    return entry && entry.next <= now
  })
  shuffle(dueWords).slice(0, 5).forEach(word => {
    items.push({
      kind: 'due-word',
      tag: 'Vencida na revisão',
      prompt: 'O que significa esta palavra?',
      display: word.palavra,
      audio: `/assets/audio/palavras/${audioSlug(word.leitura)}.mp3`,
      correct: word.traducao,
      options: optionsFor(word.traducao, wordsData, item => item.traducao),
      explain: `${word.palavra} (${word.leitura}) — ${word.traducao}. ${word.dica}`,
      word
    })
  })

  // 2) Letras mais fracas (até 4): menor acurácia primeiro, nunca vistas depois
  const letterProgress =
    alphabet && alphabet.progresso && alphabet.progresso.letras
      ? alphabet.progresso.letras
      : {}
  const weakLetters = [...alphabetData]
    .filter(letter => letter.grupo !== 'sinal')
    .sort((a, b) => {
      const accA = accuracy(letterProgress[a.minuscula])
      const accB = accuracy(letterProgress[b.minuscula])
      const scoreA = accA === -1 ? 0.5 : accA
      const scoreB = accB === -1 ? 0.5 : accB
      return scoreA - scoreB
    })
    .slice(0, 4)
  weakLetters.forEach(letter => {
    items.push({
      kind: 'letter',
      tag: 'Letra para reforçar',
      prompt: 'Como soa esta letra?',
      display: `${letter.maiuscula} ${letter.minuscula}`,
      audio: `/assets/audio/${letter.minuscula}.mp3`,
      correct: letter.pronuncia,
      options: optionsFor(letter.pronuncia, alphabetData, item => item.pronuncia),
      explain: `${letter.maiuscula} ${letter.minuscula} soa “${letter.pronuncia}”. ${letter.dica} Exemplo: ${letter.exemplo}.`,
      letter
    })
  })

  // 3) Palavras pouco vistas ou fracas (até 2), fora das vencidas
  const wordProgress = words && words.palavras ? words.palavras : {}
  const dueSet = new Set(dueWords.map(word => word.palavra))
  const weakWords = wordsData
    .filter(word => !dueSet.has(word.palavra))
    .sort((a, b) => {
      const accA = accuracy(wordProgress[a.palavra])
      const accB = accuracy(wordProgress[b.palavra])
      const scoreA = accA === -1 ? 0.4 : accA
      const scoreB = accB === -1 ? 0.4 : accB
      return scoreA - scoreB
    })
    .slice(0, 2)
  weakWords.forEach(word => {
    items.push({
      kind: 'word',
      tag: 'Palavra para fixar',
      prompt: 'O que significa esta palavra?',
      display: word.palavra,
      audio: `/assets/audio/palavras/${audioSlug(word.leitura)}.mp3`,
      correct: word.traducao,
      options: optionsFor(word.traducao, wordsData, item => item.traducao),
      explain: `${word.palavra} (${word.leitura}) — ${word.traducao}. ${word.dica}`,
      word
    })
  })

  // 4) Uma frase com lacuna
  const phrase = phrasesData[Math.floor(Math.random() * phrasesData.length)]
  const lacunaPool = phrasesData
    .map(item => item.lacuna)
    .filter(word => word && word !== phrase.lacuna)
  items.push({
    kind: 'phrase',
    tag: 'Frase do dia',
    prompt: 'Qual palavra completa a frase?',
    display: phrase.frase.replace(phrase.lacuna, '___'),
    audio: `/assets/audio/frases/${phrase.id}.mp3`,
    correct: phrase.lacuna,
    options: shuffle([phrase.lacuna, ...shuffle(lacunaPool).slice(0, 3)]),
    explain: `${phrase.frase} (${phrase.leitura}) — ${phrase.traducao} ${phrase.dica}`,
    phrase
  })

  return shuffle(items)
}

function recordAnswer(item, correct) {
  if (item.kind === 'letter') {
    const saved = readJson('aprenda-cirilico-progresso-v1') || {}
    const progresso = saved.progresso || { letras: {}, totalRespondidas: 0, totalAcertos: 0, melhorSequencia: 0, sessoes: [] }
    const key = item.letter.minuscula
    const entry = progresso.letras[key] || { tentativas: 0, acertos: 0 }
    progresso.letras = {
      ...progresso.letras,
      [key]: { tentativas: entry.tentativas + 1, acertos: entry.acertos + (correct ? 1 : 0) }
    }
    progresso.totalRespondidas = (progresso.totalRespondidas || 0) + 1
    progresso.totalAcertos = (progresso.totalAcertos || 0) + (correct ? 1 : 0)
    writeJson('aprenda-cirilico-progresso-v1', { ...saved, progresso })
  }

  if (item.kind === 'word' || item.kind === 'due-word') {
    const saved = readJson('aprenda-cirilico-palavras-v1') || {}
    const palavras = saved.palavras || {}
    const entry = palavras[item.word.palavra] || { tentativas: 0, acertos: 0 }
    writeJson('aprenda-cirilico-palavras-v1', {
      ...saved,
      palavras: {
        ...palavras,
        [item.word.palavra]: {
          tentativas: entry.tentativas + 1,
          acertos: entry.acertos + (correct ? 1 : 0)
        }
      },
      totalRespondidas: (saved.totalRespondidas || 0) + 1,
      totalAcertos: (saved.totalAcertos || 0) + (correct ? 1 : 0)
    })
  }

  if (item.kind === 'due-word') {
    const saved = readJson('aprenda-cirilico-ditado-v1') || { schedule: {}, totalRespondidas: 0, totalAcertos: 0 }
    const previous = saved.schedule[item.word.palavra]
    const interval = correct ? Math.min(previous ? previous.interval * 2 : 1, 30) : 1
    writeJson('aprenda-cirilico-ditado-v1', {
      ...saved,
      schedule: {
        ...saved.schedule,
        [item.word.palavra]: { interval, next: Date.now() + interval * DAY }
      }
    })
  }

  if (item.kind === 'phrase') {
    const saved = readJson('aprenda-cirilico-frases-v1') || { totalRespondidas: 0, totalAcertos: 0 }
    writeJson('aprenda-cirilico-frases-v1', {
      ...saved,
      totalRespondidas: (saved.totalRespondidas || 0) + 1,
      totalAcertos: (saved.totalAcertos || 0) + (correct ? 1 : 0)
    })
  }
}

export function DailyReviewMode({ onNavigate }) {
  const [sessionKey, setSessionKey] = useState(0)
  const items = useMemo(() => buildSession(), [sessionKey])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [results, setResults] = useState([])

  const finished = index >= items.length
  const current = items[index]
  const score = results.filter(result => result.correct).length
  const errors = results.filter(result => !result.correct)

  const answer = (option) => {
    if (selected !== null || !current) return
    const correct = option === current.correct
    setSelected(option)
    setResults(prev => [...prev, { item: current, correct }])
    recordAnswer(current, correct)
  }

  const next = () => {
    if (index + 1 >= items.length) {
      writeJson(DAILY_KEY, {
        date: new Date().toISOString().slice(0, 10),
        acertos: score,
        total: items.length
      })
    }
    setSelected(null)
    setIndex(index + 1)
  }

  const restart = () => {
    setIndex(0)
    setSelected(null)
    setResults([])
    setSessionKey(sessionKey + 1)
  }

  if (finished) {
    return (
      <div className='words-mode'>
        <div className='words-summary daily-summary'>
          <span className='material-symbols-outlined daily-summary-icon' aria-hidden='true'>celebration</span>
          <h2>Revisão de hoje feita</h2>
          <p className='daily-summary-score'>{score}/{items.length} acertos</p>
          <p>
            {errors.length === 0
              ? 'Sem erros. O que você revisou volta espaçado nos próximos dias.'
              : 'O que escapou volta amanhã na revisão — é assim que fixa.'}
          </p>
          {errors.length > 0 && (
            <ul className='daily-errors'>
              {errors.map((result, i) => (
                <li key={i}>{result.item.explain}</li>
              ))}
            </ul>
          )}
          <div className='daily-actions'>
            <button className='words-btn words-btn-primary' onClick={restart}>
              Fazer outra sessão
            </button>
            <button className='words-btn' onClick={() => onNavigate('inicio')}>
              Voltar ao início
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='words-mode'>
      <div className='daily-header'>
        <h2>Revisão do dia</h2>
        <p>
          Sessão curta montada do seu progresso: vencidas, letras fracas,
          palavras e uma frase.
        </p>
      </div>

      <div className='words-quiz daily-quiz'>
        <div className='daily-progress' aria-label={`Item ${index + 1} de ${items.length}`}>
          <div className='words-progress-track'>
            <div
              className='words-progress-bar'
              style={{ width: `${(index / items.length) * 100}%` }}
            />
          </div>
          <span>{index + 1}/{items.length}</span>
        </div>

        <p className='daily-tag'>{current.tag}</p>
        <p className='daily-prompt'>{current.prompt}</p>
        <div className='daily-display'>{current.display}</div>
        <div className='daily-audio'>
          <button className='words-btn' onClick={() => playAudio(current.audio)}>
            <span className='material-symbols-outlined' aria-hidden='true'>volume_up</span>
            Ouvir
          </button>
        </div>

        <div className='words-options daily-options'>
          {current.options.map(option => {
            const state =
              selected === null
                ? ''
                : option === current.correct
                  ? 'correct'
                  : option === selected
                    ? 'incorrect'
                    : 'dimmed'
            return (
              <button
                key={option}
                className={`words-option ${state}`}
                onClick={() => answer(option)}
                disabled={selected !== null}
              >
                {option}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <div
            role='status'
            aria-live='polite'
            className={`words-feedback ${selected === current.correct ? 'correct' : 'incorrect'}`}
          >
            <strong>{selected === current.correct ? 'Correto!' : 'Quase!'}</strong>
            <p>{current.explain}</p>
            <button className='words-btn words-btn-primary' onClick={next}>
              {index + 1 >= items.length ? 'Ver resumo' : 'Próximo'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default DailyReviewMode
