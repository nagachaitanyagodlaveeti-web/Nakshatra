import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// Mock Google Sign-In (replace with real expo-auth-session in production)
const mockGoogleSignIn = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id: 'google_' + Date.now(),
        name: 'User',
        email: 'user@gmail.com',
        photo: null,
        googleId: 'g_' + Date.now(),
      });
    }, 1500);
  });
};

export default function LoginScreen({ navigation }) {
  const { setUser, settings } = useApp();
  const [loading, setLoading] = React.useState(false);

  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.5);
  const cardOpacity = useSharedValue(0);
  const cardY = useSharedValue(60);
  const ringRotate = useSharedValue(0);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 800 });
    logoScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.back(1.2)) });
    cardOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    cardY.value = withDelay(400, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    ringRotate.value = withRepeat(withTiming(360, { duration: 10000, easing: Easing.linear }), -1, false);
    glowOpacity.value = withRepeat(
      withSequence(withTiming(0.6, { duration: 2000 }), withTiming(0.2, { duration: 2000 })),
      -1, false
    );
  }, []);

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const user = await mockGoogleSignIn();
      await setUser(user);
      
      // Check if setup is complete
      const savedSettings = await AsyncStorage.getItem('nakshatra_settings');
      const parsed = savedSettings ? JSON.parse(savedSettings) : {};
      
      if (!parsed.setupComplete) {
        navigation.replace('Setup');
      } else {
        navigation.replace('Main');
      }
    } catch (e) {
      console.log('Sign in error:', e);
    } finally {
      setLoading(false);
    }
  };

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardY.value }],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringRotate.value}deg` }],
  }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background, '#000814']} style={styles.container}>
      {/* Background particles */}
      {[...Array(8)].map((_, i) => (
        <View key={i} style={[styles.particle, {
          top: Math.random() * height,
          left: Math.random() * width,
          width: Math.random() * 4 + 1,
          height: Math.random() * 4 + 1,
          opacity: Math.random() * 0.5 + 0.1,
        }]} />
      ))}

      {/* Logo area */}
      <Animated.View style={[styles.logoArea, logoStyle]}>
        {/* Glow */}
        <Animated.View style={[styles.logoGlow, glowStyle]} />

        {/* Rotating ring */}
        <Animated.View style={[styles.orbitRing, ringStyle]}>
          {[0, 90, 180, 270].map((deg, i) => (
            <View key={i} style={[styles.orbitDot, {
              transform: [{ rotate: `${deg}deg` }, { translateX: 70 }],
            }]} />
          ))}
        </Animated.View>

        {/* Logo */}
        <View style={styles.logoCircle}>
          <Text style={styles.logoLetter}>N</Text>
        </View>
      </Animated.View>

      {/* Title */}
      <Animated.View style={logoStyle}>
        <Text style={styles.title}>NAKSHATRA</Text>
        <Text style={styles.tagline}>Your Personal Voice Intelligence</Text>
      </Animated.View>

      {/* Login Card */}
      <Animated.View style={[styles.card, cardStyle]}>
        <View style={styles.cardBorder} />
        
        <Text style={styles.welcomeText}>Welcome</Text>
        <Text style={styles.signInText}>Sign in to continue</Text>

        {/* Google Sign In Button */}
        <TouchableOpacity
          style={[styles.googleBtn, loading && styles.googleBtnDisabled]}
          onPress={handleGoogleSignIn}
          disabled={loading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading ? ['#1a1a2e', '#1a1a2e'] : [colors.surface, colors.surfaceLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.googleBtnGradient}
          >
            {/* Google G icon */}
            <View style={styles.googleIcon}>
              <Text style={styles.googleIconText}>G</Text>
            </View>
            <Text style={styles.googleBtnText}>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Secure & Private</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Features */}
        <View style={styles.features}>
          {['🔒 Data stored locally', '🎙️ AI-powered voice', '✨ Personalized experience'].map((f, i) => (
            <Text key={i} style={styles.featureText}>{f}</Text>
          ))}
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  particle: {
    position: 'absolute',
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  logoArea: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    width: 160,
    height: 160,
  },
  logoGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.primaryGlow,
  },
  orbitRing: {
    position: 'absolute',
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbitDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  logoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.backgroundCard,
    borderWidth: 2,
    borderColor: colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  logoLetter: {
    fontSize: 44,
    fontWeight: 'bold',
    color: colors.accent,
  },
  title: {
    fontSize: fonts.sizes.xl,
    fontWeight: 'bold',
    color: colors.textPrimary,
    letterSpacing: 6,
    textAlign: 'center',
    textShadowColor: colors.accent,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
  tagline: {
    fontSize: fonts.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    letterSpacing: 1.5,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  card: {
    width: '100%',
    backgroundColor: colors.backgroundCard,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
    overflow: 'hidden',
  },
  cardBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  welcomeText: {
    fontSize: fonts.sizes.lg,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  signInText: {
    fontSize: fonts.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xl,
  },
  googleBtn: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  googleBtnDisabled: {
    opacity: 0.6,
  },
  googleBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  googleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  googleIconText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4285F4',
  },
  googleBtnText: {
    fontSize: fonts.sizes.md,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    fontSize: fonts.sizes.xs,
    color: colors.textMuted,
  },
  features: {
    gap: spacing.sm,
  },
  featureText: {
    fontSize: fonts.sizes.sm,
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
});
