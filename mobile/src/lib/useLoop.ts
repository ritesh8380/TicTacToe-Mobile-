import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

// 0 -> 1 repeating (linear). Use interpolate() to shape it.
export function useLoop(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
      ),
    ]);
    anim.start();
    return () => anim.stop();
  }, [v, duration, delay]);
  return v;
}

// 0 -> 1 -> 0 smoothly (ease in/out). One full cycle = duration.
export function usePingPong(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const step = (toValue: number) =>
      Animated.timing(v, {
        toValue,
        duration: duration / 2,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(Animated.sequence([step(1), step(0)])),
    ]);
    anim.start();
    return () => anim.stop();
  }, [v, duration, delay]);
  return v;
}
