// Pictures shipped inside the app. The server refers to them as "/cast/<name>.jpg".
const CAST = {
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

/** Image source for a picture path/URL coming from the server. */
export function sourceFor(uri) {
  if (!uri) return null;
  const m = /^\/cast\/([a-z0-9]+)\.jpg$/.exec(uri);
  if (m && CAST[m[1]]) return CAST[m[1]];
  return { uri };
}
