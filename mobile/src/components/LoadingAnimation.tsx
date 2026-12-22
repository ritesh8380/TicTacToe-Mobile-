import React from 'react';
import { Animated, View } from 'react-native';
import { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import SvgPiece from './SvgPiece';
import AnimatedDots from './AnimatedDots';
import { useLoop, usePingPong } from '../lib/useLoop';

const CYCLE = 3600;

const grad = (id: string, a: string, b: string) => (
  <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
    <Stop offset="0" stopColor={a} />
    <Stop offset="1" stopColor={b} />
  </LinearGradient>
);

export default function LoadingAnimation({ size = 260, label = 'Loading' }: { size?: number; label?: string }) {
  const k = size / 400;
  const sparkle = usePingPong(2400);
  const pulse = usePingPong(CYCLE);
  const s1 = useLoop(CYCLE, 100);
  const s2 = useLoop(CYCLE, 350);
  const s3 = useLoop(CYCLE, 600);
  const s4 = useLoop(CYCLE, 850);
  const s5 = useLoop(CYCLE, 1100);

  const pop = (v: Animated.Value) => ({
    opacity: v.interpolate({ inputRange: [0, 0.12, 0.18, 0.72, 0.88, 1], outputRange: [0, 1, 1, 1, 0, 0] }),
    transform: [
      {
        scale: v.interpolate({
          inputRange: [0, 0.12, 0.18, 0.72, 0.88, 1],
          outputRange: [0.35, 1.08, 1, 1, 0.7, 0.7],
        }),
      },
    ],
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: 420 * k }}>
        {/* Grid */}
        <SvgPiece
          vb={[0, 0, 400, 420]}
          k={k}
          style={{ opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }}
        >
          <Defs>
            <LinearGradient id="gridMain" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="420">
              <Stop offset="0" stopColor="#ff00d4" />
              <Stop offset="0.3" stopColor="#ff6a00" />
              <Stop offset="0.5" stopColor="#ffb800" />
              <Stop offset="0.72" stopColor="#00b4ff" />
              <Stop offset="1" stopColor="#7c00ff" />
            </LinearGradient>
            <RadialGradient id="gold" gradientUnits="userSpaceOnUse" cx="200" cy="92" r="170">
              <Stop offset="0" stopColor="#ffc800" stopOpacity="1" />
              <Stop offset="0.55" stopColor="#ff4d00" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#ff00cc" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <G fill="url(#gridMain)">
            <Path d="M150 96 C158 96 161 125 161 165 L161 325 C161 365 158 394 150 394 C142 394 139 365 139 325 L139 165 C139 125 142 96 150 96 Z" />
            <Path d="M250 96 C258 96 261 125 261 165 L261 325 C261 365 258 394 250 394 C242 394 239 365 239 325 L239 165 C239 125 242 96 250 96 Z" />
            <Path d="M52 195 C52 187 82 184 125 184 L275 184 C318 184 348 187 348 195 C348 203 318 206 275 206 L125 206 C82 206 52 203 52 195 Z" />
            <Path d="M52 295 C52 287 82 284 125 284 L275 284 C318 284 348 287 348 295 C348 303 318 306 275 306 L125 306 C82 306 52 303 52 295 Z" />
          </G>
          <G fill="url(#gold)" opacity={0.8}>
            <Path d="M150 96 C158 96 161 125 161 165 L161 325 C161 365 158 394 150 394 C142 394 139 365 139 325 L139 165 C139 125 142 96 150 96 Z" />
            <Path d="M250 96 C258 96 261 125 261 165 L261 325 C261 365 258 394 250 394 C242 394 239 365 239 325 L239 165 C239 125 242 96 250 96 Z" />
            <Path d="M52 195 C52 187 82 184 125 184 L275 184 C318 184 348 187 348 195 C348 203 318 206 275 206 L125 206 C82 206 52 203 52 195 Z" />
          </G>
        </SvgPiece>

        {/* Sparkle */}
        <SvgPiece
          vb={[158, 18, 84, 84]}
          k={k}
          style={{
            transform: [
              { translateY: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0, -7 * k] }) },
              { scale: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] }) },
              { rotate: sparkle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '8deg'] }) },
            ],
          }}
        >
          <Defs>
            <LinearGradient id="spark" x1="50%" y1="0%" x2="50%" y2="100%">
              <Stop offset="0" stopColor="#ffd500" />
              <Stop offset="1" stopColor="#ff7b00" />
            </LinearGradient>
          </Defs>
          <Path d="M200 18 Q206 54 242 60 Q206 66 200 102 Q194 66 158 60 Q194 54 200 18 Z" fill="url(#spark)" />
        </SvgPiece>

        {/* 1. Top-left purple X */}
        <SvgPiece vb={[64, 106, 72, 72]} k={k} style={pop(s1)}>
          <Defs>{grad('p1', '#d900ff', '#7700ff')}</Defs>
          <Line x1="78" y1="120" x2="122" y2="164" stroke="url(#p1)" strokeWidth="14" strokeLinecap="round" />
          <Line x1="122" y1="120" x2="78" y2="164" stroke="url(#p1)" strokeWidth="14" strokeLinecap="round" />
        </SvgPiece>

        {/* 2. Top-right cyan O */}
        <SvgPiece vb={[264, 106, 72, 72]} k={k} style={pop(s2)}>
          <Defs>{grad('c1', '#00e1ff', '#0077ff')}</Defs>
          <Circle cx="300" cy="142" r="24" fill="none" stroke="url(#c1)" strokeWidth="12" />
        </SvgPiece>

        {/* 3. Centre orange X */}
        <SvgPiece vb={[168, 213, 64, 64]} k={k} style={pop(s3)}>
          <Defs>{grad('o1', '#ffae00', '#ff5500')}</Defs>
          <Line x1="181" y1="226" x2="219" y2="264" stroke="url(#o1)" strokeWidth="13" strokeLinecap="round" />
          <Line x1="219" y1="226" x2="181" y2="264" stroke="url(#o1)" strokeWidth="13" strokeLinecap="round" />
        </SvgPiece>

        {/* 4. Bottom-left cyan O */}
        <SvgPiece vb={[64, 312, 72, 72]} k={k} style={pop(s4)}>
          <Defs>{grad('c2', '#00e1ff', '#0077ff')}</Defs>
          <Circle cx="100" cy="348" r="24" fill="none" stroke="url(#c2)" strokeWidth="12" />
        </SvgPiece>

        {/* 5. Bottom-right purple X */}
        <SvgPiece vb={[264, 312, 72, 72]} k={k} style={pop(s5)}>
          <Defs>{grad('p2', '#d900ff', '#7700ff')}</Defs>
          <Line x1="278" y1="326" x2="322" y2="370" stroke="url(#p2)" strokeWidth="14" strokeLinecap="round" />
          <Line x1="322" y1="326" x2="278" y2="370" stroke="url(#p2)" strokeWidth="14" strokeLinecap="round" />
        </SvgPiece>
      </View>

      <View style={{ marginTop: 20 }}>
        <AnimatedDots label={label} />
      </View>
    </View>
  );
}
