// Papiere und Stifte. p: Preis in Muenzen, hell: schwarze Schrift auf hellem Papier
export const FARBEN = {
  morgen: { name: 'Morgen', hell: 1, bg: '#f4f1ea', tb: '#fffefb', rim: '#1d1d1b', tl: '#8d897f', ink: '#1d1d1b', dim: '#605d56', a: '#1d1d1b', on: '#f7f4ee', slot: '#d3cec2', dk: '#e2ddd1', sf: '#ece8de', ln: '#b9b4a8' },
  lachs: { name: 'Lachs', p: 300, hell: 1, bg: '#f8e3d3', tb: '#fff8f2', rim: '#2a1e1a', tl: '#a08478', ink: '#2a1e1a', dim: '#70564b', a: '#2a1e1a', on: '#fbeee4', slot: '#e2bfa8', dk: '#ecd0bd', sf: '#f3d9c6', ln: '#cfae9b' },
  sepia: { name: 'Sepia', p: 300, hell: 1, bg: '#e6d8bb', tb: '#f5ebd3', rim: '#3a2a17', tl: '#94805d', ink: '#3a2a17', dim: '#66553a', a: '#3a2a17', on: '#f3e8cf', slot: '#c9b48a', dk: '#d8c69f', sf: '#dfcfac', ln: '#b7a37c' },
  abend: { name: 'Abend', p: 300, bg: '#141413', tb: '#1c1c1a', rim: '#b9b5aa', tl: '#7d7a72', ink: '#efece4', dim: '#a5a198', a: '#efece4', on: '#1a1a18', slot: '#494741', dk: '#2f2e2a', sf: '#252421', ln: '#55534c' },
  gruen: { name: 'Grün', bg: '#1d3b33', tb: '#21443a', rim: '#587d70', tl: '#6f9588', ink: '#eef3ee', dim: '#a3bab0', a: '#e9d9a8', on: '#1c2f29', slot: '#416a5d', dk: '#294f44', sf: '#28493f', ln: '#587d7088', c2: '#c9705c', c3: '#8fb3a4', tief: '#0e211b' },
  blaugrau: { name: 'Blaugrau', bg: '#202329', tb: '#252930', rim: '#5a6372', tl: '#77818f', ink: '#edeff2', dim: '#9aa3af', a: '#9fc3e8', on: '#17202a', slot: '#434a56', dk: '#30353f', sf: '#30363f', ln: '#5a637288', c2: '#d98a7c', c3: '#7c8798', tief: '#0d0f13' },
  petrol: { name: 'Petrol', bg: '#12343f', tb: '#153b47', rim: '#5d8b97', tl: '#6f9ca8', ink: '#e6f1f2', dim: '#92b4bc', a: '#e6f1f2', on: '#12343f', slot: '#3f6b77', dk: '#1d4957', sf: '#1b4653', ln: '#5d8b9788', c2: '#e58f80', c3: '#6fa3b0', tief: '#071b22' }
}
// Farbe der eigenen Zahlen: auf hellem und auf dunklem Papier
export const STIFTE = { kuli: { name: 'Kuli', f: ['#1f4e9b', '#e9d9a8'] }, blei: { name: 'Bleistift', p: 150, f: ['#77736b', '#a9b5b0'] }, tanne: { name: 'Grün', p: 150, f: ['#2c7542', '#93d6a4'] }, lila: { name: 'Violett', p: 150, f: ['#7a3f98', '#c9a6e8'] }, meer: { name: 'Türkis', p: 150, f: ['#0f7a80', '#6fd3d0'] } }
