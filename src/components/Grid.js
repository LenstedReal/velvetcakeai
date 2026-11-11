import React from 'react';
import { View } from 'react-native';

/**
 * Lays items out in rows of `cols` equal columns. Each row is its own flex row,
 * so the columns can never wrap onto a second line (which happened when widths
 * were calculated in pixels).
 */
export default function Grid({ items, cols = 2, gap = 12, keyOf = (x) => x.id, renderItem, style }) {
  const rows = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return (
    <View style={style}>
      {rows.map((row, r) => (
        <View key={keyOf(row[0])} style={{ flexDirection: 'row', gap, marginTop: r ? gap : 0 }}>
          {row.map((it, i) => (
            <View key={keyOf(it)} style={{ flex: 1, minWidth: 0 }}>{renderItem(it, r * cols + i)}</View>
          ))}
          {Array.from({ length: cols - row.length }).map((_, i) => <View key={`empty-${i}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}
