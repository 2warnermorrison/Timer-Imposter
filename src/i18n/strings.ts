export type Language = 'en' | 'es';

export interface StringTable {
  appTitle: string;
  appTagline: string;
  play: string;
  settings: string;
  statistics: string;
  howToPlay: string;
  back: string;
  continue_: string;
  cancel: string;

  createGame: string;
  numberOfPlayers: string;
  numberOfImpostors: string;
  normalHoldTime: string;
  impostorHoldTime: string;
  random: string;
  manual: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  extreme: string;
  rounds: string;
  enableSounds: string;
  enableVibrations: string;
  quickStart: string;
  setUpPlayers: string;
  secondsSuffix: string;

  playerSetup: string;
  playerNamePlaceholder: string;
  playerSetupHint: string;
  revealRoles: string;

  passPhoneTo: string;
  revealMyRole: string;
  normalPlayer: string;
  impostorRole: string;
  holdTheButtonFor: string;
  seconds: string;
  keepItSecret: string;
  gotIt: string;
  allRolesSeen: string;
  placePhoneOnTable: string;
  startGame: string;

  turnOf: string;
  round: string;
  holdAndRelease: string;
  timesUp: string;
  playersRemaining: string;

  results: string;
  whoIsTheImpostor: string;
  discussThenVote: string;
  startVoting: string;
  noHold: string;

  castYourVote: string;
  tapNameToVote: string;
  voteLocked: string;
  nextVoter: string;
  theVotesAreIn: string;
  revealVotes: string;
  votes: string;
  revealImpostor: string;

  theImpostorWas: string;
  theImpostorsWere: string;
  assignedHoldTime: string;
  actualAverage: string;
  crewWins: string;
  impostorWins: string;
  crewWinsSubtitle: string;
  impostorWinsSubtitle: string;
  playAgain: string;
  backToHome: string;

  gamesPlayed: string;
  wins: string;
  losses: string;
  timesChosenAsImpostor: string;
  correctVotes: string;
  incorrectVotes: string;
  averageHoldAccuracy: string;
  longestWinStreak: string;
  favoriteDifficulty: string;
  none: string;

  darkMode: string;
  musicVolume: string;
  soundEffects: string;
  vibration: string;
  resetStatistics: string;
  language: string;
  resetStatsTitle: string;
  resetStatsBody: string;
  reset: string;

  howToPlayIntro: string;
  howToPlayStep1Title: string;
  howToPlayStep1: string;
  howToPlayStep2Title: string;
  howToPlayStep2: string;
  howToPlayStep3Title: string;
  howToPlayStep3: string;
  howToPlayStep4Title: string;
  howToPlayStep4: string;
}

const en: StringTable = {
  appTitle: 'TIMER IMPOSTOR',
  appTagline: 'One of you is lying about time.',
  play: 'Play',
  settings: 'Settings',
  statistics: 'Statistics',
  howToPlay: 'How To Play',
  back: 'Back',
  continue_: 'Continue',
  cancel: 'Cancel',

  createGame: 'Create Game',
  numberOfPlayers: 'Number of Players',
  numberOfImpostors: 'Number of Impostors',
  normalHoldTime: 'Normal Hold Time',
  impostorHoldTime: 'Impostor Hold Time',
  random: 'Random',
  manual: 'Manual',
  difficulty: 'Difficulty',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  extreme: 'Extreme',
  rounds: 'Rounds',
  enableSounds: 'Enable Sounds',
  enableVibrations: 'Enable Vibrations',
  quickStart: 'Quick Start',
  setUpPlayers: 'Set Up Players',
  secondsSuffix: 's',

  playerSetup: 'Player Setup',
  playerNamePlaceholder: 'Player {n}',
  playerSetupHint: 'Enter a name for every player. The app will secretly pick the impostor.',
  revealRoles: 'Reveal Roles',

  passPhoneTo: 'Pass the phone to',
  revealMyRole: 'Reveal My Role',
  normalPlayer: 'NORMAL PLAYER',
  impostorRole: 'IMPOSTOR',
  holdTheButtonFor: 'Hold the button for',
  seconds: 'Seconds',
  keepItSecret: 'Do not let anyone know your assigned time.',
  gotIt: 'Got It',
  allRolesSeen: 'Everyone has seen their role.',
  placePhoneOnTable: 'Place the phone flat on the table where everyone can see it.',
  startGame: 'START',

  turnOf: "{name}'s Turn",
  round: 'Round {n} of {m}',
  holdAndRelease: 'Hold the button, release on your secret time.',
  timesUp: "TIME'S UP",
  playersRemaining: '{n} to go',

  results: 'Results',
  whoIsTheImpostor: 'Who is the Impostor?',
  discussThenVote: 'Discuss the times, then vote.',
  startVoting: 'Start Voting',
  noHold: '—',

  castYourVote: 'cast your vote',
  tapNameToVote: 'Tap a name to vote. Votes stay hidden until everyone has voted.',
  voteLocked: 'Vote locked in',
  nextVoter: 'Pass the phone on',
  theVotesAreIn: 'The Votes Are In',
  revealVotes: 'Reveal Votes',
  votes: 'votes',
  revealImpostor: 'Reveal the Impostor',

  theImpostorWas: 'The Impostor Was...',
  theImpostorsWere: 'The Impostors Were...',
  assignedHoldTime: 'Assigned Hold Time',
  actualAverage: 'Actual Average',
  crewWins: 'CAUGHT!',
  impostorWins: 'ESCAPED!',
  crewWinsSubtitle: 'The crew found the impostor.',
  impostorWinsSubtitle: 'The impostor fooled everyone.',
  playAgain: 'Play Again',
  backToHome: 'Home',

  gamesPlayed: 'Games Played',
  wins: 'Wins',
  losses: 'Losses',
  timesChosenAsImpostor: 'Times Chosen As Impostor',
  correctVotes: 'Correct Votes',
  incorrectVotes: 'Incorrect Votes',
  averageHoldAccuracy: 'Average Hold Accuracy',
  longestWinStreak: 'Longest Win Streak',
  favoriteDifficulty: 'Favorite Difficulty',
  none: 'None yet',

  darkMode: 'Dark Mode',
  musicVolume: 'Music Volume',
  soundEffects: 'Sound Effects',
  vibration: 'Vibration',
  resetStatistics: 'Reset Statistics',
  language: 'Language',
  resetStatsTitle: 'Reset Statistics?',
  resetStatsBody: 'This permanently clears every stat. This cannot be undone.',
  reset: 'Reset',

  howToPlayIntro:
    'Everyone plays on one phone. One player is secretly the Impostor with a different hold time. Watch closely and find them.',
  howToPlayStep1Title: '1 · Secret Roles',
  howToPlayStep1:
    'Pass the phone around. Each player privately sees how long they must hold the button — normal players get one time, the Impostor gets a slightly different one.',
  howToPlayStep2Title: '2 · Take Turns',
  howToPlayStep2:
    'Place the phone on the table. One at a time, each player holds the glowing button and releases when they think they hit their secret time. Everyone watches.',
  howToPlayStep3Title: '3 · Compare Times',
  howToPlayStep3:
    'When the countdown ends, every hold time is revealed. One of them will look… off.',
  howToPlayStep4Title: '4 · Vote',
  howToPlayStep4:
    'Discuss, then vote for who you think the Impostor is. Catch them and the crew wins — vote wrong and the Impostor escapes.',
};

const es: StringTable = {
  appTitle: 'TIMER IMPOSTOR',
  appTagline: 'Uno de ustedes miente sobre el tiempo.',
  play: 'Jugar',
  settings: 'Ajustes',
  statistics: 'Estadísticas',
  howToPlay: 'Cómo Jugar',
  back: 'Atrás',
  continue_: 'Continuar',
  cancel: 'Cancelar',

  createGame: 'Crear Partida',
  numberOfPlayers: 'Número de Jugadores',
  numberOfImpostors: 'Número de Impostores',
  normalHoldTime: 'Tiempo Normal',
  impostorHoldTime: 'Tiempo del Impostor',
  random: 'Aleatorio',
  manual: 'Manual',
  difficulty: 'Dificultad',
  easy: 'Fácil',
  medium: 'Media',
  hard: 'Difícil',
  extreme: 'Extrema',
  rounds: 'Rondas',
  enableSounds: 'Activar Sonidos',
  enableVibrations: 'Activar Vibración',
  quickStart: 'Inicio Rápido',
  setUpPlayers: 'Configurar Jugadores',
  secondsSuffix: 's',

  playerSetup: 'Jugadores',
  playerNamePlaceholder: 'Jugador {n}',
  playerSetupHint: 'Escribe el nombre de cada jugador. La app elegirá al impostor en secreto.',
  revealRoles: 'Revelar Roles',

  passPhoneTo: 'Pasa el teléfono a',
  revealMyRole: 'Revelar Mi Rol',
  normalPlayer: 'JUGADOR NORMAL',
  impostorRole: 'IMPOSTOR',
  holdTheButtonFor: 'Mantén el botón durante',
  seconds: 'Segundos',
  keepItSecret: 'No dejes que nadie sepa tu tiempo asignado.',
  gotIt: 'Entendido',
  allRolesSeen: 'Todos han visto su rol.',
  placePhoneOnTable: 'Coloca el teléfono sobre la mesa donde todos puedan verlo.',
  startGame: 'INICIAR',

  turnOf: 'Turno de {name}',
  round: 'Ronda {n} de {m}',
  holdAndRelease: 'Mantén el botón y suéltalo en tu tiempo secreto.',
  timesUp: '¡TIEMPO!',
  playersRemaining: 'Faltan {n}',

  results: 'Resultados',
  whoIsTheImpostor: '¿Quién es el Impostor?',
  discussThenVote: 'Discutan los tiempos y luego voten.',
  startVoting: 'Empezar Votación',
  noHold: '—',

  castYourVote: 'emite tu voto',
  tapNameToVote: 'Toca un nombre para votar. Los votos quedan ocultos hasta que todos voten.',
  voteLocked: 'Voto registrado',
  nextVoter: 'Pasa el teléfono',
  theVotesAreIn: 'Votación Cerrada',
  revealVotes: 'Revelar Votos',
  votes: 'votos',
  revealImpostor: 'Revelar al Impostor',

  theImpostorWas: 'El Impostor Era...',
  theImpostorsWere: 'Los Impostores Eran...',
  assignedHoldTime: 'Tiempo Asignado',
  actualAverage: 'Promedio Real',
  crewWins: '¡ATRAPADO!',
  impostorWins: '¡ESCAPÓ!',
  crewWinsSubtitle: 'La tripulación encontró al impostor.',
  impostorWinsSubtitle: 'El impostor engañó a todos.',
  playAgain: 'Jugar Otra Vez',
  backToHome: 'Inicio',

  gamesPlayed: 'Partidas Jugadas',
  wins: 'Victorias',
  losses: 'Derrotas',
  timesChosenAsImpostor: 'Veces Como Impostor',
  correctVotes: 'Votos Correctos',
  incorrectVotes: 'Votos Incorrectos',
  averageHoldAccuracy: 'Precisión Media',
  longestWinStreak: 'Mejor Racha',
  favoriteDifficulty: 'Dificultad Favorita',
  none: 'Aún nada',

  darkMode: 'Modo Oscuro',
  musicVolume: 'Volumen de Música',
  soundEffects: 'Efectos de Sonido',
  vibration: 'Vibración',
  resetStatistics: 'Borrar Estadísticas',
  language: 'Idioma',
  resetStatsTitle: '¿Borrar Estadísticas?',
  resetStatsBody: 'Esto borra todas las estadísticas de forma permanente.',
  reset: 'Borrar',

  howToPlayIntro:
    'Todos juegan con un solo teléfono. Un jugador es en secreto el Impostor con un tiempo distinto. Observa bien y encuéntralo.',
  howToPlayStep1Title: '1 · Roles Secretos',
  howToPlayStep1:
    'Pasen el teléfono. Cada jugador ve en privado cuánto debe mantener el botón: los normales reciben un tiempo y el Impostor uno ligeramente distinto.',
  howToPlayStep2Title: '2 · Por Turnos',
  howToPlayStep2:
    'Pongan el teléfono en la mesa. Uno por uno, cada jugador mantiene el botón brillante y lo suelta cuando cree haber llegado a su tiempo secreto.',
  howToPlayStep3Title: '3 · Comparar Tiempos',
  howToPlayStep3:
    'Al terminar la cuenta atrás se revelan todos los tiempos. Uno de ellos se verá… raro.',
  howToPlayStep4Title: '4 · Votar',
  howToPlayStep4:
    'Discutan y voten por quien crean que es el Impostor. Si aciertan gana la tripulación; si fallan, el Impostor escapa.',
};

export const TABLES: Record<Language, StringTable> = { en, es };

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  es: 'Español',
};

/** Replaces {placeholders} in a translated string. */
export function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`
  );
}
