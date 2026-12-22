import React from 'react';
import { Animated, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Circle, Defs, G, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import SvgPiece from './SvgPiece';
import AnimatedDots from './AnimatedDots';
import NeonButton from './NeonButton';
import { useLoop, usePingPong } from '../lib/useLoop';

export default function OfflineScreen({ onBack }: { onBack?: () => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(220, width * 0.6);
  const k = size / 260;

  const float = usePingPong(4800);
  const breathe = usePingPong(5200);
  const tiltL = usePingPong(3800);
  const tiltR = usePingPong(3800);
  const dimL = useLoop(4200);
  const dimR = useLoop(4200, 600);
  const mouth = usePingPong(4800);
  const dot = usePingPong(3200);

  const flicker = (v: Animated.Value) =>
    v.interpolate({ inputRange: [0, 0.45, 0.52, 0.6, 1], outputRange: [0.92, 0.72, 0.45, 0.9, 0.92] });

  return (
    <View style={styles.root}>
      <Animated.View
        style={{
          width: size,
          height: 280 * k,
          transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }],
        }}
      >
        {/* Grid */}
        <SvgPiece
          vb={[0, 0, 260, 280]}
          k={k}
          style={{ opacity: breathe.interpolate({ inputRange: [0, 1], outputRange: [0.58, 0.82] }) }}
        >
          <Defs>
            <LinearGradient id="offGrid" gradientUnits="userSpaceOnUse" x1="34" y1="62" x2="226" y2="254">
              <Stop offset="0" stopColor="#c026d3" stopOpacity="0.85" />
              <Stop offset="0.5" stopColor="#7c3aed" stopOpacity="0.75" />
              <Stop offset="1" stopColor="#0ea5e9" stopOpacity="0.85" />
            </LinearGradient>
          </Defs>
          <G stroke="url(#offGrid)" strokeWidth="6" strokeLinecap="round">
            <Line x1="94" y1="62" x2="94" y2="254" />
            <Line x1="166" y1="62" x2="166" y2="254" />
            <Line x1="34" y1="126" x2="226" y2="126" />
            <Line x1="34" y1="190" x2="226" y2="190" />
          </G>
        </SvgPiece>

        {/* Left dizzy X eye */}
        <SvgPiece
          vb={[40, 70, 44, 44]}
          k={k}
          style={{
            opacity: flicker(dimL),
            transform: [
              { rotate: tiltL.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '6deg'] }) },
              { scale: tiltL.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.03] }) },
            ],
          }}
        >
          <Defs>
            <LinearGradient id="eyeL" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#e879f9" />
              <Stop offset="1" stopColor="#a855f7" />
            </LinearGradient>
          </Defs>
          <Line x1="48" y1="78" x2="76" y2="106" stroke="url(#eyeL)" strokeWidth="7.5" strokeLinecap="round" />
          <Line x1="76" y1="78" x2="48" y2="106" stroke="url(#eyeL)" strokeWidth="7.5" strokeLinecap="round" />
        </SvgPiece>

        {/* Right dizzy X eye */}
        <SvgPiece
          vb={[176, 70, 44, 44]}
          k={k}
          style={{
            opacity: flicker(dimR),
            transform: [
              { rotate: tiltR.interpolate({ inputRange: [0, 1], outputRange: ['4deg', '-6deg'] }) },
              { scale: tiltR.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.03] }) },
            ],
          }}
        >
          <Defs>
            <LinearGradient id="eyeR" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#38bdf8" />
              <Stop offset="1" stopColor="#0284c7" />
            </LinearGradient>
          </Defs>
          <Line x1="184" y1="78" x2="212" y2="106" stroke="url(#eyeR)" strokeWidth="7.5" strokeLinecap="round" />
          <Line x1="212" y1="78" x2="184" y2="106" stroke="url(#eyeR)" strokeWidth="7.5" strokeLinecap="round" />
        </SvgPiece>

        {/* Mouth */}
        <SvgPiece
          vb={[100, 136, 60, 40]}
          k={k}
          style={{
            opacity: mouth.interpolate({ inputRange: [0, 1], outputRange: [0.78, 0.96] }),
            transform: [
              { translateY: mouth.interpolate({ inputRange: [0, 1], outputRange: [0, 2] }) },
              { scaleX: mouth.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] }) },
            ],
          }}
        >
          <Defs>
            <LinearGradient id="mouthG" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0" stopColor="#fb923c" />
              <Stop offset="0.5" stopColor="#f59e0b" />
              <Stop offset="1" stopColor="#fb923c" />
            </LinearGradient>
          </Defs>
          <Path d="M110 166 Q130 144 150 166" fill="none" stroke="url(#mouthG)" strokeWidth="6.5" strokeLinecap="round" />
        </SvgPiece>

        {/* Fading "no signal" dot */}
        <SvgPiece
          vb={[120, 14, 20, 20]}
          k={k}
          style={{
            opacity: dot.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.75] }),
            transform: [
              { translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
              { scale: dot.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
            ],
          }}
        >
          <Circle cx="130" cy="24" r="5" fill="#94a3b8" />
        </SvgPiece>
      </Animated.View>

      <View style={{ marginTop: 28 }}>
        <AnimatedDots label="Offline" />
      </View>
      <Text style={styles.hint}>No internet connection.{'\n'}We'll reconnect automatically.</Text>

      {onBack ? (
        <View style={{ marginTop: 28 }}>
          <NeonButton title="Back to Menu" color="#8b949e" onPress={onBack} width={200} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 },
  hint: { color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 14, fontSize: 14, lineHeight: 20 },
});
