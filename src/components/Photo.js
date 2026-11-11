import React, { useEffect, useState } from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { C } from '../theme';
import { sourceFor } from '../cast';

/**
 * A picture that always fills its box (cropped, never stretched).
 * The box needs a size: give `style` a width/height or an aspectRatio.
 * variant: 'p' portrait, 's' square face, 'w' wide — picks the right cut of a cast picture.
 */
export default function Photo({ uri, source, variant = 'p', fallback, style, radius = 0, contain, children }) {
  const [src, setSrc] = useState(uri);
  useEffect(() => { setSrc(uri); }, [uri]);
  const imgSource = source || sourceFor(src, variant);
  return (
    <View style={[styles.box, { borderRadius: radius }, style]}>
      {!!imgSource && (
        <Image
          source={imgSource}
          resizeMode={contain ? 'contain' : 'cover'}
          onError={() => { if (fallback && src !== fallback) setSrc(fallback); }}
          // explicit 100% size: bundled pictures otherwise keep their own pixel size
          style={styles.img}
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: C.card },
  img: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
