import React from 'react';
import { Animated, Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import NeonButton from './NeonButton';
import { usePingPong } from '../lib/useLoop';

export type MenuChoice = 'cpu' | 'local' | 'online';

export default function MainMenu({ onSelect }: { onSelect: (m: MenuChoice) => void }) {
  const { width } = useWindowDimensions();
  const logo = Math.min(width * 0.72, 300);
  const btnW = Math.min(width - 64, 330);
  const float = usePingPong(3200);

  return (
    <View style={styles.root}>
      <Animated.View
        style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }}
      >
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: logo, height: logo }}
          resizeMode="contain"
        />
      </Animated.View>

      <View style={styles.buttons}>
        <NeonButton title="Computer" subtitle="Play against the AI" color="#00c3ff" width={btnW} onPress={() => onSelect('cpu')} />
        <NeonButton title="Multiplayer" subtitle="Two players, one phone" color="#d900ff" width={btnW} onPress={() => onSelect('local')} />
        <NeonButton title="Online" subtitle="Play a friend with a room code" color="#ff9100" width={btnW} onPress={() => onSelect('online')} />
      </View>

      <Text style={styles.footer}>Neon Tic Tac Toe</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  buttons: { gap: 14, marginTop: 8 },
  footer: { color: 'rgba(255,255,255,0.25)', fontSize: 12, letterSpacing: 3, marginTop: 28, textTransform: 'uppercase' },
});
