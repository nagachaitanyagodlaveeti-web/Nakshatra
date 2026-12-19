import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing } from '../utils/theme';

export default function SplashScreen({ onDone }) {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const ring1Scale = useRef(new Animated.Value(0)).current;
  const ring2Scale = useRef(new Animated.Value(0)).current;
  const ring1Opacity = useRef(new Animated.Value(0)).current;
  const ring2Opacity = useRef(new Animated.Value(0)).current;
  const dotRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(ring1Scale, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(ring1Opacity, { toValue: 0.5, duration: 400, useNativeDriver: true }),
        Animated.timing(ring2Scale, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(ring2Opacity, { toValue: 0.3, duration: 500, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(logoScale, { toValue: 1, duration: 800, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }),
      ]),
    ]).start();

    Animated.sequence([
      Animated.delay(900),
      Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(1200),
      Animated.timing(subtitleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.timing(dotRotate, { toValue: 1, duration: 3000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    const timer = setTimeout(() => onDone?.(), 3200);
    return () => clearTimeout(timer);
  }, []);

  const spin = dotRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background, '#000814']} style={styles.container}>
      <View style={styles.center}>
        <Animated.View style={[styles.ring, { width: 300, height: 300, borderRadius: 150, transform: [{ scale: ring2Scale }], opacity: ring2Opacity }]} />
        <Animated.View style={[styles.ring, { width: 210, height: 210, borderRadius: 105, transform: [{ scale: ring1Scale }], opacity: ring1Opacity }]} />

        <Animated.View style={[styles.orbitContainer, { transform: [{ rotate: spin }] }]}>
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <View key={i} style={[styles.orbitDot, {
              transform: [{ rotate: `${deg}deg` }, { translateX: 90 }],
              opacity: 0.7 - i * 0.08,
            }]} />
          ))}
        </Animated.View>

        <Animated.View style={[styles.logoCircle, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          <Text style={styles.logoText}>N</Text>
        </Animated.View>

        <Animated.Text style={[styles.title, { opacity: titleOpacity, marginTop: 150 }]}>NAKSHATRA</Animated.Text>
        <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>Your Intelligent Voice Assistant</Animated.Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  center: { justifyContent: 'center', alignItems: 'center' },
  ring: { position: 'absolute', borderWidth: 1, borderColor: colors.primary },
  orbitContainer: { position: 'absolute', width: 180, height: 180, justifyContent: 'center', alignItems: 'center' },
  orbitDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  logoCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.backgroundCard, borderWidth: 2,
    borderColor: colors.accent, justifyContent: 'center', alignItems: 'center',
  },
  logoText: { fontSize: 48, fontWeight: 'bold', color: colors.accent },
  title: { fontSize: fonts.sizes.xxl, fontWeight: 'bold', color: colors.textPrimary, letterSpacing: 8, textAlign: 'center' },
  subtitle: { marginTop: spacing.sm, fontSize: fonts.sizes.sm, color: colors.textSecondary, letterSpacing: 2 },
});
