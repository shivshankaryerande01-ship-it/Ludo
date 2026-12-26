import type { LanguageCode } from './types';

export interface UIStrings {
  appName: string;
  playOffline: string;
  playVsComputer: string;
  twoPlayers: string;
  threePlayers: string;
  fourPlayers: string;
  gameSettings: string;
  playerProfile: string;
  gameRules: string;
  soundSettings: string;
  exitGame: string;
  resumeMatch: string;
  startGame: string;
  back: string;
  rollDice: string;
  rolling: string;
  chooseToken: string;
  computerThinking: string;
  playAgain: string;
  mainMenu: string;
  restartGame: string;
  winner: string;
  finalRankings: string;
  soundEffects: string;
  backgroundMusic: string;
  volume: string;
  aiDifficulty: string;
  boardTheme: string;
  language: string;
  easy: string;
  medium: string;
  hard: string;
  human: string;
  computer: string;
  totalMatches: string;
  wins: string;
  losses: string;
  winRate: string;
  matchHistory: string;
  noMatchesYet: string;
  offlineReady: string;
}

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  es: 'Español',
  fr: 'Français',
};

export const STRINGS: Record<LanguageCode, UIStrings> = {
  en: {
    appName: 'LUDO MASTER',
    playOffline: 'Play Offline',
    playVsComputer: 'Play with Computer',
    twoPlayers: '2 Players',
    threePlayers: '3 Players',
    fourPlayers: '4 Players',
    gameSettings: 'Game Settings',
    playerProfile: 'Player Profile',
    gameRules: 'Game Rules',
    soundSettings: 'Sound Settings',
    exitGame: 'Exit Game',
    resumeMatch: 'Resume Saved Match',
    startGame: 'Start Game',
    back: 'Back',
    rollDice: 'Roll Dice',
    rolling: 'Rolling…',
    chooseToken: 'Tap a glowing token',
    computerThinking: 'Thinking…',
    playAgain: 'Play Again',
    mainMenu: 'Main Menu',
    restartGame: 'Restart Game',
    winner: 'Winner',
    finalRankings: 'Final Rankings',
    soundEffects: 'Sound Effects',
    backgroundMusic: 'Background Music',
    volume: 'Volume',
    aiDifficulty: 'AI Difficulty',
    boardTheme: 'Board Theme',
    language: 'Language',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    human: 'Human',
    computer: 'Computer',
    totalMatches: 'Matches',
    wins: 'Wins',
    losses: 'Losses',
    winRate: 'Win Rate',
    matchHistory: 'Match History',
    noMatchesYet: 'Finish a match to see your history here.',
    offlineReady: 'Offline Ready',
  },
  hi: {
    appName: 'लूडो मास्टर',
    playOffline: 'ऑफ़लाइन खेलें',
    playVsComputer: 'कंप्यूटर के साथ खेलें',
    twoPlayers: '2 खिलाड़ी',
    threePlayers: '3 खिलाड़ी',
    fourPlayers: '4 खिलाड़ी',
    gameSettings: 'गेम सेटिंग्स',
    playerProfile: 'खिलाड़ी प्रोफ़ाइल',
    gameRules: 'खेल के नियम',
    soundSettings: 'ध्वनि सेटिंग्स',
    exitGame: 'गेम से बाहर निकलें',
    resumeMatch: 'पिछला मैच जारी रखें',
    startGame: 'गेम शुरू करें',
    back: 'वापस',
    rollDice: 'पासा फेंकें',
    rolling: 'घूम रहा है…',
    chooseToken: 'चमकती गोटी चुनें',
    computerThinking: 'सोच रहा है…',
    playAgain: 'फिर से खेलें',
    mainMenu: 'मुख्य मेनू',
    restartGame: 'गेम रीस्टार्ट करें',
    winner: 'विजेता',
    finalRankings: 'अंतिम रैंकिंग',
    soundEffects: 'साउंड इफेक्ट्स',
    backgroundMusic: 'पृष्ठभूमि संगीत',
    volume: 'आवाज़',
    aiDifficulty: 'AI कठिनाई',
    boardTheme: 'बोर्ड थीम',
    language: 'भाषा',
    easy: 'आसान',
    medium: 'मध्यम',
    hard: 'कठिन',
    human: 'खिलाड़ी',
    computer: 'कंप्यूटर',
    totalMatches: 'मैच',
    wins: 'जीत',
    losses: 'हार',
    winRate: 'जीत दर',
    matchHistory: 'मैच इतिहास',
    noMatchesYet: 'इतिहास देखने के लिए कोई मैच पूरा करें।',
    offlineReady: 'ऑफ़लाइन तैयार',
  },
  es: {
    appName: 'LUDO MASTER',
    playOffline: 'Jugar Sin Conexión',
    playVsComputer: 'Jugar contra la IA',
    twoPlayers: '2 Jugadores',
    threePlayers: '3 Jugadores',
    fourPlayers: '4 Jugadores',
    gameSettings: 'Ajustes del Juego',
    playerProfile: 'Perfil de Jugador',
    gameRules: 'Reglas del Juego',
    soundSettings: 'Ajustes de Sonido',
    exitGame: 'Salir',
    resumeMatch: 'Reanudar Partida',
    startGame: 'Iniciar Partida',
    back: 'Volver',
    rollDice: 'Lanzar Dado',
    rolling: 'Lanzando…',
    chooseToken: 'Toca una ficha iluminada',
    computerThinking: 'Pensando…',
    playAgain: 'Jugar de Nuevo',
    mainMenu: 'Menú Principal',
    restartGame: 'Reiniciar',
    winner: 'Ganador',
    finalRankings: 'Clasificación Final',
    soundEffects: 'Efectos de Sonido',
    backgroundMusic: 'Música de Fondo',
    volume: 'Volumen',
    aiDifficulty: 'Dificultad IA',
    boardTheme: 'Tema del Tablero',
    language: 'Idioma',
    easy: 'Fácil',
    medium: 'Media',
    hard: 'Difícil',
    human: 'Humano',
    computer: 'IA',
    totalMatches: 'Partidas',
    wins: 'Victorias',
    losses: 'Derrotas',
    winRate: '% Victorias',
    matchHistory: 'Historial',
    noMatchesYet: 'Completa una partida para ver tu historial.',
    offlineReady: 'Listo sin conexión',
  },
  fr: {
    appName: 'LUDO MASTER',
    playOffline: 'Jouer Hors Ligne',
    playVsComputer: 'Jouer contre l’IA',
    twoPlayers: '2 Joueurs',
    threePlayers: '3 Joueurs',
    fourPlayers: '4 Joueurs',
    gameSettings: 'Paramètres',
    playerProfile: 'Profil Joueur',
    gameRules: 'Règles du Jeu',
    soundSettings: 'Audio',
    exitGame: 'Quitter',
    resumeMatch: 'Reprendre la Partie',
    startGame: 'Commencer',
    back: 'Retour',
    rollDice: 'Lancer le Dé',
    rolling: 'Lancer…',
    chooseToken: 'Touchez un pion éclairé',
    computerThinking: 'Réflexion…',
    playAgain: 'Rejouer',
    mainMenu: 'Menu Principal',
    restartGame: 'Recommencer',
    winner: 'Vainqueur',
    finalRankings: 'Classement Final',
    soundEffects: 'Effets Sonores',
    backgroundMusic: 'Musique',
    volume: 'Volume',
    aiDifficulty: 'Difficulté IA',
    boardTheme: 'Thème du Plateau',
    language: 'Langue',
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
    human: 'Humain',
    computer: 'IA',
    totalMatches: 'Parties',
    wins: 'Victoires',
    losses: 'Défaites',
    winRate: 'Taux',
    matchHistory: 'Historique',
    noMatchesYet: 'Terminez une partie pour voir l’historique.',
    offlineReady: 'Prêt hors ligne',
  },
};
