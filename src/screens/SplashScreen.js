import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing } from '../utils/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ onDone }) {
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.3);
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const ring1Scale = useSharedValue(0);
  const ring2Scale = useSharedValue(0);
  const ring3Scale = useSharedValue(0);
  const ring1Opacity = useSharedValue(0);
  const ring2Opacity = useSharedValue(0);
  const ring3Opacity = useSharedValue(0);
  const dotRotate = useSharedValue(0);

  useEffect(() => {
    // Ring expansions
    ring1Scale.value = withDelay(300, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
    ring1Opacity.value = withDelay(300, withSequence(
      withTiming(0.6, { duration: 400 }),
      withDelay(600, withTiming(0, { duration: 600 }))
    ));
    ring2Scale.value = withDelay(500, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
    ring2Opacity.value = withDelay(500, withSequence(
      withTiming(0.4, { duration: 400 }),
      withDelay(600, withTiming(0, { duration: 600 }))
    ));
    ring3Scale.value = withDelay(700, withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }));
    ring3Opacity.value = withDelay(700, withSequence(
      withTiming(0.2, { duration: 400 }),
      withDelay(600, withTiming(0, { duration: 600 }))
    ));

    // Logo
    logoOpacity.value = withDelay(400, withTiming(1, { duration: 800 }));
    logoScale.value = withDelay(400, withTiming(1, { duration: 800, easing: Easing.out(Easing.back(1.5)) }));

    // Text
    titleOpacity.value = withDelay(900, withTiming(1, { duration: 600 }));
    subtitleOpacity.value = withDelay(1200, withTiming(1, { duration: 600 }));

    // Rotating dots
    dotRotate.value = withDelay(400, withRepeat(
      withTiming(360, { duration: 3000, easing: Easing.linear }),
      -1, false
    ));

    // Navigate after animation
    const timer = setTimeout(() => {
      onDone?.();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const r1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));
  const r2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const r3Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }],
    opacity: ring3Opacity.value,
  }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: titleOpacity.value }));
  const subStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));
  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${dotRotate.value}deg` }],
  }));

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background, '#000814']} style={styles.container}>
      <View style={styles.center}>
        {/* Expanding rings */}
        <Animated.View style={[styles.ring, { width: 350, height: 350, borderRadius: 175 }, r3Style]} />
        <Animated.View style={[styles.ring, { width: 270, height: 270, borderRadius: 135 }, r2Style]} />
        <Animated.View style={[styles.ring, { width: 190, height: 190, borderRadius: 95 }, r1Style]} />

        {/* Rotating orbit dots */}
        <Animated.View style={[styles.orbitContainer, dotStyle]}>
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <View
              key={i}
              style={[styles.orbitDot, {
                transform: [
                  { rotate: `${deg}deg` },
                  { translateX: 90 },
                ],
                opacity: 0.6 - i * 0.08,
              }]}
            />
          ))}
        </Animated.View>

        {/* Logo circle */}
        <Animated.View style={[styles.logoCircle, logoStyle]}>
          <Text style={styles.logoText}>N</Text>
        </Animated.View>

        {/* Title */}
        <Animated.Text style={[styles.title, titleStyle]}>NAKSHATRA</Animated.Text>
        <Animated.Text style={[styles.subtitle, subStyle]}>Your Intelligent Voice Assistant</Animated.Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  orbitContainer: {
    position: 'absolute',
    width: 180,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbitDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.backgroundCard,
    borderWidth: 2,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.accent,
    shadowColor: colors.accent,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  title: {
    marginTop: 140,
    fontSize: fonts.sizes.xxl,
    fontWeight: 'bold',
    color: colors.textPrimary,
    letterSpacing: 8,
    textShadowColor: colors.accent,
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    letterSpacing: 2,
  },
});
