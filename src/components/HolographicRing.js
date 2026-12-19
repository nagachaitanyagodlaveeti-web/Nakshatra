import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { colors } from '../utils/theme';

export default function HolographicRing({ size = 220, isListening = false, isSpeaking = false, style }) {
  const rotate1 = useRef(new Animated.Value(0)).current;
  const rotate2 = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Outer ring rotation
    Animated.loop(
      Animated.timing(rotate1, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Inner ring rotation (reverse)
    Animated.loop(
      Animated.timing(rotate2, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  useEffect(() => {
    if (isListening || isSpeaking) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.2, duration: 500, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1.0, duration: 500, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1.0, duration: 400, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.4, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.04, duration: 2000, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1.0, duration: 2000, useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 0.8, duration: 1500, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isListening, isSpeaking]);

  const spin1 = rotate1.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const spin2 = rotate2.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });
  const statusColor = isListening ? colors.success : isSpeaking ? colors.accent : colors.primary;
  const half = size / 2;

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Outer glow circle */}
      <Animated.View style={[styles.glowRing, {
        width: size * 1.3, height: size * 1.3, borderRadius: size * 0.65,
        borderColor: statusColor + '20', opacity: glow,
      }]} />

      {/* Middle static ring */}
      <View style={[styles.staticRing, {
        width: size * 0.78, height: size * 0.78,
        borderRadius: size * 0.39, borderColor: statusColor + '50',
      }]} />

      {/* Outer rotating ring */}
      <Animated.View style={[styles.rotatingRing, {
        width: size, height: size, borderRadius: half,
        borderColor: colors.accent, transform: [{ rotate: spin1 }],
      }]}>
        <View style={[styles.dot, { backgroundColor: statusColor, top: 0, left: half - 4 }]} />
        <View style={[styles.dotSmall, { backgroundColor: statusColor, bottom: 8, right: 8 }]} />
      </Animated.View>

      {/* Inner rotating ring */}
      <Animated.View style={[styles.rotatingRing, {
        width: size * 0.6, height: size * 0.6,
        borderRadius: size * 0.3, borderColor: colors.primaryLight + '70',
        transform: [{ rotate: spin2 }],
      }]}>
        <View style={[styles.dotSmall, { backgroundColor: colors.accent, top: 0, left: (size * 0.6 / 2) - 3 }]} />
      </Animated.View>

      {/* Core */}
      <Animated.View style={[styles.core, {
        width: size * 0.32, height: size * 0.32,
        borderRadius: size * 0.16, backgroundColor: statusColor + '15',
        transform: [{ scale: pulse }], opacity: glow,
      }]}>
        <View style={[styles.coreDot, { backgroundColor: statusColor }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center' },
  glowRing: { position: 'absolute', borderWidth: 1 },
  staticRing: { position: 'absolute', borderWidth: 1 },
  rotatingRing: { position: 'absolute', borderWidth: 1.5, borderStyle: 'dashed' },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  dotSmall: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5 },
  core: { position: 'absolute', justifyContent: 'center', alignItems: 'center' },
  coreDot: { width: 14, height: 14, borderRadius: 7 },
});
