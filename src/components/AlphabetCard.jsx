import React, { useState } from 'react'

// Componente AlphabetCard
export function AlphabetCard ({ letter, filter, onPlayAudio }) {
  const [isPlaying, setIsPlaying] = useState(false);
  
  const renderLetter = () => `${letter.maiuscula} ${letter.minuscula}`
  
  const handlePlayAudio = () => {
    setIsPlaying(true);
    onPlayAudio();
    
    // Resetar o estado após a animação
    setTimeout(() => {
      setIsPlaying(false);
    }, 1500);
  };

  return (
    <div className='alphabet-card fade-in'>
      {/* Cabeçalho com letra e botão de áudio */}
      <div className='card-header'>
        <div className='letter'>{renderLetter()}</div>
        <button 
          className={`audio-btn ${isPlaying ? 'playing' : ''}`}
          onClick={handlePlayAudio}
          title={`Ouvir pronúncia: ${letter.pronuncia}`}
          aria-label={`Ouvir pronúncia da letra ${letter.latin || renderLetter()}`}
        >
          🔊
        </button>
      </div>
      
      {/* Selo de falsa amiga: forma conhecida, som diferente */}
      {letter.falsaAmiga && (
        <div className='false-friend-badge' title='Parece uma letra latina, mas o som é outro'>
          ⚠️ Falsa amiga
        </div>
      )}

      {/* Resto das informações */}
      <div className='latin'>{letter.latin || '-'}</div>
      <div className='pronuncia'>"{letter.pronuncia}"</div>
      <div className='exemplo'>{letter.exemplo}</div>
      {letter.dica && <div className='card-dica'>💡 {letter.dica}</div>}
    </div>
  )
}

export default AlphabetCard