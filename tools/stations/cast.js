// The people of the stations' sentences and stories: the same in every station, in both courses (a name is no word to learn).
// The drawing gets them as MIA, TOM ... beside the parts of tools/pics (own.js, own_story.js, own_story_shared.js).
module.exports = K => {
  const { GOLD, BLUE, TEAL, PURP, GREEN, RED, PINK, STEEL } = K;
  return {
    MIA: { t: GOLD, h: '#3a2620', girl: 1 },                 // new in town; the player's friend all along the line
    TOM: { t: BLUE, h: '#7a4a28', beard: 1 },                // Mia's neighbour, always a little too optimistic
    LENA: { t: TEAL, h: '#c4472f', girl: 1 },                // Mia's friend, always tired, loves coffee
    DANIEL: { t: PURP, h: '#33241e' },                       // works in the café at the station
    NOA: { t: PINK, h: '#8a5a2c', girl: 1 },                 // Tom's little daughter (draw her small, k .7)
    BEN: { t: GREEN, h: '#caa04a' },                         // a colleague, forgets everything
    GRANNY: { t: PURP, h: '#eeeae4', girl: 1, bun: 1, spec: 1 }, GRANDAD: { t: STEEL, h: '#eeeae4', beard: 1, spec: 1 }   // Mia's
  };
};
// Max: the dog (dog(x, y, k, mood, pose)). Every spelling of a name in the texts:
module.exports.NAMES = { de: ['Mia', 'Mias', 'Tom', 'Toms', 'Lena', 'Lenas', 'Daniel', 'Daniels', 'Noa', 'Noas', 'Ben', 'Bens', 'Max', 'Berlin'], he: ['מיה', 'תום', 'לנה', 'דניאל', 'נועה', 'בן~', 'מקס', 'ברלין'] };
