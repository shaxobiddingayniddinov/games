// BURA CLUB online: the same rooms as LAST CARD (zarb.js), other rules (bura-engine.js), up to 6 people.
module.exports = require('./zarb.js').make(require('./bura-engine.js'), {
  max: 6, hero: 'goat', back: 'red', place: 'train',
  names: ['Bruno', 'Greta', 'Oscar', 'Nora', 'Felix', 'Clara', 'Hugo', 'Alma'],
  heroes: ['bear', 'wolf', 'boar', 'stag', 'fox', 'cat', 'owl', 'sheep', 'goat', 'hare', 'coon', 'cock'],
});
