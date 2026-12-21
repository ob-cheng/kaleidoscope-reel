// The cut list: [frame, scene in scene.html, settings]. Every cut plays one note unless it is quiet.
// Notes: chord = which one, ring = seconds it may last, loud = 0 to 1. type = frames on which a letter of the name is typed
// Film: from = first frame of footage.mp4, day = frames until the meadow is bright enough for a dark mark
export const FPS = 30;

// Cut to a beat: 112.5 a minute, so a beat is 16 frames, a bar 64, and every half, quarter and eighth of a beat is a whole frame.
//   bars 1-2  slowing down, each gap a tenth longer, until the gap is exactly one beat
//   bars 3-4  on the beat, then twice, four and eight times as fast; half a beat of silence
//   bar 5     the kaleidoscope opens     bar 6  meadow, then words on the beat     bar 7  the last word, the name, home
// Times may fall between frames: the sound is played exactly there, the picture changes on the nearest frame.
const BEAT = 16;
// n cuts over two bars, every gap longer than the last by the same share, arriving at one beat
function slow(n) {
  const gaps = (grow) => Array.from({ length: n }, (_, k) => BEAT / grow ** (n - k)), sum = (l) => l.reduce((a, b) => a + b, 0);
  let lo = 1.01, hi = 2; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (sum(gaps(mid)) > 128) lo = mid; else hi = mid; }
  return gaps(lo).map((_, k, l) => sum(l.slice(0, k)));
}
const intro = [['masthead'], ['sky'], ['ask'], ['tabs'], ['name'], ['keys'], ['curtain', { bg: '#3d0a10', dot: '#d8444a' }], ['billboard'], ['tube'], ['word', { s: 'Ask', on: 'red' }], ['word', { s: 'Explore', on: 'ink' }], ['word', { s: 'Discover', on: 'paper' }], ['word', { s: 'Decide', on: 'red' }], ['picture'], ['list'], ['ring'], ['boot'], ['feed'], ['word', { s: '万花筒', on: 'red' }], ['phoneLight'], ['look']];
const starts = slow(intro.length);
const run = (from, gap, chord, loud, scenes) => scenes.map(([scene, set], k) => [from + k * gap, scene, { ...set, chord, loud: loud(k, scenes.length) }]);
export const EDIT = { end: 448, tap: 416, sign: 400, type: [404, 406, 408, 410, 412, 414, 416], cuts: [...intro.map(([scene, set], k) => [starts[k], scene, set]),
  ...run(128, 16, 'Db', () => 1, [['ticket'], ['board']]), ...run(160, 8, 'Db', (k) => [1, 0.7][k % 2], [['phoneDark'], ['blueprint'], ['sticker'], ['chart']]),
  ...run(192, 4, 'Eb', (k) => [1, 0.55, 0.75, 0.55][k % 4], [['eyeTest'], ['calendar'], ['select'], ['clock'], ['chat'], ['stamp'], ['apps'], ['phonePicture']]),
  ...run(224, 2, 'Eb', (k, n) => 0.4 + 0.6 * k / n, [['wave'], ['wallpaper'], ['progress'], ['curtain', { bg: '#c8101f', dot: '#ffd9d2' }], ['about'], ['letters'], ['burst', { rays: 12 }], ['tunnel'], ['burst', { rays: 24 }], ['tunnel', { from: 9 }], ['burst', { rays: 40 }], ['tunnel', { from: 18, ring: 0.06 }]]), [248, 'dark', { quiet: 1 }],
  [256, 'film', { chord: 'open', ring: 2.1, from: 0 }], [320, 'film', { chord: 'Db', ring: 1, from: 64, day: 18 }],
  [352, 'word', { s: 'Same pieces.', on: 'red', chord: 'Eb', ring: 0.45 }], [368, 'word', { s: 'New picture.', on: 'ink', chord: 'Eb', ring: 0.45 }], [384, 'word', { s: 'Every turn.', on: 'paper', chord: 'Fm', ring: 0.45 }], [400, 'typed', { chord: 'Eb', loud: 0.6, ring: 0.45 }]] };
