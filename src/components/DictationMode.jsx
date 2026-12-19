import React, { useState, useEffect, useCallback } from 'react'
import wordsData from '../data/wordsData'

// Modo Ditado (passo 8 da expansão A1): ouvir a palavra e escrevê-la em
// cirílico no teclado virtual ЙЦУКЕН, com correção letra a letra.
// Revisão espaçada simples: acertou, a palavra volta em 1, 3, 7, 14 dias
// (dobrando até 30); errou, volta amanhã. Palavras vencidas vêm primeiro.

const STORAGE_KEY = 'aprenda-cirilico-ditado-v1'
const DAY = 24 * 60 * 60 * 1000

const KEYBOARD_ROWS = [
  'йцукенгшщзхъ',
  'фывапролджэ',
  'ячсмитьбюё'
]

const audioSlug = (leitura) =>
  leitura
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const playWord = (word, rate = 1) => {
  const audio = new Audio(
    `${process.env.PUBLIC_URL}/assets/audio/palavras/${audioSlug(word.leitura)}.mp3`
  )
  audio.playbackRate = rate
  audio.play().catch(() => {})
}

// Ё costuma ser escrito Е: as duas grafias valem.
const normalizeWord = (text) => text.toLowerCase().replace(/ё/g, 'е')

const loadState = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (parsed && typeof parsed === 'object') {
      return {
        schedule: parsed.schedule || {},
        totalRespondidas: parsed.totalRespondidas || 0,
        totalAcertos: parsed.totalAcertos || 0
      }
    }
  } catch (e) {
    // segue com estado vazio
  }
  return { schedule: {}, totalRespondidas: 0, totalAcertos: 0 }
}

export function DictationMode() {
  const [state, setState] = useState(loadState)
  const [current, setCurrent] = useState(null)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState(false)
  const [showHint, setShowHint] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (e) {
      // sem espaço ou bloqueado: segue sem salvar
    }
  }, [state])

  const pickNext = useCallback((schedule, avoid) => {
    const now = Date.now()
    const due = wordsData.filter(word => {
      const entry = schedule[word.palavra]
      return entry && entry.next <= now && word !== avoid
    })
    const fresh = wordsData.filter(
      word => !schedule[word.palavra] && word !== avoid
    )
    const pool = due.length > 0 ? due : fresh.length > 0 ? fresh : wordsData
    return pool[Math.floor(Math.random() * pool.length)]
  }, [])

  useEffect(() => {
    if (!current) setCurrent(pickNext(state.schedule, null))
    // só na primeira abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!current) return null

  const now = Date.now()
  const dueCount = wordsData.filter(word => {
    const entry = state.schedule[word.palavra]
    return entry && entry.next <= now
  }).length
  const learnedCount = Object.keys(state.schedule).length
  const isCorrect =
    checked && normalizeWord(typed) === normalizeWord(current.palavra)

  const handleCheck = () => {
    if (checked || typed.length === 0) return
    const correct = normalizeWord(typed) === normalizeWord(current.palavra)
    setChecked(true)
    setState(prev => {
      const previous = prev.schedule[current.palavra]
      const interval = correct
        ? Math.min(previous ? previous.interval * 2 : 1, 30)
        : 1
      return {
        schedule: {
          ...prev.schedule,
          [current.palavra]: { interval, next: Date.now() + interval * DAY }
        },
        totalRespondidas: prev.totalRespondidas + 1,
        totalAcertos: prev.totalAcertos + (correct ? 1 : 0)
      }
    })
  }

  const handleNext = () => {
    setCurrent(pickNext(state.schedule, current))
    setTyped('')
    setChecked(false)
    setShowHint(false)
  }

  const renderDiff = () => {
    const target = current.palavra
    const length = Math.max(target.length, typed.length)
    return (
      <div className='dictation-diff' aria-live='polite'>
        {Array.from({ length }, (_, i) => {
          const expected = target[i] || '·'
          const got = typed[i]
          const ok = got && normalizeWord(got) === normalizeWord(expected)
          return (
            <span key={i} className={`dictation-letter ${ok ? 'ok' : 'wrong'}`}>
              {expected}
            </span>
          )
        })}
      </div>
    )
  }

  return (
    <div className='words-mode'>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '5px' }}>Ditado</h2>
        <p style={{ margin: 0 }}>
          Ouça a palavra e escreva em cirílico. Revisão de hoje:{' '}
          {dueCount} {dueCount === 1 ? 'palavra vencida' : 'palavras vencidas'}
          {' · '}{learnedCount} já entraram na revisão
          {' · '}placar {state.totalAcertos}/{state.totalRespondidas}
        </p>
      </div>

      <div className='words-quiz'>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className='words-btn words-btn-primary' onClick={() => playWord(current)}>
              🔊 Ouvir a palavra
            </button>
            <button className='words-btn' onClick={() => playWord(current, 0.65)}>
              🐢 Ouvir devagar
            </button>
            {!checked && (
              <button
                className='words-btn'
                onClick={() => setShowHint(!showHint)}
                aria-pressed={showHint}
              >
                💡 {showHint ? 'Esconder dica' : 'Dica'}
              </button>
            )}
          </div>
          {showHint && !checked && (
            <p style={{ marginTop: '12px' }}>
              Significa “{current.traducao}” e se lê ({current.leitura}).
            </p>
          )}
        </div>

        <div className='dictation-input' aria-live='polite'>
          {typed || <span className='phrase-placeholder'>escreva aqui…</span>}
        </div>

        {checked ? (
          <div
            role='status'
            aria-live='polite'
            className={`words-feedback ${isCorrect ? 'correct' : 'incorrect'}`}
          >
            <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px' }}>
              {isCorrect ? '✅ Correto!' : `❌ Você escreveu “${typed}”. A palavra é:`}
            </div>
            {renderDiff()}
            <div style={{ marginTop: '8px' }}>
              <strong style={{ fontSize: '20px' }}>{current.palavra}</strong>
              {' '}({current.leitura}) — {current.traducao}
            </div>
            <div className='words-feedback-dica'>💡 {current.dica}</div>
            <div style={{ marginTop: '8px' }}>
              {isCorrect
                ? 'Ela volta para revisão em alguns dias — quanto mais você acerta, maior o intervalo.'
                : 'Ela volta amanhã para você tentar de novo.'}
            </div>
            <div style={{ marginTop: '15px' }}>
              <button className='words-btn words-btn-primary' onClick={handleNext}>
                Próxima palavra →
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className='cyrillic-keyboard' role='group' aria-label='Teclado cirílico'>
              {KEYBOARD_ROWS.map(row => (
                <div key={row} className='keyboard-row'>
                  {row.split('').map(letter => (
                    <button
                      key={letter}
                      className='keyboard-key'
                      onClick={() => setTyped(typed + letter)}
                      aria-label={`Letra ${letter}`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ))}
              <div className='keyboard-row'>
                <button
                  className='keyboard-key wide'
                  onClick={() => setTyped(typed.slice(0, -1))}
                  disabled={typed.length === 0}
                >
                  ⌫ Apagar
                </button>
                <button
                  className='keyboard-key wide primary'
                  onClick={handleCheck}
                  disabled={typed.length === 0}
                >
                  Conferir
                </button>
              </div>
            </div>
            <p style={{ textAlign: 'center', marginTop: '12px' }}>
              Teclado ЙЦУКЕН, o mesmo layout dos teclados russos de verdade.
              Escrever ё ou е: os dois valem.
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default DictationMode
