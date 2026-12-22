import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Mark from './Mark';
import type { Mark as MarkValue, Score } from '../lib/game';

type Props = {
  board: MarkValue[];
  winLine?: number[];
  onPress: (i: number) => void;
  size: number;
};

export default function Board({ board, winLine = [], onPress, size }: Props) {
  const gap = 8;
  const cell = (size - gap * 2) / 3;
  return (
    <View style={{ width: size, flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {board.map((v, i) => (
        <Pressable
          key={i}
          onPress={() => onPress(i)}
          style={({ pressed }) => [
            styles.cell,
            { width: cell, height: cell },
            winLine.includes(i) && styles.win,
            pressed && !v && styles.pressed,
          ]}
        >
          <Mark value={v} size={cell * 0.72} />
        </Pressable>
      ))}
    </View>
  );
}

export function ScoreRow({ score, xLabel = 'X', oLabel = 'O' }: { score: Score; xLabel?: string; oLabel?: string }) {
  return (
    <View style={styles.scoreRow}>
      <Text style={[styles.score, { color: '#c026ff' }]}>{xLabel}: {score.X}</Text>
      <Text style={[styles.score, { color: '#8b949e' }]}>Draw: {score.Draw}</Text>
      <Text style={[styles.score, { color: '#00c3ff' }]}>{oLabel}: {score.O}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    backgroundColor: '#0d0d14',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#25253a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: '#17172a' },
  win: { borderColor: '#ffc800', backgroundColor: '#2a2208' },
  scoreRow: { flexDirection: 'row', gap: 22, marginBottom: 10 },
  score: { fontSize: 17, fontWeight: '700' },
});
