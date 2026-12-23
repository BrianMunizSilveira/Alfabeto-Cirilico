import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import LearningMode from './components/LearningMode';
import PracticeMode from './components/PracticeMode';
import TestMode from './components/TestMode';
import WordsMode from './components/WordsMode';
import PhrasesMode from './components/PhrasesMode';
import DictationMode from './components/DictationMode';
import HomeMode from './components/HomeMode';
import DailyReviewMode from './components/DailyReviewMode';

// Importando o novo arquivo de estilos
import './styles/modern.css';

// Componente Principal da Aplicação
export default function App() {
  const [activeMode, setActiveMode] = useState('inicio');
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    // Verifica se há preferência salva no localStorage
    const savedPreference = localStorage.getItem('darkMode');
    // Verifica a preferência do sistema
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    // Retorna a preferência salva ou a preferência do sistema
    return savedPreference !== null ? JSON.parse(savedPreference) : prefersDark;
  });

  const toggleDarkMode = () => {
    setDarkMode(prevMode => {
      const newMode = !prevMode;
      localStorage.setItem('darkMode', JSON.stringify(newMode));
      return newMode;
    });
  };
  
  // Atualiza a classe no elemento html quando o modo escuro muda
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Tema híbrido: segue o sistema enquanto a pessoa não forçar pelo botão.
  // Se ela já escolheu um tema (salvo no localStorage), a escolha dela manda.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (event) => {
      if (localStorage.getItem('darkMode') === null) {
        setDarkMode(event.matches);
      }
    };
    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, []);

  const modes = [
    { key: 'inicio', label: 'Início', icon: 'home' },
    { key: 'aprender', label: 'Aprender', icon: 'menu_book' },
    { key: 'praticar', label: 'Praticar', icon: 'style' },
    { key: 'testar', label: 'Testar', icon: 'quiz' },
    { key: 'palavras', label: 'Palavras', icon: 'translate' },
    { key: 'frases', label: 'Frases', icon: 'forum' },
    { key: 'ditado', label: 'Ditado', icon: 'keyboard' },
    { key: 'revisao', label: 'Revisão', icon: 'today' }
  ];

  return (
    <>
      <div className={`app ${darkMode ? 'dark' : 'light'}`}>
        <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} onHome={() => setActiveMode('inicio')} />

        <main className="container">
          {/* Seletor de Modo */}
          <div className="mobile-menu-bar">
            <span className="mobile-menu-current">
              <span className="material-symbols-outlined" aria-hidden="true">
                {modes.find(mode => mode.key === activeMode)?.icon}
              </span>{' '}
              {modes.find(mode => mode.key === activeMode)?.label}
            </span>
            <button
              className="hamburger-btn"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mode-menu"
              aria-label={menuOpen ? 'Fechar menu de modos' : 'Abrir menu de modos'}
            >
              <span className='material-symbols-outlined' aria-hidden='true'>{menuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
          <nav
            id="mode-menu"
            className={`mode-selector ${menuOpen ? 'menu-open' : ''}`}
            aria-label="Modos de estudo"
          >
            {modes.map(mode => (
              <button
                key={mode.key}
                onClick={() => { setActiveMode(mode.key); setMenuOpen(false); }}
                className={`mode-btn ${activeMode === mode.key ? 'active' : 'inactive'}`}
                aria-pressed={activeMode === mode.key}
              >
                <span className="material-symbols-outlined" aria-hidden="true">{mode.icon}</span>
                {mode.label}
              </button>
            ))}
          </nav>

          {activeMode === 'aprender' && (
            <div className="continue-study">
              <span>Já pegou o alfabeto?</span>
              <button
                className="words-btn words-btn-primary"
                onClick={() => setActiveMode('palavras')}
              >
                Continuar para as palavras →
              </button>
            </div>
          )}

          {/* Conteúdo dos Modos */}
          {activeMode === 'inicio' && <HomeMode onNavigate={setActiveMode} />}
          {activeMode === 'aprender' && <LearningMode />}
          {activeMode === 'praticar' && <PracticeMode />}
          {activeMode === 'testar' && <TestMode />}
          {activeMode === 'palavras' && <WordsMode />}
          {activeMode === 'frases' && <PhrasesMode />}
          {activeMode === 'ditado' && <DictationMode />}
          {activeMode === 'revisao' && <DailyReviewMode onNavigate={setActiveMode} />}
        </main>

        <Footer onNavigate={(mode) => {
          setActiveMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} />
      </div>
    </>
  );
}