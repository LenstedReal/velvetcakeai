import React, { createContext, useContext } from 'react';
import { useFonts } from 'expo-font';
import * as GreatVibes from '@expo-google-fonts/great-vibes';

// The handwriting font of the "by LenstedReal" signature.
export const SCRIPT = 'VelvetScript';

const file = GreatVibes ? GreatVibes.GreatVibes_400Regular : null;
const MAP = file ? { [SCRIPT]: file } : {};

const Ctx = createContext(false);
/** true once the handwriting font is ready to use. */
export const useScriptFont = () => useContext(Ctx);

export function FontProvider({ children }) {
  const [loaded] = useFonts(MAP);
  return <Ctx.Provider value={!!file && !!loaded}>{children}</Ctx.Provider>;
}
