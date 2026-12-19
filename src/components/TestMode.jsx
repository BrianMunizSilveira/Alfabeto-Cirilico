import React, { useState, useEffect, useCallback, useMemo } from 'react'
import alphabetData from '../data/alphabetData'

// Ícones SVG
const TrophyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </svg>
)

const FlameIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
)

const TrendingUpIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </svg>
)

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M12 1v6m0 6v6m0-6h6m-6 0H6m12.22-6.22l-4.24 4.24M10.02 10.02l-4.24 4.24m12.44 0l-4.24-4.24M10.02 13.98l-4.24-4.24" />
  </svg>
)

const ResetIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
)

const QUESTION_TYPES = [
  { id: 'pronuncia-letra', weight: 2, label: 'Pronúncia → Letra' },
  { id: 'letra-pronuncia', weight: 2, label: 'Letra → Pronúncia' },
  { id: 'exemplo-letra', weight: 1.5, label: 'Palavra → Letra' },
  { id: 'som-letra', weight: 1.5, label: 'Som → Letra' },
  { id: 'letra-som', weight: 1, label: 'Letra → Som' },
  { id: 'palavra-completa', weight: 1, label: 'Completar Palavra' }
]

const DIFFICULTY_LEVELS = {
  facil: { options: 3, label: 'Fácil' },
  medio: { options: 4, label: 'Médio' },
  dificil: { options: 5, label: 'Difícil' }
}

// ---- Passo 3: progresso que acumula ----
// Tudo fica salvo no navegador (localStorage), sem conta e sem servidor:
// acertos e erros por letra, total geral, melhor sequência, últimas
// sessões e as preferências de dificuldade/tipos de pergunta.
const STORAGE_KEY = 'aprenda-cirilico-progresso-v1'
const SESSION_SIZE = 20

const emptyProgress = () => ({
  letras: {},
  totalRespondidas: 0,
  totalAcertos: 0,
  melhorSequencia: 0,
  sessoes: []
})

const loadStored = () => {
  const fallback = {
    progresso: emptyProgress(),
    difficulty: 'medio',
    enabledTypes: QUESTION_TYPES.map(t => t.id)
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    return {
      progresso: { ...emptyProgress(), ...(parsed.progresso || {}) },
      difficulty: DIFFICULTY_LEVELS[parsed.difficulty] ? parsed.difficulty : 'medio',
      enabledTypes: Array.isArray(parsed.enabledTypes) && parsed.enabledTypes.length > 0
        ? parsed.enabledTypes.filter(id => QUESTION_TYPES.some(t => t.id === id))
        : fallback.enabledTypes
    }
  } catch (e) {
    return fallback
  }
}

const letterStats = (progresso, letter) =>
  progresso.letras[letter.minuscula] || { tentativas: 0, acertos: 0 }

const letterAccuracy = (stats) =>
  stats.tentativas > 0 ? stats.acertos / stats.tentativas : null

// Sorteio ponderado: letra nunca vista e letra que você mais erra
// aparecem mais; letra dominada aparece menos, mas nunca some de vez
const pickWeightedLetter = (pool, progresso) => {
  const weights = pool.map(letter => {
    const stats = letterStats(progresso, letter)
    if (stats.tentativas === 0) return 3
    const acc = letterAccuracy(stats)
    return 1 + (1 - acc) * 3 + (stats.tentativas < 3 ? 1 : 0)
  })
  const total = weights.reduce((sum, w) => sum + w, 0)
  let random = Math.random() * total
  for (let i = 0; i < pool.length; i++) {
    random -= weights[i]
    if (random <= 0) return pool[i]
  }
  return pool[pool.length - 1]
}

// Nível de domínio para o mapa de progresso
const masteryLevel = (stats) => {
  if (stats.tentativas === 0) return { label: 'sem dados', bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }
  const acc = letterAccuracy(stats)
  if (acc >= 0.8 && stats.tentativas >= 3) return { label: 'dominada', bg: '#1e3a5f', color: 'white' }
  if (acc >= 0.5) return { label: 'quase lá', bg: '#f3e5c3', color: '#292524' }
  return { label: 'aprendendo', bg: '#93000b', color: 'white' }
}

// Áudio da letra: usa os MP3 de public/assets/audio e, se o arquivo
// falhar, cai para a voz do navegador em russo (mesma ideia do Aprender).
// playbackRate menor que 1 toca mais devagar, para treinar o ouvido.
const playLetterAudio = (letter, playbackRate = 1) => {
  let fallbackUsed = false
  const speakFallback = () => {
    if (fallbackUsed) return
    fallbackUsed = true
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
      const speech = new SpeechSynthesisUtterance(letter.minuscula)
      speech.lang = 'ru-RU'
      speech.rate = 0.8 * playbackRate
      speechSynthesis.speak(speech)
    }
  }
  const audio = new Audio(`/assets/audio/${letter.minuscula}.mp3`)
  audio.playbackRate = playbackRate
  audio.onerror = speakFallback
  audio.play().catch(speakFallback)
}

// Utilitários

// Embaralha uma cópia da lista (Fisher-Yates)
const shuffle = (items) => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// A palavra do exemplo é a primeira palavra do campo exemplo:
// "вода (vadá) — água" vira só "вода"
const getExampleWord = (letter) => letter.exemplo.split(' ')[0]

const getDisplay = (letter, type) => {
  switch (type) {
    case 'letra-pronuncia':
      return letter.pronuncia
    case 'pronuncia-letra':
    case 'exemplo-letra':
    case 'palavra-completa':
    case 'som-letra':
      return `${letter.maiuscula} ${letter.minuscula}`
    case 'letra-som':
      // Na tela a alternativa é só "Opção N" + botão de ouvir,
      // para a pronúncia escrita não entregar a resposta
      return letter.pronuncia
    default:
      return ''
  }
}

// Letras que um brasileiro confunde entre si: são os melhores
// distratores, porque errar para uma delas ensina a diferença
const GRUPOS_CONFUNDIVEIS = [
  ['б', 'в'],
  ['н', 'п'],
  ['р', 'я'],
  ['ш', 'щ'],
  ['е', 'ё', 'э'],
  ['и', 'й'],
  ['ъ', 'ь'],
  ['з', 'э']
]

const isConfundivel = (a, b) =>
  GRUPOS_CONFUNDIVEIS.some(grupo =>
    grupo.includes(a.minuscula) && grupo.includes(b.minuscula)
  )

// Ъ e Ь não têm som próprio, então nunca são a resposta nestes tipos
const TIPOS_SEM_SINAIS = ['pronuncia-letra', 'som-letra', 'letra-som']

const generateIncorrectOptions = (correctLetter, type, allLetters, numOptions = 3) => {
  const word = getExampleWord(correctLetter).toLowerCase()
  // Nenhuma alternativa pode repetir o texto/pronúncia de outra
  const usedDisplays = new Set([getDisplay(correctLetter, type)])

  const isValid = (letter) => {
    if (letter === correctLetter) return false
    if (usedDisplays.has(getDisplay(letter, type))) return false
    // Sem pergunta ambígua: em Palavra→Letra e Completar Palavra,
    // uma alternativa errada não pode ser letra presente na palavra
    // (antes "Зоя" aceitava З e О, mas só uma contava como certa)
    if (
      (type === 'exemplo-letra' || type === 'palavra-completa') &&
      word.includes(letter.minuscula)
    ) {
      return false
    }
    return true
  }

  // Ordem de preferência dos distratores: confundíveis, depois
  // falsas amigas entre si, depois o mesmo grupo, e só então o resto
  const tiers = [
    allLetters.filter(letter => isConfundivel(correctLetter, letter)),
    correctLetter.falsaAmiga
      ? allLetters.filter(letter => letter.falsaAmiga)
      : [],
    allLetters.filter(letter => letter.grupo === correctLetter.grupo),
    allLetters
  ]

  const incorrectOptions = []
  for (const tier of tiers) {
    for (const letter of shuffle(tier)) {
      if (incorrectOptions.length >= numOptions) break
      if (!isValid(letter)) continue
      incorrectOptions.push(letter)
      usedDisplays.add(getDisplay(letter, type))
    }
    if (incorrectOptions.length >= numOptions) break
  }

  return incorrectOptions
}

const generateQuestion = (difficulty, enabledTypes, progresso, forcedLetter = null) => {
  // Na revisão de erros a letra é fixa; se ela for um sinal (Ъ/Ь),
  // os tipos de som/pronúncia saem do sorteio para ela
  let availableTypes = QUESTION_TYPES.filter(t => enabledTypes.includes(t.id))
  if (forcedLetter && forcedLetter.grupo === 'sinal') {
    const semSinais = availableTypes.filter(t => !TIPOS_SEM_SINAIS.includes(t.id))
    availableTypes = semSinais.length > 0
      ? semSinais
      : QUESTION_TYPES.filter(t => t.id === 'letra-pronuncia')
  }
  const totalWeight = availableTypes.reduce((sum, t) => sum + t.weight, 0)
  let random = Math.random() * totalWeight

  let selectedType = availableTypes[0].id
  for (const type of availableTypes) {
    random -= type.weight
    if (random <= 0) {
      selectedType = type.id
      break
    }
  }

  // Nos tipos de som/pronúncia, os sinais Ъ e Ь ficam fora do sorteio
  const pool = TIPOS_SEM_SINAIS.includes(selectedType)
    ? alphabetData.filter(letter => letter.grupo !== 'sinal')
    : alphabetData
  const correctLetter = forcedLetter || pickWeightedLetter(pool, progresso)
  const numOptions = DIFFICULTY_LEVELS[difficulty].options
  const incorrectOptions = generateIncorrectOptions(correctLetter, selectedType, alphabetData, numOptions - 1)

  const allOptions = shuffle([correctLetter, ...incorrectOptions])
    .map((letter, index) => ({
      letter,
      display: selectedType === 'letra-som'
        ? `Opção ${index + 1}`
        : getDisplay(letter, selectedType)
    }))

  let questionText = ''
  let questionDetails = null

  switch (selectedType) {
    case 'pronuncia-letra':
      questionText = 'Como se escreve a letra com esta pronúncia?'
      questionDetails = `"${correctLetter.pronuncia}"`
      break
    case 'letra-pronuncia':
      questionText = 'Qual é a pronúncia desta letra?'
      questionDetails = `${correctLetter.maiuscula} ${correctLetter.minuscula}`
      break
    case 'exemplo-letra':
      questionText = 'Qual destas letras está na palavra?'
      questionDetails = `"${getExampleWord(correctLetter)}"`
      break
    case 'som-letra':
      // Sem pronúncia em texto: a pergunta é só o áudio (botões abaixo)
      questionText = 'Ouça o som. Qual letra é essa?'
      questionDetails = null
      break
    case 'letra-som':
      questionText = 'Ouça as opções. Qual é o som desta letra?'
      questionDetails = `${correctLetter.maiuscula} ${correctLetter.minuscula}`
      break
    case 'palavra-completa': {
      questionText = 'Complete a palavra com a letra correta:'
      // Sempre a palavra do exemplo da própria letra, com a tradução
      // dela como dica, escondendo a primeira ocorrência da letra
      const targetWord = getExampleWord(correctLetter)
      const letterIndex = targetWord.toLowerCase().indexOf(correctLetter.minuscula)
      if (letterIndex !== -1) {
        const hiddenWord = targetWord.substring(0, letterIndex) + '___' +
          targetWord.substring(letterIndex + 1)
        questionDetails = `"${hiddenWord}" (${correctLetter.traducao})`
      } else {
        questionDetails = `"${correctLetter.exemplo}"`
      }
      break
    }
    default:
      questionText = 'Qual é a alternativa correta?'
  }

  return {
    text: questionText,
    details: questionDetails,
    options: allOptions,
    correctIndex: allOptions.findIndex(opt => opt.letter === correctLetter),
    type: selectedType,
    correctLetter
  }
}

export function TestMode() {
  // Carrega o progresso salvo uma única vez, ao abrir o modo Teste
  const [stored] = useState(loadStored)
  const [progresso, setProgresso] = useState(stored.progresso)
  const [phase, setPhase] = useState('sessao') // sessao | resumo | revisao | revisao-resumo
  const [sessionErrors, setSessionErrors] = useState([])
  const [reviewQueue, setReviewQueue] = useState([])
  const [reviewIndex, setReviewIndex] = useState(0)
  const [reviewCorrect, setReviewCorrect] = useState(0)
  const [reviewErrors, setReviewErrors] = useState([])
  const [showProgress, setShowProgress] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [score, setScore] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [difficulty, setDifficulty] = useState(stored.difficulty)
  const [enabledTypes, setEnabledTypes] = useState(stored.enabledTypes)
  const [showSettings, setShowSettings] = useState(false)
  const [history, setHistory] = useState([])
  const [animating, setAnimating] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const generateNewQuestion = useCallback((forcedLetter = null) => {
    const question = generateQuestion(difficulty, enabledTypes, progresso, forcedLetter)
    setCurrentQuestion(question)
    setSelectedOption(null)
    setShowFeedback(false)
  }, [difficulty, enabledTypes, progresso])

  // Salva progresso e preferências a cada mudança
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ progresso, difficulty, enabledTypes }))
    } catch (e) {
      // Sem espaço ou navegador bloqueando: o quiz segue sem salvar
    }
  }, [progresso, difficulty, enabledTypes])

  useEffect(() => {
    generateNewQuestion()
    // eslint-disable-next-line
  }, [])

  const handleOptionSelect = (index) => {
    if (showFeedback || animating) return

    setAnimating(true)
    setSelectedOption(index)
    setShowFeedback(true)
    setTotalQuestions(prev => prev + 1)

    const isCorrect = index === currentQuestion.correctIndex
    const newStreak = isCorrect ? streak + 1 : 0

    setHistory(prev => [...prev, {
      question: currentQuestion.text,
      correct: isCorrect,
      timestamp: Date.now()
    }].slice(-20))

    if (isCorrect) {
      setScore(prev => prev + 1)
    }
    setStreak(newStreak)
    if (newStreak > maxStreak) setMaxStreak(newStreak)

    // Registra no progresso salvo: por letra e no total geral
    const letra = currentQuestion.correctLetter.minuscula
    setProgresso(prev => {
      const stats = prev.letras[letra] || { tentativas: 0, acertos: 0 }
      return {
        ...prev,
        letras: {
          ...prev.letras,
          [letra]: {
            tentativas: stats.tentativas + 1,
            acertos: stats.acertos + (isCorrect ? 1 : 0)
          }
        },
        totalRespondidas: prev.totalRespondidas + 1,
        totalAcertos: prev.totalAcertos + (isCorrect ? 1 : 0),
        melhorSequencia: Math.max(prev.melhorSequencia, newStreak)
      }
    })

    if (!isCorrect && phase === 'sessao') {
      setSessionErrors(prev => prev.includes(letra) ? prev : [...prev, letra])
    }
    if (phase === 'revisao') {
      if (isCorrect) {
        setReviewCorrect(prev => prev + 1)
      } else {
        setReviewErrors(prev => prev.includes(letra) ? prev : [...prev, letra])
      }
    }

    setTimeout(() => setAnimating(false), 300)
  }

  const startSession = () => {
    setScore(0)
    setTotalQuestions(0)
    setStreak(0)
    setMaxStreak(0)
    setHistory([])
    setSessionErrors([])
    setPhase('sessao')
    generateNewQuestion()
  }

  const startReview = (letters) => {
    const queue = alphabetData.filter(letter => letters.includes(letter.minuscula))
    if (queue.length === 0) return
    setReviewQueue(queue)
    setReviewIndex(0)
    setReviewCorrect(0)
    setReviewErrors([])
    setPhase('revisao')
    generateNewQuestion(queue[0])
  }

  const handleNextQuestion = () => {
    // Fim da sessão de 20: guarda a sessão no histórico e mostra o resumo
    if (phase === 'sessao' && totalQuestions >= SESSION_SIZE) {
      setProgresso(prev => ({
        ...prev,
        sessoes: [...prev.sessoes, {
          data: new Date().toISOString(),
          acertos: score,
          total: totalQuestions
        }].slice(-10)
      }))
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
      setIsLoading(true)
      setTimeout(() => {
        generateNewQuestion(reviewQueue[nextIndex])
        setIsLoading(false)
      }, 300)
      return
    }
    setIsLoading(true)
    setTimeout(() => {
      generateNewQuestion()
      setIsLoading(false)
    }, 300)
  }

  // Reiniciar começa uma sessão nova na hora, sem janela de confirmação.
  // O progresso salvo (por letra e total geral) NÃO é apagado aqui.
  const handleReset = () => {
    startSession()
  }

  const handleClearProgress = () => {
    setProgresso(emptyProgress())
    setConfirmClear(false)
  }

  const getStreakMessage = () => {
    if (streak === 0) return ''
    if (streak >= 10) return ' — Imparável!'
    if (streak >= 7) return ' — Incrível!'
    if (streak >= 5) return ' — Excelente!'
    if (streak >= 3) return ' — Sequência!'
    return ''
  }

  const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0
  const recentAccuracy = useMemo(() => {
    if (history.length < 5) return null
    const recent = history.slice(-10)
    const correct = recent.filter(h => h.correct).length
    return Math.round((correct / recent.length) * 100)
  }, [history])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        background: 'var(--bg-secondary)',
        borderRadius: '20px',
        boxShadow: 'none', border: '1px solid var(--border-color)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'var(--bg-secondary)',
          padding: '30px',
          color: 'var(--text-primary)'
        }}>
          <div className='test-header' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '700' }}>
              Teste de Alfabeto
            </h2>
            <div className='test-actions' style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowProgress(!showProgress)}
                style={{
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  fontWeight: '600',
                  fontSize: '14px'
                }}
                title="Meu progresso"
                aria-label="Mostrar meu progresso salvo"
              >
                <span className='material-symbols-outlined' aria-hidden='true'>bar_chart</span> Meu progresso
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                style={{
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '10px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Configurações"
                aria-label="Configurações"
              >
                <SettingsIcon />
              </button>
              <button
                onClick={handleReset}
                style={{
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '10px',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Reiniciar"
                aria-label="Reiniciar o teste"
              >
                <ResetIcon />
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className='test-stats' style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
            <div style={{
              background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '15px',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                <TrophyIcon />
                <span style={{ fontSize: '12px', opacity: 0.9 }}>Sessão ({SESSION_SIZE} perguntas)</span>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700' }}>
                {score}/{totalQuestions}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                {accuracy}% acerto
              </div>
            </div>

            <div style={{
              background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '15px',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                <FlameIcon />
                <span style={{ fontSize: '12px', opacity: 0.9 }}>Sequência</span>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700' }}>
                {streak}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                Máximo: {maxStreak}
              </div>
            </div>

            <div style={{
              background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '15px',
              backdropFilter: 'blur(10px)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                <TrendingUpIcon />
                <span style={{ fontSize: '12px', opacity: 0.9 }}>Total geral salvo</span>
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700' }}>
                {progresso.totalAcertos}/{progresso.totalRespondidas}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>
                Melhor sequência: {progresso.melhorSequencia}
              </div>
            </div>

            {recentAccuracy !== null && (
              <div style={{
                background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '15px',
                backdropFilter: 'blur(10px)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                  <TrendingUpIcon />
                  <span style={{ fontSize: '12px', opacity: 0.9 }}>Últimas 10</span>
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700' }}>
                  {recentAccuracy}%
                </div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>
                  Taxa recente
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mapa de domínio: o que já está salvo neste navegador */}
        {showProgress && (
          <div style={{
            padding: '20px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            borderBottom: '1px solid var(--border-color)', borderTop: '1px solid var(--border-color)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '5px' }}>Meu progresso</h3>
            <p style={{ marginTop: 0, fontSize: '15px', color: 'var(--text-primary)', opacity: 0.85 }}>
              Salvo neste navegador. Letras que você mais erra aparecem mais no quiz.
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
              gap: '8px',
              marginBottom: '15px'
            }}>
              {alphabetData.map(letter => {
                const stats = letterStats(progresso, letter)
                const level = masteryLevel(stats)
                const acc = letterAccuracy(stats)
                return (
                  <div
                    key={letter.minuscula}
                    title={stats.tentativas > 0
                      ? `${letter.maiuscula} ${letter.minuscula}: ${stats.acertos}/${stats.tentativas} (${Math.round(acc * 100)}%) — ${level.label}`
                      : `${letter.maiuscula} ${letter.minuscula}: ainda sem dados`}
                    aria-label={stats.tentativas > 0
                      ? `Letra ${letter.maiuscula} ${letter.minuscula}, ${level.label}, ${stats.acertos} de ${stats.tentativas}`
                      : `Letra ${letter.maiuscula} ${letter.minuscula}, sem dados`}
                    style={{
                      background: level.bg,
                      color: level.color,
                      borderRadius: '10px',
                      padding: '8px 4px',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: '20px', fontWeight: '700', fontFamily: 'var(--font-serif)' }}>
                      {letter.maiuscula} {letter.minuscula}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '600' }}>
                      {stats.tentativas > 0 ? `${Math.round(acc * 100)}%` : '—'}
                    </div>
                  </div>
                )
              })}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '15px', lineHeight: 1.7 }}>
              <span style={{ color: '#7d9bbd', fontSize: '16px' }}>●</span> dominada (80%+ em 3+ tentativas) · <span style={{ color: '#e8c87a', fontSize: '16px' }}>●</span> quase lá · <span style={{ color: '#ff8a80', fontSize: '16px' }}>●</span> aprendendo · <span style={{ color: '#d6d1c7', fontSize: '16px' }}>●</span> sem dados
            </div>
            {progresso.sessoes.length > 0 && (
              <div style={{ marginBottom: '15px' }}>
                <strong style={{ fontSize: '14px' }}>Últimas sessões</strong>
                <ul style={{ margin: '8px 0 0', paddingLeft: '18px', fontSize: '14px' }}>
                  {[...progresso.sessoes].slice(-5).reverse().map((sessao, i) => (
                    <li key={i}>
                      {new Date(sessao.data).toLocaleDateString('pt-BR')} — {sessao.acertos}/{sessao.total}
                      {' '}({Math.round((sessao.acertos / sessao.total) * 100)}%)
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {confirmClear ? (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', fontWeight: '600' }}>
                  Apagar todo o progresso salvo?
                </span>
                <button
                  onClick={handleClearProgress}
                  style={{
                    padding: '8px 16px', borderRadius: '8px', border: 'none',
                    background: 'var(--accent-500)', color: 'white', cursor: 'pointer', fontWeight: '700'
                  }}
                >
                  Sim, apagar
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  style={{
                    padding: '8px 16px', borderRadius: '8px',
                    border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontWeight: '600'
                  }}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                style={{
                  padding: '8px 16px', borderRadius: '8px',
                  border: '1px solid var(--border-color)', background: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: '600', fontSize: '13px'
                }}
              >
                Apagar progresso salvo
              </button>
            )}
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <div style={{
            padding: '20px',
            background: 'var(--bg-tertiary)',
            // Texto escuro: sem isto ele herdava o branco do tema
            // escuro e sumia no fundo claro do painel
            color: 'var(--text-primary)',
            borderBottom: '1px solid var(--border-color)', borderTop: '1px solid var(--border-color)'
          }}>
            <h3 style={{ marginTop: 0, marginBottom: '15px' }}>Configurações</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Dificuldade:
              </label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {Object.entries(DIFFICULTY_LEVELS).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => setDifficulty(key)}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      border: '2px solid',
                      borderColor: difficulty === key ? 'var(--primary-600)' : 'var(--border-color)',
                      background: difficulty === key ? 'var(--primary-600)' : 'var(--bg-secondary)',
                      color: difficulty === key ? 'white' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontWeight: '600',
                      fontSize: '14px'
                    }}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                Tipos de Pergunta:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {QUESTION_TYPES.map(type => (
                  <label
                    key={type.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      background: enabledTypes.includes(type.id) ? 'var(--primary-100)' : 'var(--bg-secondary)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      border: '2px solid',
                      borderColor: enabledTypes.includes(type.id) ? 'var(--primary-600)' : 'var(--border-color)',
                      color: enabledTypes.includes(type.id) ? '#162c48' : 'var(--text-primary)'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={enabledTypes.includes(type.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setEnabledTypes([...enabledTypes, type.id])
                        } else if (enabledTypes.length > 1) {
                          setEnabledTypes(enabledTypes.filter(t => t !== type.id))
                        }
                      }}
                      style={{ cursor: 'pointer' }}
                    />
                    {type.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Resumo ao fim da sessão ou da revisão */}
        {(phase === 'resumo' || phase === 'revisao-resumo') ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>
              <span className='material-symbols-outlined' aria-hidden='true' style={{ fontSize: '40px', color: 'var(--accent-500)' }}>{phase === 'resumo' ? 'celebration' : 'replay'}</span>
            </div>
            <h3 style={{ fontSize: '26px', fontWeight: '700', margin: '0 0 10px' }}>
              {phase === 'resumo' ? 'Sessão completa!' : 'Revisão completa!'}
            </h3>
            <p style={{ fontSize: '20px', margin: '0 0 5px' }}>
              {phase === 'resumo'
                ? `${score} de ${totalQuestions} acertos (${accuracy}%)`
                : `${reviewCorrect} de ${reviewQueue.length} acertos na revisão`}
            </p>
            <p style={{ color: 'var(--text-secondary)', margin: '0 0 25px' }}>
              {phase === 'resumo'
                ? (accuracy >= 90 ? 'Quase perfeito. As letras que faltam são as que vão aparecer mais.'
                  : accuracy >= 70 ? 'Bom ritmo. Revisar os erros agora fixa o que escapou.'
                  : 'É assim que aprende: os erros de hoje viram as perguntas de amanhã.')
                : (reviewErrors.length === 0
                  ? 'Você acertou todas as que tinha errado. 🎯'
                  : 'Algumas ainda escaparam — elas voltam com mais frequência no quiz.')}
            </p>
            {((phase === 'resumo' && sessionErrors.length > 0) ||
              (phase === 'revisao-resumo' && reviewErrors.length > 0)) && (
              <div style={{ marginBottom: '25px', textAlign: 'left' }}>
                <strong>Letras para revisar:</strong>
                <ul style={{ margin: '10px 0 0', paddingLeft: '18px' }}>
                  {(phase === 'resumo' ? sessionErrors : reviewErrors).map(minuscula => {
                    const letter = alphabetData.find(l => l.minuscula === minuscula)
                    if (!letter) return null
                    return (
                      <li key={minuscula} style={{ marginBottom: '6px' }}>
                        <strong>{letter.maiuscula} {letter.minuscula}</strong>
                        {' '}— "{letter.pronuncia}" · {letter.exemplo}
                        {letter.dica ? ` · ${letter.dica}` : ''}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {phase === 'resumo' && sessionErrors.length > 0 && (
                <button
                  onClick={() => startReview(sessionErrors)}
                  style={{
                    padding: '14px 28px', fontSize: '17px', fontWeight: '700',
                    borderRadius: '12px', border: 'none', background: 'var(--accent-500)',
                    color: 'white', cursor: 'pointer'
                  }}
                >
                  🔁 Revisar meus erros ({sessionErrors.length})
                </button>
              )}
              {phase === 'revisao-resumo' && reviewErrors.length > 0 && (
                <button
                  onClick={() => startReview(reviewErrors)}
                  style={{
                    padding: '14px 28px', fontSize: '17px', fontWeight: '700',
                    borderRadius: '12px', border: 'none', background: 'var(--accent-500)',
                    color: 'white', cursor: 'pointer'
                  }}
                >
                  🔁 Revisar de novo ({reviewErrors.length})
                </button>
              )}
              <button
                onClick={startSession}
                style={{
                  padding: '14px 28px', fontSize: '17px', fontWeight: '700',
                  borderRadius: '12px', border: 'none', background: 'var(--primary-600)',
                  color: 'white', cursor: 'pointer'
                }}
              >
                Nova sessão de {SESSION_SIZE}
              </button>
            </div>
          </div>
        ) : (
        <div style={{ padding: '40px' }}>
          {phase === 'sessao' && (
            <div style={{ marginBottom: '25px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                <span>Sessão de {SESSION_SIZE} perguntas</span>
                <span>{totalQuestions}/{SESSION_SIZE} respondidas</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={totalQuestions}
                aria-valuemin={0}
                aria-valuemax={SESSION_SIZE}
                aria-label="Progresso da sessão"
                style={{ height: '10px', background: 'var(--border-color)', borderRadius: '999px', overflow: 'hidden' }}
              >
                <div style={{
                  height: '100%',
                  width: `${(totalQuestions / SESSION_SIZE) * 100}%`,
                  background: 'var(--accent-500)',
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>
          )}
          {phase === 'revisao' && (
            <div style={{
              marginBottom: '25px', padding: '12px 16px', background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)', borderRadius: '10px', fontWeight: '600', textAlign: 'center'
            }}>
              🔁 Revisão de erros — letra {reviewIndex + 1} de {reviewQueue.length}
            </div>
          )}
          <div style={{
            textAlign: 'center',
            marginBottom: '30px',
            opacity: animating ? 0.5 : 1,
            transform: animating ? 'scale(0.95)' : 'scale(1)',
            transition: 'all 0.2s ease'
          }}>
            <h3 style={{
              fontSize: '24px',
              fontWeight: '600',
              marginBottom: '15px'
            }}>
              {currentQuestion?.text}
            </h3>
            {currentQuestion?.details && (
              <div style={{
                fontSize: '32px',
                fontWeight: '700',
                color: 'var(--text-primary)',
                padding: '20px',
                background: 'var(--bg-tertiary)',
                borderRadius: '12px',
                display: 'inline-block'
              }}>
                {currentQuestion.details}
              </div>
            )}
            {currentQuestion?.type === 'som-letra' && (
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => playLetterAudio(currentQuestion.correctLetter)}
                  aria-label="Ouvir o som da pergunta"
                  style={{
                    padding: '12px 24px',
                    fontSize: '18px',
                    fontWeight: '700',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'var(--primary-600)',
                    color: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <span className='material-symbols-outlined' aria-hidden='true'>volume_up</span> Ouvir o som
                </button>
                <button
                  type="button"
                  onClick={() => playLetterAudio(currentQuestion.correctLetter, 0.6)}
                  aria-label="Ouvir o som da pergunta devagar"
                  style={{
                    padding: '12px 24px',
                    fontSize: '18px',
                    fontWeight: '700',
                    borderRadius: '12px',
                    border: '2px solid var(--primary-600)',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer'
                  }}
                >
                  Ouvir devagar
                </button>
              </div>
            )}
          </div>

          {/* Options */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fit, minmax(${currentQuestion?.options.length > 4 ? '140px' : '160px'}, 1fr))`,
            gap: '15px',
            marginBottom: '30px'
          }}>
            {currentQuestion?.options.map((option, index) => {
              let bgColor = 'var(--bg-secondary)'
              let borderColor = 'var(--border-color)'
              let textColor = 'var(--text-primary)'
              let transform = 'scale(1)'
              let boxShadow = 'none'

              if (showFeedback) {
                if (index === currentQuestion.correctIndex) {
                  bgColor = '#15803d'
                  borderColor = '#15803d'
                  textColor = 'white'
                  transform = 'scale(1.05)'
                  boxShadow = 'none'
                } else if (index === selectedOption) {
                  bgColor = 'var(--accent-500)'
                  borderColor = 'var(--accent-500)'
                  textColor = 'white'
                } else {
                  bgColor = 'var(--bg-tertiary)'
                  borderColor = 'var(--border-color)'
                  textColor = 'var(--text-tertiary)'
                }
              }

              return (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    onClick={() => handleOptionSelect(index)}
                    disabled={showFeedback}
                    style={{
                      padding: '20px 10px',
                      fontSize: '22px',
                      fontWeight: '700',
                      borderRadius: '12px',
                      border: `3px solid ${borderColor}`,
                      background: bgColor,
                      color: textColor,
                      cursor: showFeedback ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      transform,
                      boxShadow,
                      flex: 1
                    }}
                  >
                    {option.display}
                  </button>
                  {currentQuestion.type === 'letra-som' && (
                    <button
                      type="button"
                      onClick={() => playLetterAudio(option.letter)}
                      aria-label={`Ouvir a opção ${index + 1}`}
                      style={{
                        padding: '8px 10px',
                        fontSize: '15px',
                        fontWeight: '600',
                        borderRadius: '10px',
                        border: '1px solid var(--primary-600)',
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer'
                      }}
                    >
                      <span className='material-symbols-outlined' aria-hidden='true'>volume_up</span> Ouvir
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Feedback */}
          {showFeedback && currentQuestion && (
            <div className="test-feedback" role="status" aria-live="polite" style={{
              background: 'var(--bg-tertiary)',
              border: `1px solid ${selectedOption === currentQuestion.correctIndex ? '#15803d' : 'var(--accent-500)'}`,
              borderRadius: '12px',
              padding: '25px',
              marginBottom: '20px',
              animation: 'slideIn 0.3s ease'
            }}>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: 'var(--text-primary)',
                marginBottom: '15px'
              }}>
                {selectedOption === currentQuestion.correctIndex
                  ? `Correto!${getStreakMessage()}`
                  : 'Quase!'}
              </div>
              
              <div style={{
                background: 'var(--bg-secondary)',
                // Texto escuro: sem isto ele herdava o branco do tema
                // escuro e sumia no fundo branco da caixa
                color: 'var(--text-primary)',
                borderRadius: '8px',
                padding: '15px'
              }}>
                <div style={{ fontSize: '16px', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '20px' }}>
                    {currentQuestion.correctLetter.maiuscula}{' '}
                    {currentQuestion.correctLetter.minuscula}
                  </strong>
                  {' '}- Pronúncia: <strong>"{currentQuestion.correctLetter.pronuncia}"</strong>
                </div>
                <div style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
                  Exemplo: {currentQuestion.correctLetter.exemplo}
                </div>
                {selectedOption !== currentQuestion.correctIndex && (
                  <div style={{ fontSize: '16px', marginTop: '8px' }}>
                    Você marcou:{' '}
                    <strong>
                      {currentQuestion.options[selectedOption].letter.maiuscula}{' '}
                      {currentQuestion.options[selectedOption].letter.minuscula}
                    </strong>
                    {' '}- Pronúncia:{' '}
                    <strong>"{currentQuestion.options[selectedOption].letter.pronuncia}"</strong>
                  </div>
                )}
                {(currentQuestion.correctLetter.dica || currentQuestion.correctLetter.observacao) && (
                  <div style={{
                    marginTop: '10px',
                    padding: '10px',
                    background: 'var(--bg-tertiary)',
                    borderRadius: '6px',
                    fontSize: '14px',
                    color: 'var(--text-primary)'
                  }}>
                    <span className='material-symbols-outlined' aria-hidden='true'>lightbulb</span> {currentQuestion.correctLetter.dica || currentQuestion.correctLetter.observacao}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Next Button: só aparece depois de responder,
              para não dar para pular a pergunta sem custo */}
          {showFeedback && (
          <button
            onClick={handleNextQuestion}
            disabled={isLoading}
            className={`next-question-btn${isLoading ? ' loading' : ''}`}
          >
            {isLoading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Carregando...
              </>
            ) : phase === 'sessao' && totalQuestions >= SESSION_SIZE ? (
              'Ver resumo da sessão →'
            ) : phase === 'revisao' && reviewIndex + 1 >= reviewQueue.length ? (
              'Ver resultado da revisão →'
            ) : (
              'Próxima Pergunta →'
            )}
          </button>
          )}
        </div>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default TestMode