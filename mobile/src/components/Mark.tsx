import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Stop } from 'react-native-svg';
import type { Mark as MarkValue } from '../lib/game';

export default function Mark({ value, size }: { value: MarkValue; size: number }) {
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    scale.setValue(0);
    if (value) Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [value, scale]);

  if (!value) return null;

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="gx" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor="#d900ff" />
            <Stop offset="1" stopColor="#7700ff" />
          </LinearGradient>
          <LinearGradient id="go" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0" stopColor="#00e1ff" />
            <Stop offset="1" stopColor="#0077ff" />
          </LinearGradient>
        </Defs>
        {value === 'X' ? (
          <>
            <Line x1="26" y1="26" x2="74" y2="74" stroke="url(#gx)" strokeWidth="13" strokeLinecap="round" />
            <Line x1="74" y1="26" x2="26" y2="74" stroke="url(#gx)" strokeWidth="13" strokeLinecap="round" />
          </>
        ) : (
          <Circle cx="50" cy="50" r="25" fill="none" stroke="url(#go)" strokeWidth="12" />
        )}
      </Svg>
    </Animated.View>
  );
}
