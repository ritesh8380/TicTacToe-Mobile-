import React from 'react';
import { Animated } from 'react-native';
import Svg from 'react-native-svg';

type Props = {
  vb: [number, number, number, number]; // x, y, w, h in the artwork's own coordinates
  k: number; // scale: screen px per artwork unit
  style?: any;
  children: React.ReactNode;
};

// Draws one piece of the artwork in its own animatable box,
// so it can rotate / scale around its own centre.
export default function SvgPiece({ vb, k, style, children }: Props) {
  const [x, y, w, h] = vb;
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: x * k, top: y * k, width: w * k, height: h * k }, style]}
    >
      <Svg width="100%" height="100%" viewBox={`${x} ${y} ${w} ${h}`}>
        {children}
      </Svg>
    </Animated.View>
  );
}
