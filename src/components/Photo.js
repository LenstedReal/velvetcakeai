import React, { useState } from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { C } from '../theme';
import { sourceFor } from '../cast';

/** Photo with a soft placeholder, fade-in, and an automatic fallback picture. */
export default function Photo({ uri, fallback, style, children, radius = 0, source, position }) {
  const [src, setSrc] = useState(uri);
  React.useEffect(() => { setSrc(uri); }, [uri]);
  const imgSource = source || sourceFor(src);
  const [loaded, setLoaded] = useState(false);
  return (
    <View style={[styles.box, { borderRadius: radius }, style]}>
      {!!imgSource && (
        <Image
          source={imgSource}
          onLoad={() => setLoaded(true)}
          onError={() => { if (fallback && src !== fallback) setSrc(fallback); }}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, { opacity: loaded ? 1 : 0, borderRadius: radius }]}
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', backgroundColor: C.surface2 },
});
