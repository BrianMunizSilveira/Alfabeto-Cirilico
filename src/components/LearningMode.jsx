import React, { useState, useCallback, useRef } from 'react'
import AlphabetCard from './AlphabetCard'
import alphabetData from '../data/alphabetData'

// Componente LearningMode Otimizado
export function LearningMode() {
  const [filter, setFilter] = useState('todos')
  const [isAudioEnabled, setIsAudioEnabled] = useState(false)
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null)
  const audioRef = useRef(null) // Reutiliza o mesmo elemento de áudio

  // Função otimizada para habilitar áudio (só chama uma vez)
  const enableAudio = useCallback(() => {
    if (!isAudioEnabled) {
      setIsAudioEnabled(true)
      console.log('🔓 Áudio habilitado pelo usuário')
    }
  }, [isAudioEnabled])

  // Função principal de áudio otimizada
  const playAudio = useCallback((letter) => {
    // Habilita áudio na primeira interação
    enableAudio()
    
    console.log('🎵 Tocando:', letter.minuscula)
    
    // Para áudio atual se estiver tocando
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    
    // Atualiza estado visual
    setCurrentlyPlaying(letter.minuscula)
    
    // Cria/reutiliza elemento de áudio
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.volume = 0.8
      audioRef.current.preload = 'auto'
    }
    
    const audio = audioRef.current
    const audioPath = `/assets/audio/${letter.minuscula}.mp3`
    
    // Event listeners (só adiciona uma vez)
    const handleSuccess = () => {
      console.log('✅ Tocando:', letter.minuscula)
    }
    
    const handleEnd = () => {
      console.log('✅ Terminou:', letter.minuscula)
      setCurrentlyPlaying(null)
    }
    
    const handleError = () => {
      console.log('❌ MP3 falhou, usando fallback TTS')
      setCurrentlyPlaying(null)
      
      // Fallback: TTS em português
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel()
        
        const speech = new SpeechSynthesisUtterance()
        speech.text = `Letra russa ${letter.pronuncia}`
        speech.lang = 'pt-BR'
        speech.rate = 0.8
        speech.volume = 0.8
        
        speech.onstart = () => setCurrentlyPlaying(`${letter.minuscula}-tts`)
        speech.onend = () => setCurrentlyPlaying(null)
        speech.onerror = () => {
          setCurrentlyPlaying(null)
          // Fallback final: alert
          alert(`🔊 ${letter.maiuscula}${letter.minuscula} - "${letter.pronuncia}"`)
        }
        
        speechSynthesis.speak(speech)
      } else {
        alert(`🔊 ${letter.maiuscula}${letter.minuscula} - "${letter.pronuncia}"`)
      }
    }
    
    // Remove listeners antigos e adiciona novos
    audio.removeEventListener('play', handleSuccess)
    audio.removeEventListener('ended', handleEnd)
    audio.removeEventListener('error', handleError)
    
    audio.addEventListener('play', handleSuccess)
    audio.addEventListener('ended', handleEnd)
    audio.addEventListener('error', handleError)
    
    // Tenta tocar
    audio.src = audioPath
    audio.play().catch(error => {
      console.log('❌ Play falhou:', error.name)
      
      if (error.name === 'NotAllowedError') {
        setCurrentlyPlaying(null)
        alert('🔒 Clique em qualquer lugar da página primeiro para habilitar áudio!')
      } else {
        handleError() // Usa fallback
      }
    })
    
  }, [enableAudio])

  // Filtros honestos, usando os campos grupo/falsaAmiga dos dados:
  // iguais ao latim são só А, К, М, О, Т (mesma forma, mesmo som);
  // В, Н, Р, С, Х, У parecem latinas, mas soam outra coisa
  const IGUAIS_AO_LATIM = ['а', 'к', 'м', 'о', 'т']

  const matchesFilter = (letter, key) => {
    switch (key) {
      case 'iguais':
        return IGUAIS_AO_LATIM.includes(letter.minuscula)
      case 'falsas-amigas':
        return letter.falsaAmiga
      case 'vogais':
        return letter.grupo === 'vogal-dura' || letter.grupo === 'vogal-mole'
      case 'consoantes':
        return letter.grupo === 'consoante' || letter.grupo === 'semivogal'
      case 'sinais':
        return letter.grupo === 'sinal'
      default:
        return true
    }
  }

  const filteredAlphabet = alphabetData.filter(letter => matchesFilter(letter, filter))

  const filterOptions = [
    { key: 'todos', label: 'Todas' },
    { key: 'iguais', label: 'Iguais ao latim' },
    { key: 'falsas-amigas', label: '⚠️ Falsas amigas' },
    { key: 'vogais', label: 'Vogais' },
    { key: 'consoantes', label: 'Consoantes' },
    { key: 'sinais', label: 'Sinais' }
  ].map(option => ({
    ...option,
    count: alphabetData.filter(letter => matchesFilter(letter, option.key)).length
  }))

  return (
    <div onClick={enableAudio}> {/* Habilita áudio com qualquer clique */}
      
      {/* Status do áudio */}
      <div className={`audio-status ${isAudioEnabled ? 'enabled' : 'disabled'}`}
           role="button"
           tabIndex={0}
           aria-label={isAudioEnabled ? 'Áudio habilitado' : 'Clique para habilitar áudio'}>
        <span role="img" aria-hidden="true">{isAudioEnabled ? '🔊' : '🔇'}</span>
        <span>
          {isAudioEnabled 
            ? (currentlyPlaying ? `Tocando: ${currentlyPlaying}` : 'Áudio pronto') 
            : 'Clique para habilitar áudio'
          }
        </span>
      </div>

      {/* Filtros */}
      <div className='filter-container'>
        {filterOptions.map(option => (
          <button
            key={option.key}
            onClick={() => setFilter(option.key)}
            className={`filter-btn ${filter === option.key ? 'active' : 'inactive'}`}
          >
            {option.label} ({option.count})
          </button>
        ))}
      </div>

      {/* Grid de letras */}
      <div className='alphabet-grid'>
        {filteredAlphabet.length > 0 ? (
          filteredAlphabet.map((letter, index) => (
            <AlphabetCard 
              key={`${letter.minuscula}-${index}`}
              letter={letter} 
              filter={filter}
              onPlayAudio={() => playAudio(letter)}
              isPlaying={currentlyPlaying === letter.minuscula || currentlyPlaying === `${letter.minuscula}-tts`}
              style={{ animationDelay: `${index * 50}ms` }}
            />
          ))
        ) : (
          <div className="empty-state">
            <span role="img" aria-hidden="true">🔍</span>
            <p>Nenhuma letra encontrada com este filtro.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default LearningMode