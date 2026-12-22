import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  title: string;
  subtitle?: string;
  color: string;
  onPress: () => void;
  width?: number | string;
  filled?: boolean;
  disabled?: boolean;
};

export default function NeonButton({ title, subtitle, color, onPress, width, filled, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        {
          width: width as any,
          borderColor: color,
          backgroundColor: filled ? color : 'rgba(255,255,255,0.04)',
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Text style={[styles.title, { color: filled ? '#000' : color }]}>{title}</Text>
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderWidth: 2,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '800', letterSpacing: 0.5 },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 },
});
