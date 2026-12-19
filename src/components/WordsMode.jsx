import React, { useState, useEffect, useCallback } from 'react'
import wordsData, { WORD_THEMES } from '../data/wordsData'

// Modo Palavras (passo 5 da expansão A1): ler palavras inteiras.
// Cartões com leitura em pt-BR escondível + quiz de leitura em sessão
// de 20, com progresso salvo no navegador e revisão de erros,
// no mesmo espírito do modo Testar do alfabeto.

const STORAGE_KEY = 'aprenda-cirilico-palavras-v1'
const SESSION_SIZE = 20

// Áudio das palavras: MP3 gravado em public/assets/audio/palavras/
// (nome do arquivo = leitura sem acentos), igual às letras do alfabeto.
// Não depende de voz instalada no navegador de quem visita. A voz do
// navegador fica só como reserva, se o MP3 não carregar.
const audioSlug = (leitura) =>
  leitura
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const speakWithBrowserVoice = (word, rate) => {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const speech = new SpeechSynthesisUtterance(word.palavra)
  speech.lang = 'ru-RU'
  speech.rate = rate
  speechSynthesis.speak(speech)
}

const speakWord = (word, rate = 0.85, onDone) => {
  const audio = new Audio(
    `${process.env.PUBLIC_URL}/assets/audio/palavras/${audioSlug(word.leitura)}.mp3`
  )
  audio.playbackRate = rate < 0.85 ? 0.65 : 1
  if (onDone) {
    audio.onended = onDone
    audio.onerror = onDone
  }
  audio.play().catch(() => {
    speakWithBrowserVoice(word, rate)
    if (onDone) setTimeout(onDone, 900)
  })
}

const shuffle = (items) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const loadProgress = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (parsed && typeof parsed === 'object' && parsed.palavras) return parsed
  } catch (e) {
    // segue com progresso vazio
  }
  return { palavras: {}, totalRespondidas: 0, totalAcertos: 0 }
}

// Palavra nunca vista ou mais errada aparece mais, como no alfabeto
const pickWeightedWord = (progress) => {
  const weights = wordsData.map(word => {
    const stats = progress.palavras[word.palavra]
    if (!stats || stats.tentativas === 0) return 3
    const acc = stats.acertos / stats.tentativas
    return 1 + (1 - acc) * 3 + (stats.tentativas < 3 ? 1 : 0)
  })
  const total = weights.reduce((sum, w) => sum + w, 0)
  let random = Math.random() * total
  for (let i = 0; i < wordsData.length; i++) {
    random -= weights[i]
    if (random <= 0) return wordsData[i]
  }
  return wordsData[wordsData.length - 1]
}

const QUESTION_TYPES = ['palavra-traducao', 'traducao-palavra', 'ouvir-palavra']

const generateWordQuestion = (progress, forcedWord = null) => {
  const word = forcedWord || pickWeightedWord(progress)
  const type = QUESTION_TYPES[Math.floor(Math.random() * QUESTION_TYPES.length)]
  const distractors = shuffle(wordsData.filter(w => w !== word)).slice(0, 3)
  const options = shuffle([word, ...distractors])
  return {
    word,
    type,
    options,
    correctIndex: options.indexOf(word)
  }
}

const optionLabel = (question, option) =>
  question.type === 'palavra-traducao' ? option.traducao : option.palavra

export function WordsMode() {
  const [tab, setTab] = useState('aprender') // aprender | flashcard | quiz
  const [showProgress, setShowProgress] = useState(false)
  const [flashWord, setFlashWord] = useState(null)
  const [flashFlipped, setFlashFlipped] = useState(false)
  const [theme, setTheme] = useState('todos')
  const [search, setSearch] = useState('')
  const [playing, setPlaying] = useState(null)

  const playWord = (word, rate) => {
    setPlaying(word.palavra)
    speakWord(word, rate, () => setPlaying(null))
  }
  const [showReading, setShowReading] = useState(true)
  const [showTranslation, setShowTranslation] = useState(true)
  const [progress, setProgress] = useState(loadProgress)

  const [phase, setPhase] = useState('sessao') // sessao | resumo | revisao | revisao-resumo
  const [question, setQuestion] = useState(null)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(0)
  const [sessionErrors, setSessionErrors] = useState([])
  const [reviewQueue, setReviewQueue] = useState([])
  const [reviewIndex, setReviewIndex] = useState(0)
  const [reviewCorrect, setReviewCorrect] = useState(0)
  const [reviewErrors, setReviewErrors] = useState([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch (e) {
      // sem espaço ou bloqueado: o quiz segue sem salvar
    }
  }, [progress])

  const newQuestion = useCallback((forcedWord = null) => {
    setQuestion(generateWordQuestion(progress, forcedWord))
    setSelected(null)
  }, [progress])

  useEffect(() => {
    newQuestion()
    // eslint-disable-next-line
  }, [])

  const startSession = () => {
    setScore(0)
    setAnswered(0)
    setSessionErrors([])
    setPhase('sessao')
    newQuestion()
  }

  const startReview = (words) => {
    const queue = wordsData.filter(w => words.includes(w.palavra))
    if (queue.length === 0) return
    setReviewQueue(queue)
    setReviewIndex(0)
    setReviewCorrect(0)
    setReviewErrors([])
    setPhase('revisao')
    newQuestion(queue[0])
  }

  const handleSelect = (index) => {
    if (selected !== null || !question) return
    setSelected(index)
    const isCorrect = index === question.correctIndex
    const key = question.word.palavra

    setProgress(prev => {
      const stats = prev.palavras[key] || { tentativas: 0, acertos: 0 }
      return {
        palavras: {
          ...prev.palavras,
          [key]: {
            tentativas: stats.tentativas + 1,
            acertos: stats.acertos + (isCorrect ? 1 : 0)
          }
        },
        totalRespondidas: prev.totalRespondidas + 1,
        totalAcertos: prev.totalAcertos + (isCorrect ? 1 : 0)
      }
    })

    if (phase === 'sessao') {
      setAnswered(prev => prev + 1)
      if (isCorrect) setScore(prev => prev + 1)
      else setSessionErrors(prev => prev.includes(key) ? prev : [...prev, key])
    } else if (phase === 'revisao') {
      if (isCorrect) setReviewCorrect(prev => prev + 1)
      else setReviewErrors(prev => prev.includes(key) ? prev : [...prev, key])
    }
  }

  const handleNext = () => {
    if (phase === 'sessao' && answered >= SESSION_SIZE) {
      setPhase('resumo')
      return
    }
    if (phase === 'revisao') {
      const nextIndex = reviewIndex + 1
      if (nextIndex >= reviewQueue.length) {
        setPhase('revisao-resumo')
        return
      }
      setReviewIndex(nextIndex)
      newQuestion(reviewQueue[nextIndex])
      return
    }
    newQuestion()
  }

  const nextFlashcard = useCallback(() => {
    setFlashWord(pickWeightedWord(progress))
    setFlashFlipped(false)
  }, [progress])

  useEffect(() => {
    if (tab === 'flashcard' && !flashWord) nextFlashcard()
  }, [tab, flashWord, nextFlashcard])

  const answerFlashcard = (knew) => {
    if (!flashWord) return
    const key = flashWord.palavra
    setProgress(prev => {
      const stats = prev.palavras[key] || { tentativas: 0, acertos: 0 }
      return {
        palavras: {
          ...prev.palavras,
          [key]: {
            tentativas: stats.tentativas + 1,
            acertos: stats.acertos + (knew ? 1 : 0)
          }
        },
        totalRespondidas: prev.totalRespondidas + 1,
        totalAcertos: prev.totalAcertos + (knew ? 1 : 0)
      }
    })
    setFlashWord(null)
    setFlashFlipped(false)
  }

  const masteryLevel = (word) => {
    const stats = progress.palavras[word.palavra]
    if (!stats || stats.tentativas === 0) return 'sem-dados'
    const acc = stats.acertos / stats.tentativas
    if (acc >= 0.8 && stats.tentativas >= 3) return 'dominada'
    if (acc >= 0.5) return 'quase'
    return 'aprendendo'
  }

  const normalizeText = (text) =>
    text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  const filteredWords = wordsData.filter(w => {
    if (theme !== 'todos' && w.tema !== theme) return false
    if (!search.trim()) return true
    const query = normalizeText(search.trim())
    return (
      normalizeText(w.palavra).includes(query) ||
      normalizeText(w.leitura).includes(query) ||
      normalizeText(w.traducao).includes(query)
    )
  })

  const accuracy = answered > 0 ? Math.round((score / answered) * 100) : 0

  const renderSummary = () => {
    const isSession = phase === 'resumo'
    const errors = isSession ? sessionErrors : reviewErrors
    return (
      <div className='words-summary'>
        <div style={{ fontSize: '48px' }}>{isSession ? '🎉' : '🔁'}</div>
        <h3>{isSession ? 'Sessão de leitura completa!' : 'Revisão completa!'}</h3>
        <p style={{ fontSize: '20px' }}>
          {isSession
            ? `${score} de ${answered} acertos (${accuracy}%)`
            : `${reviewCorrect} de ${reviewQueue.length} acertos na revisão`}
        </p>
        {errors.length > 0 && (
          <div style={{ textAlign: 'left', marginBottom: '25px' }}>
            <strong>Palavras para revisar:</strong>
            <ul style={{ margin: '10px 0 0', paddingLeft: '18px' }}>
              {errors.map(key => {
                const word = wordsData.find(w => w.palavra === key)
                if (!word) return null
                return (
                  <li key={key} style={{ marginBottom: '6px' }}>
                    <strong>{word.palavra}</strong> ({word.leitura}) — {word.traducao}
                    {' '}· 💡 {word.dica}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {errors.length > 0 && (
            <button className='words-btn words-btn-review' onClick={() => startReview(errors)}>
              🔁 Revisar meus erros ({errors.length})
            </button>
          )}
          <button className='words-btn words-btn-primary' onClick={startSession}>
            Nova sessão de {SESSION_SIZE}
          </button>
        </div>
      </div>
    )
  }

  const renderQuiz = () => {
    if (phase === 'resumo' || phase === 'revisao-resumo') return renderSummary()
    if (!question) return null
    const showFeedback = selected !== null
    const isCorrect = selected === question.correctIndex

    return (
      <div className='words-quiz'>
        {phase === 'sessao' ? (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
              <span>Sessão de leitura — {SESSION_SIZE} perguntas</span>
              <span>{answered}/{SESSION_SIZE} respondidas · {score} acertos</span>
            </div>
            <div
              role='progressbar'
              aria-valuenow={answered}
              aria-valuemin={0}
              aria-valuemax={SESSION_SIZE}
              aria-label='Progresso da sessão de leitura'
              className='words-progress-track'
            >
              <div
                className='words-progress-bar'
                style={{ width: `${(answered / SESSION_SIZE) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <div className='words-review-banner'>
            🔁 Revisão de erros — palavra {reviewIndex + 1} de {reviewQueue.length}
          </div>
        )}

        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          {question.type === 'palavra-traducao' && (
            <>
              <h3>O que significa esta palavra?</h3>
              <div className='words-question-word'>{question.word.palavra}</div>
              <button className='words-btn' onClick={() => playWord(question.word)}>
                🔊 Ouvir
              </button>
            </>
          )}
          {question.type === 'traducao-palavra' && (
            <>
              <h3>Como se escreve em russo?</h3>
              <div className='words-question-word'>{question.word.traducao}</div>
            </>
          )}
          {question.type === 'ouvir-palavra' && (
            <>
              <h3>Ouça e escolha a palavra escrita</h3>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className='words-btn words-btn-primary' onClick={() => playWord(question.word)}>
                  🔊 Ouvir a palavra
                </button>
                <button className='words-btn' onClick={() => playWord(question.word, 0.6)}>
                  🐢 Ouvir devagar
                </button>
              </div>
            </>
          )}
        </div>

        <div className='words-options'>
          {question.options.map((option, index) => {
            let className = 'words-option'
            if (showFeedback) {
              if (index === question.correctIndex) className += ' correct'
              else if (index === selected) className += ' incorrect'
              else className += ' dimmed'
            }
            return (
              <button
                key={option.palavra}
                className={className}
                onClick={() => handleSelect(index)}
                disabled={showFeedback}
              >
                {optionLabel(question, option)}
              </button>
            )
          })}
        </div>

        {showFeedback && (
          <div role='status' aria-live='polite' className={`words-feedback ${isCorrect ? 'correct' : 'incorrect'}`}>
            <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '8px' }}>
              {isCorrect ? '✅ Correto!' : '❌ Incorreto!'}
            </div>
            <div>
              <strong style={{ fontSize: '22px' }}>{question.word.palavra}</strong>
              {' '}({question.word.leitura}) — {question.word.traducao}
            </div>
            {!isCorrect && (
              <div style={{ marginTop: '6px' }}>
                Você marcou: <strong>{optionLabel(question, question.options[selected])}</strong>
              </div>
            )}
            <div className='words-feedback-dica'>💡 {question.word.dica}</div>
            <button
              className='words-btn words-btn-primary'
              style={{ marginTop: '15px' }}
              onClick={handleNext}
            >
              {phase === 'sessao' && answered >= SESSION_SIZE
                ? 'Ver resumo da sessão →'
                : phase === 'revisao' && reviewIndex + 1 >= reviewQueue.length
                  ? 'Ver resultado da revisão →'
                  : 'Próxima Pergunta →'}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className='words-mode'>
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h2 style={{ marginBottom: '5px' }}>Palavras</h2>
        <p style={{ margin: 0 }}>
          200 palavras por tema: leia em voz alta, esconda a leitura
          quando der e teste no quiz. Total salvo: {progress.totalAcertos}/{progress.totalRespondidas}
        </p>
      </div>

      <div className='filter-container'>
        <button
          onClick={() => setTab('aprender')}
          className={`filter-btn ${tab === 'aprender' ? 'active' : 'inactive'}`}
        >
          📖 Aprender palavras
        </button>
        <button
          onClick={() => setTab('flashcard')}
          className={`filter-btn ${tab === 'flashcard' ? 'active' : 'inactive'}`}
        >
          🃏 Flashcards
        </button>
        <button
          onClick={() => setTab('quiz')}
          className={`filter-btn ${tab === 'quiz' ? 'active' : 'inactive'}`}
        >
          🧠 Quiz de leitura
        </button>
        <button
          onClick={() => setShowProgress(!showProgress)}
          className={`filter-btn ${showProgress ? 'active' : 'inactive'}`}
          aria-pressed={showProgress}
        >
          📊 Meu progresso
        </button>
      </div>

      {showProgress && (
        <div className='words-progress-map'>
          <strong>Mapa de domínio das 200 palavras</strong>
          <div style={{ fontSize: '13px', margin: '6px 0 12px' }}>
            ⚪ sem dados · 🔴 aprendendo (&lt;50%) · 🟡 quase lá (50%+) ·
            🟢 dominada (80%+ em 3+ tentativas)
          </div>
          <div className='words-mastery-grid'>
            {wordsData.map(word => {
              const stats = progress.palavras[word.palavra]
              const pct = stats && stats.tentativas > 0
                ? Math.round((stats.acertos / stats.tentativas) * 100)
                : null
              return (
                <div
                  key={word.palavra}
                  className={`words-mastery-cell ${masteryLevel(word)}`}
                  title={`${word.palavra} (${word.leitura}) — ${word.traducao}${pct !== null ? ` · ${pct}%` : ''}`}
                >
                  <span>{word.palavra}</span>
                  {pct !== null && <small>{pct}%</small>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'aprender' && (
        <div className='words-search'>
          <label className='visually-hidden' htmlFor='words-search-input'>
            Buscar palavra em português, leitura ou cirílico
          </label>
          <input
            id='words-search-input'
            type='search'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='🔍 Buscar palavra (português, leitura ou cirílico)…'
          />
          {search.trim() && (
            <span aria-live='polite'>
              {filteredWords.length} {filteredWords.length === 1 ? 'palavra encontrada' : 'palavras encontradas'}
            </span>
          )}
        </div>
      )}

      {tab === 'quiz' ? renderQuiz() : tab === 'flashcard' ? (
        <div className={`words-quiz flashcard ${flashFlipped ? 'flipped' : ''}`} style={{ textAlign: 'center' }}>
          {flashWord && (
            <>
              <div className='words-question-word'>{flashWord.palavra}</div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
                <button className='words-btn' onClick={() => playWord(flashWord)}>
                  🔊 Ouvir
                </button>
                {!flashFlipped && (
                  <button className='words-btn words-btn-primary' onClick={() => setFlashFlipped(true)}>
                    Virar cartão
                  </button>
                )}
              </div>
              {flashFlipped && (
                <>
                  <div style={{ fontSize: '20px', marginBottom: '6px' }}>
                    ({flashWord.leitura}) — <strong>{flashWord.traducao}</strong>
                  </div>
                  <div className='words-feedback-dica' style={{ marginBottom: '20px' }}>
                    💡 {flashWord.dica}
                  </div>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className='words-btn' onClick={() => answerFlashcard(false)}>
                      ❌ Ainda não sei
                    </button>
                    <button className='words-btn words-btn-primary' onClick={() => answerFlashcard(true)}>
                      ✅ Já sei
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          <div className='filter-container'>
            {WORD_THEMES.map(option => {
              const count = option.key === 'todos'
                ? wordsData.length
                : wordsData.filter(w => w.tema === option.key).length
              return (
                <button
                  key={option.key}
                  onClick={() => setTheme(option.key)}
                  className={`filter-btn ${theme === option.key ? 'active' : 'inactive'}`}
                >
                  {option.label} ({count})
                </button>
              )
            })}
          </div>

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
            {filteredWords.map(word => {
              const stats = progress.palavras[word.palavra]
              return (
                <div key={word.palavra} className='words-card'>
                  <div className='words-card-header'>
                    <span className='words-card-word'>{word.palavra}</span>
                    <button
                      className={`audio-btn ${playing === word.palavra ? 'playing' : ''}`}
                      onClick={() => playWord(word)}
                      title={`Ouvir: ${word.palavra}`}
                      aria-label={`Ouvir a palavra ${word.palavra}`}
                    >
                      {playing === word.palavra ? '🔊…' : '🔊'}
                    </button>
                  </div>
                  {showReading && <div className='words-card-reading'>({word.leitura})</div>}
                  {showTranslation && <div className='words-card-translation'>{word.traducao}</div>}
                  <div className='card-dica'>💡 {word.dica}</div>
                  {stats && stats.tentativas > 0 && (
                    <div className='words-card-stats'>
                      No quiz: {stats.acertos}/{stats.tentativas}
                      {' '}({Math.round((stats.acertos / stats.tentativas) * 100)}%)
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

export default WordsMode
