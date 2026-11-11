// Pictures shipped inside the app. The server refers to a character picture as
// "/cast/<name>.jpg"; the app shows the bundled file in the shape that fits:
//   p = portrait 3:4 (cards, hero, stories)   s = square face (avatars)   w = wide 4:3 (profile cover)
const P = {
  valentina: require('../assets/cast/valentina.jpg'), elena: require('../assets/cast/elena.jpg'),
  selin: require('../assets/cast/selin.jpg'), mia: require('../assets/cast/mia.jpg'),
  chloe: require('../assets/cast/chloe.jpg'), aylin: require('../assets/cast/aylin.jpg'),
  nadia: require('../assets/cast/nadia.jpg'), jasmine: require('../assets/cast/jasmine.jpg'),
  hana: require('../assets/cast/hana.jpg'), lucia: require('../assets/cast/lucia.jpg'),
  marco: require('../assets/cast/marco.jpg'), marco2: require('../assets/cast/marco2.jpg'),
  deniz: require('../assets/cast/deniz.jpg'), adrian: require('../assets/cast/adrian.jpg'),
  adrian2: require('../assets/cast/adrian2.jpg'), akari: require('../assets/cast/akari.jpg'),
  mirai: require('../assets/cast/mirai.jpg'),
};
const S = {
  valentina: require('../assets/cast/valentina_s.jpg'), elena: require('../assets/cast/elena_s.jpg'),
  selin: require('../assets/cast/selin_s.jpg'), mia: require('../assets/cast/mia_s.jpg'),
  chloe: require('../assets/cast/chloe_s.jpg'), aylin: require('../assets/cast/aylin_s.jpg'),
  nadia: require('../assets/cast/nadia_s.jpg'), jasmine: require('../assets/cast/jasmine_s.jpg'),
  hana: require('../assets/cast/hana_s.jpg'), lucia: require('../assets/cast/lucia_s.jpg'),
  marco: require('../assets/cast/marco_s.jpg'), marco2: require('../assets/cast/marco2_s.jpg'),
  deniz: require('../assets/cast/deniz_s.jpg'), adrian: require('../assets/cast/adrian_s.jpg'),
  adrian2: require('../assets/cast/adrian2_s.jpg'), akari: require('../assets/cast/akari_s.jpg'),
  mirai: require('../assets/cast/mirai_s.jpg'),
};
const W = {
  valentina: require('../assets/cast/valentina_w.jpg'), elena: require('../assets/cast/elena_w.jpg'),
  selin: require('../assets/cast/selin_w.jpg'), mia: require('../assets/cast/mia_w.jpg'),
  chloe: require('../assets/cast/chloe_w.jpg'), aylin: require('../assets/cast/aylin_w.jpg'),
  nadia: require('../assets/cast/nadia_w.jpg'), jasmine: require('../assets/cast/jasmine_w.jpg'),
  hana: require('../assets/cast/hana_w.jpg'), lucia: require('../assets/cast/lucia_w.jpg'),
  marco: require('../assets/cast/marco_w.jpg'), marco2: require('../assets/cast/marco2_w.jpg'),
  deniz: require('../assets/cast/deniz_w.jpg'), adrian: require('../assets/cast/adrian_w.jpg'),
  adrian2: require('../assets/cast/adrian2_w.jpg'), akari: require('../assets/cast/akari_w.jpg'),
  mirai: require('../assets/cast/mirai_w.jpg'),
};
const SETS = { p: P, s: S, w: W };

export const SCENE_ART = {
  1: require('../assets/scenes/s1.jpg'), 2: require('../assets/scenes/s2.jpg'), 3: require('../assets/scenes/s3.jpg'),
  4: require('../assets/scenes/s4.jpg'), 5: require('../assets/scenes/s5.jpg'), 6: require('../assets/scenes/s6.jpg'),
  7: require('../assets/scenes/s7.jpg'), 8: require('../assets/scenes/s8.jpg'), 9: require('../assets/scenes/s9.jpg'),
  10: require('../assets/scenes/s10.jpg'), 11: require('../assets/scenes/s11.jpg'), 12: require('../assets/scenes/s12.jpg'),
};
export const TILE_ART = {
  live: require('../assets/scenes/live.jpg'), roleplay: require('../assets/scenes/roleplay.jpg'),
  roulette: require('../assets/scenes/roulette.jpg'), studio: require('../assets/scenes/studio.jpg'),
};
export const MARK = require('../assets/mark.png');

/** Image source for a picture path/URL coming from the server. */
export function sourceFor(uri, variant = 'p') {
  if (!uri || typeof uri !== 'string') return null;
  const m = /^\/cast\/([a-z0-9]+)\.jpg$/.exec(uri);
  if (m) {
    const set = SETS[variant] || P;
    return set[m[1]] || P[m[1]] || null;
  }
  return { uri };
}
