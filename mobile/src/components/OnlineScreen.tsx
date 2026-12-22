import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScrollView, Share, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import type { RealtimeChannel } from '@supabase/supabase-js';
import Board, { ScoreRow } from './Board';
import LoadingAnimation from './LoadingAnimation';
import NeonButton from './NeonButton';
import TopBar from './TopBar';
import { Mark, Score, emptyBoard, getWinner } from '../lib/game';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type Phase = 'lobby' | 'connecting' | 'waiting' | 'playing';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I to avoid mix-ups
const makeCode = () =>
  Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');

export default function OnlineScreen({ onBack }: { onBack: () => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 48, 340);

  const myId = useRef(Math.random().toString(36).slice(2)).current;
  const channelRef = useRef<RealtimeChannel | null>(null);

  const [phase, setPhase] = useState<Phase>('lobby');
  const [role, setRole] = useState<'X' | 'O'>('X'); // host = X, guest = O
  const [code, setCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [error, setError] = useState('');
  const [board, setBoard] = useState<Mark[]>(emptyBoard());
  const [xTurn, setXTurn] = useState(true);
  const [score, setScore] = useState<Score>({ X: 0, O: 0, Draw: 0 });

  const result = getWinner(board);
  const isDraw = !result && board.every(Boolean);
  const gameOver = !!result || isDraw;
  const myTurn = xTurn === (role === 'X');

  const resetBoard = () => {
    setBoard(emptyBoard());
    setXTurn(true);
  };
  const resetAll = () => {
    resetBoard();
    setScore({ X: 0, O: 0, Draw: 0 });
  };

  const closeChannel = useCallback(() => {
    const ch = channelRef.current;
    channelRef.current = null;
    if (ch) supabase.removeChannel(ch);
  }, []);

  useEffect(() => closeChannel, [closeChannel]);

  const backToLobby = (msg = '') => {
    closeChannel();
    resetAll();
    setPhase('lobby');
    setError(msg);
  };

  const connect = (roomCode: string, asHost: boolean) => {
    closeChannel();
    resetAll();
    setError('');
    setCode(roomCode);
    setRole(asHost ? 'X' : 'O');
    setPhase('connecting');

    const ch = supabase.channel(`ttt-room-${roomCode}`, {
      config: { broadcast: { self: false }, presence: { key: myId } },
    });
    channelRef.current = ch;

    let tracked = false;
    let hadPeer = false;
    let hostTimer: ReturnType<typeof setTimeout> | null = null;

    const evaluate = () => {
      if (!tracked || channelRef.current !== ch) return;
      const state = ch.presenceState<{ role?: string }>();
      const others = Object.entries(state)
        .filter(([key]) => key !== myId)
        .map(([, metas]) => metas[0]);

      if (asHost) {
        if (others.length > 0) {
          hadPeer = true;
          setPhase('playing');
        } else {
          if (hadPeer) resetAll(); // friend left: start fresh
          hadPeer = false;
          setPhase('waiting');
        }
      } else {
        const host = others.find((p) => p?.role === 'host');
        if (host) {
          if (hostTimer) clearTimeout(hostTimer);
          hostTimer = null;
          if (!hadPeer && others.length > 1) return backToLobby('This room is already full.');
          hadPeer = true;
          setPhase('playing');
        } else if (!hostTimer) {
          // The host may only be slow to appear, or reconnecting: wait before giving up
          hostTimer = setTimeout(() => {
            if (channelRef.current !== ch) return;
            backToLobby(hadPeer ? 'The host left the room.' : 'Room not found. Check the code and try again.');
          }, 4000);
        }
      }
    };

    ch.on('broadcast', { event: 'move' }, ({ payload }) => {
      const { index, mark } = payload as { index: number; mark: 'X' | 'O' };
      setBoard((b) => {
        if (b[index]) return b;
        const n = [...b];
        n[index] = mark;
        return n;
      });
      setXTurn(mark === 'O');
    })
      .on('broadcast', { event: 'restart' }, () => resetBoard())
      .on('broadcast', { event: 'reset' }, () => resetAll())
      .on('presence', { event: 'sync' }, evaluate)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const rejoined = tracked; // true when reconnecting after a network drop
          const res = await ch.track({ role: asHost ? 'host' : 'guest' });
          if (channelRef.current !== ch) return; // left the room meanwhile
          if (res !== 'ok' && !rejoined) {
            return backToLobby('Could not connect. Check your internet and try again.');
          }
          tracked = true;
          if (rejoined) {
            // Moves may have been missed, so both players start fresh
            resetAll();
            ch.send({ type: 'broadcast', event: 'reset', payload: {} });
          }
          evaluate();
        } else if (!tracked && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          backToLobby('Could not connect. Check your internet and try again.');
        }
      });
  };

  const createRoom = () => connect(makeCode(), true);
  const joinRoom = () => {
    const c = joinInput.trim().toUpperCase();
    if (c.length !== 5) return setError('Enter the 5-character room code.');
    connect(c, false);
  };

  const press = (i: number) => {
    if (phase !== 'playing' || board[i] || gameOver || !myTurn) return;
    const n = [...board];
    n[i] = role;
    setBoard(n);
    setXTurn(role !== 'X');
    channelRef.current?.send({ type: 'broadcast', event: 'move', payload: { index: i, mark: role } });
  };

  const playAgain = () => {
    resetBoard();
    channelRef.current?.send({ type: 'broadcast', event: 'restart', payload: {} });
  };

  // Count the result once when a game ends
  useEffect(() => {
    if (result) setScore((s) => ({ ...s, [result.player]: s[result.player] + 1 }));
    else if (isDraw) setScore((s) => ({ ...s, Draw: s.Draw + 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameOver]);

  const shareCode = () =>
    Share.share({ message: `Play Tic Tac Toe with me! Open the app, tap Online, then Join Room and enter code: ${code}` });

  const status = result
    ? result.player === role ? 'You win!' : 'Your friend wins!'
    : isDraw
    ? "It's a draw!"
    : myTurn ? 'Your turn' : "Friend's turn";

  return (
    <View style={styles.root}>
      <TopBar
        title={phase === 'lobby' ? 'Online' : `Room ${code}`}
        onBack={() => (phase === 'lobby' ? onBack() : backToLobby())}
      />

      {phase === 'lobby' && (
        <ScrollView contentContainerStyle={styles.center} keyboardShouldPersistTaps="handled">
          {!isSupabaseConfigured && (
            <Text style={styles.warn}>
              Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file, then restart Expo.
            </Text>
          )}
          <NeonButton title="Create Room" subtitle="Get a code to share with a friend" color="#ff9100" width={290} onPress={createRoom} disabled={!isSupabaseConfigured} />

          <Text style={styles.or}>— or join a friend —</Text>

          <TextInput
            value={joinInput}
            onChangeText={(t) => { setJoinInput(t.toUpperCase()); setError(''); }}
            placeholder="ENTER CODE"
            placeholderTextColor="#555"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={5}
            style={styles.input}
          />
          <NeonButton title="Join Room" color="#00c3ff" width={290} onPress={joinRoom} disabled={!isSupabaseConfigured} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </ScrollView>
      )}

      {phase === 'connecting' && (
        <View style={styles.center}>
          <LoadingAnimation size={170} label="Connecting" />
        </View>
      )}

      {phase === 'waiting' && (
        <View style={styles.center}>
          <Text style={styles.label}>Share this code with your friend</Text>
          <Text style={styles.code}>{code}</Text>
          <NeonButton title="Share Code" color="#ff9100" width={200} onPress={shareCode} />
          <View style={{ marginTop: 30 }}>
            <LoadingAnimation size={120} label="Waiting for friend" />
          </View>
        </View>
      )}

      {phase === 'playing' && (
        <View style={styles.center}>
          <Text style={styles.label}>You are {role} · {role === 'X' ? 'you start' : 'friend starts'}</Text>
          <ScoreRow score={score} xLabel={role === 'X' ? 'You' : 'Friend'} oLabel={role === 'O' ? 'You' : 'Friend'} />
          <Text style={styles.status}>{status}</Text>
          <Board board={board} winLine={result?.line} onPress={press} size={size} />
          <View style={{ marginTop: 24, gap: 12, alignItems: 'center' }}>
            {gameOver && <NeonButton title="Play Again" color="#2ea043" filled width={200} onPress={playAgain} />}
            <Text style={styles.leave} onPress={() => backToLobby()}>Leave Room</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingBottom: 24 },
  or: { color: 'rgba(255,255,255,0.4)', marginVertical: 8 },
  input: {
    width: 290, textAlign: 'center', color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: 8,
    borderWidth: 2, borderColor: '#25253a', borderRadius: 14, paddingVertical: 12, backgroundColor: '#0d0d14',
  },
  error: { color: '#ff5c7a', fontSize: 15, textAlign: 'center', marginTop: 6, paddingHorizontal: 24 },
  warn: { color: '#ffc800', fontSize: 14, textAlign: 'center', paddingHorizontal: 28, marginBottom: 8 },
  label: { color: 'rgba(255,255,255,0.6)', fontSize: 15, marginBottom: 6 },
  code: { color: '#fff', fontSize: 54, fontWeight: '900', letterSpacing: 10, marginBottom: 10 },
  status: { color: '#fff', fontSize: 22, fontWeight: '600', marginBottom: 14, height: 30 },
  leave: { color: '#8b949e', fontSize: 15, padding: 8 },
});
