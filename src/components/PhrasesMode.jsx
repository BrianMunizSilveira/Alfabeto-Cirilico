import React, { useState, useEffect, useCallback } from 'react'
import phrasesData, { dialoguesData } from '../data/phrasesData'

// Modo Frases (passo 7 da expansão A1): frases inteiras e mini-diálogos.
// Abas: Aprender frases, Exercícios (montar, completar, ouvir) e Diálogos.
// Áudio em MP3 gravado, como palavras e letras.

const STORAGE_KEY = 'aprenda-cirilico-frases-v1'

const playAudio = (id, rate = 1, onDone) => {
  const audio = new Audio(`${process.env.PUBLIC_URL}/assets/audio/frases/${id}.mp3`)
  audio.playbackRate = rate
  if (onDone) {
    audio.onended = onDone
    audio.onerror = onDone
  }
  audio.play().catch(() => { if (onDone) onDone() })
}

const shuffle = (items) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const tokensOf = (frase) =>
  frase.replace(/[?.!,]/g, '').split(' ').filter(Boolean)

const loadProgress = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (parsed && typeof parsed === 'object') return parsed
  } catch (e) {
    // segue com progresso vazio
  }
  return { totalRespondidas: 0, totalAcertos: 0 }
}

const EXERCISE_TYPES = ['montar', 'completar', 'ouvir']

export function PhrasesMode() {
  const [tab, setTab] = useState('aprender') // aprender | exercicios | dialogos
  const [showReading, setShowReading] = useState(true)
  const [showTranslation, setShowTranslation] = useState(true)
  const [playing, setPlaying] = useState(null)
  const [progress, setProgress] = useState(loadProgress)
  const [openDialogue, setOpenDialogue] = useState(dialoguesData[0].id)
  const [dialogueTranslation, setDialogueTranslation] = useState(true)

  const [exercise, setExercise] = useState(null)
  const [picked, setPicked] = useState([])
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch (e) {
      // sem espaço ou bloqueado: segue sem salvar
    }
  }, [progress])

  const play = (id, rate = 1) => {
    setPlaying(id)
    playAudio(id, rate, () => setPlaying(null))
  }

  const newExercise = useCallback(() => {
    const phrase = phrasesData[Math.floor(Math.random() * phrasesData.length)]
    const type = EXERCISE_TYPES[Math.floor(Math.random() * EXERCISE_TYPES.length)]
    let options = []
    if (type === 'completar') {
      const others = shuffle(
        phrasesData.filter(p => p !== phrase).map(p => p.lacuna)
      ).filter(w => w !== phrase.lacuna).slice(0, 3)
      options = shuffle([phrase.lacuna, ...others])
    } else if (type === 'ouvir') {
      const others = shuffle(phrasesData.filter(p => p !== phrase)).slice(0, 3)
      options = shuffle([phrase, ...others])
    }
    setExercise({
      phrase,
      type,
      options,
      tokens: shuffle(tokensOf(phrase.frase).map((word, i) => ({ word, key: i })))
    })
    setPicked([])
    setSelected(null)
    setChecked(false)
  }, [])

  useEffect(() => {
    if (tab === 'exercicios' && !exercise) newExercise()
  }, [tab, exercise, newExercise])

  const registerResult = (isCorrect) => {
    setProgress(prev => ({
      totalRespondidas: prev.totalRespondidas + 1,
      totalAcertos: prev.totalAcertos + (isCorrect ? 1 : 0)
    }))
  }

  const isExerciseCorrect = () => {
    if (!exercise) return false
    if (exercise.type === 'montar') {
      return picked.map(t => t.word).join(' ') ===
        tokensOf(exercise.phrase.frase).join(' ')
    }
    if (exercise.type === 'completar') {
      return exercise.options[selected] === exercise.phrase.lacuna
    }
    return exercise.options[selected] === exercise.phrase
  }

  const handleCheck = () => {
    if (checked) return
    setChecked(true)
    registerResult(isExerciseCorrect())
  }

  const renderExercise = () => {
    if (!exercise) return null
    const { phrase, type, options, tokens } = exercise
    const correct = checked && isExerciseCorrect()
    const remaining = tokens.filter(t => !picked.includes(t))

    return (
      <div className='words-quiz'>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          {type === 'montar' && (
            <>
              <h3>Monte a frase</h3>
              <p>{phrase.traducao}</p>
            </>
          )}
          {type === 'completar' && (
            <>
              <h3>Complete a frase</h3>
              <div className='words-question-word'>
                {phrase.frase.replace(phrase.lacuna, '___')}
              </div>
              <p>{phrase.traducao}</p>
            </>
          )}
          {type === 'ouvir' && (
            <>
              <h3>Ouça e escolha a frase escrita</h3>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className='words-btn words-btn-primary' onClick={() => play(phrase.id)}>
                  🔊 Ouvir a frase
                </button>
                <button className='words-btn' onClick={() => play(phrase.id, 0.7)}>
                  🐢 Ouvir devagar
                </button>
              </div>
            </>
          )}
        </div>

        {type === 'montar' ? (
          <>
            <div className='phrase-built' aria-live='polite'>
              {picked.length === 0
                ? <span className='phrase-placeholder'>Toque nas palavras na ordem certa…</span>
                : picked.map(token => (
                  <button
                    key={token.key}
                    className='phrase-token picked'
                    onClick={() => !checked && setPicked(picked.filter(t => t !== token))}
                    disabled={checked}
                  >
                    {token.word}
                  </button>
                ))}
            </div>
            <div className='phrase-bank'>
              {remaining.map(token => (
                <button
                  key={token.key}
                  className='phrase-token'
                  onClick={() => !checked && setPicked([...picked, token])}
                  disabled={checked}
                >
                  {token.word}
                </button>
              ))}
            </div>
            {!checked && (
              <div style={{ textAlign: 'center' }}>
                <button
                  className='words-btn words-btn-primary'
                  onClick={handleCheck}
                  disabled={picked.length !== tokens.length}
                >
                  Conferir
                </button>
              </div>
            )}
          </>
        ) : (
          <div className='words-options'>
            {options.map((option, index) => {
              const label = type === 'completar' ? option : option.frase
              const isCorrectOption = type === 'completar'
                ? option === phrase.lacuna
                : option === phrase
              let className = 'words-option'
              if (checked) {
                if (isCorrectOption) className += ' correct'
                else if (index === selected) className += ' incorrect'
                else className += ' dimmed'
              }
              return (
                <button
                  key={label + index}
                  className={className}
                  disabled={checked}
                  onClick={() => { setSelected(index); setChecked(true); registerResult(isCorrectOption) }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        )}

        {checked && (
          <div
            role='status'
            aria-live='polite'
            className={`words-feedback ${correct ? 'correct' : 'incorrect'}`}
          >
            <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px' }}>
              {correct ? '✅ Correto!' : '❌ Quase! A frase certa é:'}
            </div>
            <div>
              <strong style={{ fontSize: '20px' }}>{phrase.frase}</strong>
              {' '}({phrase.leitura}) — {phrase.traducao}
            </div>
            <div className='words-feedback-dica'>💡 {phrase.dica}</div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
              <button className='words-btn' onClick={() => play(phrase.id)}>
                🔊 Ouvir a frase
              </button>
              <button className='words-btn words-btn-primary' onClick={newExercise}>
                Próximo exercício →
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className='words-mode'>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '5px' }}>Frases</h2>
        <p style={{ margin: 0 }}>
          30 frases para usar de verdade e 4 mini-diálogos. Sem verbo
          “ser” no presente: Я программист. Exercícios: {progress.totalAcertos}/{progress.totalRespondidas}
        </p>
      </div>

      <div className='filter-container'>
        <button
          onClick={() => setTab('aprender')}
          className={`filter-btn ${tab === 'aprender' ? 'active' : 'inactive'}`}
        >
          📖 Aprender frases
        </button>
        <button
          onClick={() => setTab('exercicios')}
          className={`filter-btn ${tab === 'exercicios' ? 'active' : 'inactive'}`}
        >
          🧩 Exercícios
        </button>
        <button
          onClick={() => setTab('dialogos')}
          className={`filter-btn ${tab === 'dialogos' ? 'active' : 'inactive'}`}
        >
          💬 Diálogos
        </button>
      </div>

      {tab === 'exercicios' ? renderExercise() : tab === 'dialogos' ? (
        <>
          <div className='filter-container'>
            {dialoguesData.map(dialogue => (
              <button
                key={dialogue.id}
                onClick={() => setOpenDialogue(dialogue.id)}
                className={`filter-btn ${openDialogue === dialogue.id ? 'active' : 'inactive'}`}
              >
                {dialogue.titulo}
              </button>
            ))}
            <button
              onClick={() => setDialogueTranslation(!dialogueTranslation)}
              className={`filter-btn ${dialogueTranslation ? 'active' : 'inactive'}`}
              aria-pressed={dialogueTranslation}
            >
              {dialogueTranslation ? '🙈 Esconder tradução' : '👀 Mostrar tradução'}
            </button>
          </div>

          {dialoguesData
            .filter(dialogue => dialogue.id === openDialogue)
            .map(dialogue => (
              <div key={dialogue.id} className='dialogue'>
                {dialogue.falas.map(fala => (
                  <div
                    key={fala.id}
                    className={`dialogue-line ${fala.quem === 'B' ? 'right' : 'left'}`}
                  >
                    <div className='dialogue-bubble'>
                      <div className='dialogue-phrase'>
                        <strong>{fala.quem}:</strong> {fala.frase}
                        <button
                          className={`audio-btn ${playing === fala.id ? 'playing' : ''}`}
                          onClick={() => play(fala.id)}
                          aria-label={`Ouvir: ${fala.frase}`}
                        >
                          {playing === fala.id ? '🔊…' : '🔊'}
                        </button>
                      </div>
                      <div className='words-card-reading'>({fala.leitura})</div>
                      {dialogueTranslation && (
                        <div className='words-card-translation'>{fala.traducao}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
        </>
      ) : (
        <>
          <div className='filter-container'>
            <button
              onClick={() => setShowReading(!showReading)}
              className={`filter-btn ${showReading ? 'active' : 'inactive'}`}
              aria-pressed={showReading}
            >
              {showReading ? '🙈 Esconder leitura' : '👀 Mostrar leitura'}
            </button>
            <button
              onClick={() => setShowTranslation(!showTranslation)}
              className={`filter-btn ${showTranslation ? 'active' : 'inactive'}`}
              aria-pressed={showTranslation}
            >
              {showTranslation ? '🙈 Esconder tradução' : '👀 Mostrar tradução'}
            </button>
          </div>

          <div className='words-grid'>
            {phrasesData.map(phrase => (
              <div key={phrase.id} className='words-card'>
                <div className='words-card-header'>
                  <span className='phrase-card-text'>{phrase.frase}</span>
                  <button
                    className={`audio-btn ${playing === phrase.id ? 'playing' : ''}`}
                    onClick={() => play(phrase.id)}
                    aria-label={`Ouvir a frase ${phrase.frase}`}
                  >
                    {playing === phrase.id ? '🔊…' : '🔊'}
                  </button>
                </div>
                {showReading && <div className='words-card-reading'>({phrase.leitura})</div>}
                {showTranslation && <div className='words-card-translation'>{phrase.traducao}</div>}
                <div className='card-dica'>💡 {phrase.dica}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default PhrasesMode
