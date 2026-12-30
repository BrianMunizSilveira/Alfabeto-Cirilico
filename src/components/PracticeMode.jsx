import React, { useState } from 'react'
import alphabetData from '../data/alphabetData'

// Áudio da letra: usa os MP3 de public/assets/audio e, se o arquivo
// falhar, cai para a voz do navegador em russo (mesma ideia do Aprender)
const playLetterAudio = (letter) => {
  let fallbackUsed = false
  const speakFallback = () => {
    if (fallbackUsed) return
    fallbackUsed = true
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel()
      const speech = new SpeechSynthesisUtterance(letter.minuscula)
      speech.lang = 'ru-RU'
      speech.rate = 0.8
      speechSynthesis.speak(speech)
    }
  }
  const audio = new Audio(`/assets/audio/${letter.minuscula}.mp3`)
  audio.onerror = speakFallback
  audio.play().catch(speakFallback)
}

const GROUP_LABELS = {
  'vogal-dura': 'Vogal',
  'vogal-mole': 'Vogal mole',
  consoante: 'Consoante',
  semivogal: 'Semivogal',
  sinal: 'Sinal'
}

const groupTag = (letter) =>
  letter.falsaAmiga ? 'Falsa amiga' : GROUP_LABELS[letter.grupo] || ''

export function PracticeMode () {
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [shuffleMode, setShuffleMode] = useState(false)
  const [usedIndices, setUsedIndices] = useState([])

  const currentLetter = alphabetData[currentLetterIndex]

  const getRandomLetterIndex = () => {
    if (usedIndices.length === alphabetData.length) {
      setUsedIndices([])
    }

    let randomIndex
    do {
      randomIndex = Math.floor(Math.random() * alphabetData.length)
    } while (shuffleMode && usedIndices.includes(randomIndex))

    if (shuffleMode) {
      setUsedIndices([...usedIndices, randomIndex])
    }

    return randomIndex
  }

  const nextLetter = () => {
    setIsFlipped(false)
    setShowHint(false)
    const nextIndex = shuffleMode
      ? getRandomLetterIndex()
      : (currentLetterIndex + 1) % alphabetData.length
    setCurrentLetterIndex(nextIndex)
  }

  const prevLetter = () => {
    setIsFlipped(false)
    setShowHint(false)
    setCurrentLetterIndex(prev =>
      prev === 0 ? alphabetData.length - 1 : prev - 1
    )
  }

  const toggleShuffle = () => {
    setShuffleMode(!shuffleMode)
    setUsedIndices([])
  }

  return (
    <div className='practice-container'>
      <div className='card-container'>
        <div className={`card-inner ${isFlipped ? 'flipped' : ''}`}>
          {/* Frente do Card */}
          <div className='card-face'>
            <span className={`card-group-tag ${currentLetter.falsaAmiga ? 'false-friend' : ''}`}>
              {groupTag(currentLetter)}
            </span>
            <span className='card-counter' aria-label={`Letra ${currentLetterIndex + 1} de ${alphabetData.length}`}>
              {currentLetterIndex + 1}/{alphabetData.length}
            </span>
            <span className='card-progress' aria-hidden='true'>
              <span style={{ width: `${((currentLetterIndex + 1) / alphabetData.length) * 100}%` }} />
            </span>
            <div className='card-letter'>
              {currentLetter.maiuscula} {currentLetter.minuscula}
            </div>
            {showHint && (
              <div className='hint-box'>
                <p>💡 {currentLetter.dica}</p>
              </div>
            )}
            <div className='card-controls'>
              <button
                onClick={() => setShowHint(!showHint)}
                className='card-btn hint-btn'
              >
                {showHint ? 'Ocultar Dica' : 'Mostrar Dica'}
              </button>
              <button
                onClick={() => playLetterAudio(currentLetter)}
                className='card-btn'
                style={{ backgroundColor: '#0f766e' }}
                aria-label={`Ouvir a letra ${currentLetter.maiuscula} ${currentLetter.minuscula}`}
              >
                🔊 Ouvir a letra
              </button>
              <button
                onClick={() => setIsFlipped(true)}
                className='card-btn flip-btn'
              >
                Ver Pronúncia
              </button>
            </div>
          </div>

          {/* Verso do Card */}
          <div className='card-face card-back'>
            <span className={`card-group-tag ${currentLetter.falsaAmiga ? 'false-friend' : ''}`}>
              {groupTag(currentLetter)}
            </span>
            <span className='card-counter' aria-label={`Letra ${currentLetterIndex + 1} de ${alphabetData.length}`}>
              {currentLetterIndex + 1}/{alphabetData.length}
            </span>
            <span className='card-progress' aria-hidden='true'>
              <span style={{ width: `${((currentLetterIndex + 1) / alphabetData.length) * 100}%` }} />
            </span>
            <h3>Detalhes:</h3>
            <div style={{ textAlign: 'left' }}>
              <p>
                <strong>Letra:</strong> {currentLetter.maiuscula}{' '}
                {currentLetter.minuscula}
              </p>
              <p>
                <strong>Pronúncia:</strong> "{currentLetter.pronuncia}"
              </p>
              <p>
                <strong>Exemplo:</strong> {currentLetter.exemplo}
              </p>
              {currentLetter.latin && (
                <p>
                  <strong>Equivalente latino:</strong> {currentLetter.latin}
                </p>
              )}
              <p>
                💡 {currentLetter.dica}
              </p>
            </div>
            <button
              onClick={() => setIsFlipped(false)}
              className='card-btn back-btn'
            >
              Voltar
            </button>
          </div>
        </div>
      </div>

      {/* Controles de Navegação */}
      <div className='nav-controls'>
        <button
          onClick={prevLetter}
          className='nav-btn prev-btn'
          disabled={shuffleMode}
        >
          ← Anterior
        </button>
        <button
          onClick={toggleShuffle}
          className={`nav-btn shuffle-btn ${shuffleMode ? 'active' : ''}`}
        >
          {shuffleMode ? 'Modo Aleatório ✓' : 'Modo Aleatório'}
        </button>
        <button onClick={nextLetter} className='nav-btn next-btn'>
          Próxima →
        </button>
      </div>

    </div>
  )
}

export default PracticeMode
