import React from 'react';
import { View } from 'react-native';
import { Slot } from 'expo-router';
import TabBar from '../../src/components/TabBar';
import { C } from '../../src/theme';

export default function TabsLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}><Slot /></View>
      <TabBar />
    </View>
  );
}
