import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useLoop } from '../lib/useLoop';

export default function AnimatedDots({ label }: { label: string }) {
  const d1 = useLoop(1400, 0);
  const d2 = useLoop(1400, 200);
  const d3 = useLoop(1400, 400);
  const dot = (v: Animated.Value) => ({
    opacity: v.interpolate({ inputRange: [0, 0.4, 0.8, 1], outputRange: [0.2, 1, 0.2, 0.2] }),
  });
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{label}</Text>
      {[d1, d2, d3].map((v, i) => (
        <Animated.Text key={i} style={[styles.text, dot(v)]}>.</Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  text: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
});
