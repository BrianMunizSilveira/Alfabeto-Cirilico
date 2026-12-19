import React from 'react'

export function Header ({ darkMode, toggleDarkMode, onHome }) {
  return (
    <header className='header'>
      <button
        className='header-brand'
        onClick={onHome}
        aria-label='Aprenda Cirílico — voltar ao início'
      >
        <span className='header-logo' aria-hidden='true'>А</span>
        <span className='header-brand-text'>
          <span className='header-title'>Aprenda Cirílico</span>
          <span className='header-subtitle'>russo para brasileiros, sem ruído visual</span>
        </span>
      </button>

      <button
        className='dark-mode-toggle'
        onClick={toggleDarkMode}
        aria-label={darkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
      >
        <span className='material-symbols-outlined' aria-hidden='true'>{darkMode ? 'light_mode' : 'dark_mode'}</span><span className='dark-mode-label'> {darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
      </button>
    </header>
  )
}

export default Header
