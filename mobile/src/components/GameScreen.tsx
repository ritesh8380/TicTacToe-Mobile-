import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Board, { ScoreRow } from './Board';
import NeonButton from './NeonButton';
import TopBar from './TopBar';
import { Mark, Score, cpuMove, emptyBoard, getWinner } from '../lib/game';

export default function GameScreen({ mode, onBack }: { mode: 'cpu' | 'local'; onBack: () => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 48, 340);

  const [board, setBoard] = useState<Mark[]>(emptyBoard());
  const [xTurn, setXTurn] = useState(true);
  const [score, setScore] = useState<Score>({ X: 0, O: 0, Draw: 0 });

  const result = getWinner(board);
  const isDraw = !result && board.every(Boolean);
  const gameOver = !!result || isDraw;

  const play = (i: number) => {
    if (board[i] || gameOver) return;
    if (mode === 'cpu' && !xTurn) return; // wait for the computer
    const next = [...board];
    next[i] = xTurn ? 'X' : 'O';
    setBoard(next);
    setXTurn(!xTurn);
  };

  // Count the result once when a game ends
  useEffect(() => {
    if (result) setScore((s) => ({ ...s, [result.player]: s[result.player] + 1 }));
    else if (isDraw) setScore((s) => ({ ...s, Draw: s.Draw + 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  // Computer plays O
  useEffect(() => {
    if (mode === 'cpu' && !xTurn && !gameOver) {
      const t = setTimeout(() => {
        const i = cpuMove(board);
        const next = [...board];
        next[i] = 'O';
        setBoard(next);
        setXTurn(true);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [mode, xTurn, gameOver, board]);

  const newGame = () => {
    setBoard(emptyBoard());
    setXTurn(true);
  };

  const status = result
    ? mode === 'cpu'
      ? result.player === 'X' ? 'You win!' : 'Computer wins!'
      : `Player ${result.player} wins!`
    : isDraw
    ? "It's a draw!"
    : mode === 'cpu'
    ? xTurn ? 'Your turn' : 'Computer is thinking...'
    : `Player ${xTurn ? 'X' : 'O'}'s turn`;

  return (
    <View style={styles.root}>
      <TopBar title={mode === 'cpu' ? 'vs Computer' : 'Multiplayer'} onBack={onBack} />
      <View style={styles.body}>
        <ScoreRow score={score} xLabel={mode === 'cpu' ? 'You' : 'X'} oLabel={mode === 'cpu' ? 'CPU' : 'O'} />
        <Text style={styles.status}>{status}</Text>
        <Board board={board} winLine={result?.line} onPress={play} size={size} />
        <View style={{ marginTop: 26, gap: 12, alignItems: 'center' }}>
          <NeonButton title="New Game" color="#2ea043" filled width={200} onPress={newGame} />
          <Text style={styles.reset} onPress={() => setScore({ X: 0, O: 0, Draw: 0 })}>Reset Scores</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 24 },
  status: { color: '#fff', fontSize: 22, fontWeight: '600', marginBottom: 18, height: 30 },
  reset: { color: '#8b949e', fontSize: 15, padding: 8 },
});
