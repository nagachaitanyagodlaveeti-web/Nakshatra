import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const mockGoogleSignIn = () => new Promise(resolve =>
  setTimeout(() => resolve({ id: 'google_' + Date.now(), name: 'User', email: 'user@gmail.com', photo: null }), 1500)
);

export default function LoginScreen({ navigation }) {
  const { setUser } = useApp();
  const [loading, setLoading] = useState(false);

  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(60)).current;
  const ringRotate = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(logoOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(logoScale, { toValue: 1, duration: 800, easing: Easing.out(Easing.back(1.2)), useNativeDriver: true }),
    ]).start();

    Animated.sequence([
      Animated.delay(400),
      Animated.parallel([
        Animated.timing(cardOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(cardY, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();

    Animated.loop(
      Animated.timing(ringRotate, { toValue: 1, duration: 10000, easing: Easing.linear, useNativeDriver: true })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: 0.2, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const user = await mockGoogleSignIn();
      await setUser(user);
      const savedSettings = await AsyncStorage.getItem('nakshatra_settings');
      const parsed = savedSettings ? JSON.parse(savedSettings) : {};
      navigation.replace(parsed.setupComplete ? 'Main' : 'Setup');
    } catch (e) {
      console.log('Sign in error:', e);
    } finally {
      setLoading(false);
    }
  };

  const spin = ringRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background, '#000814']} style={styles.container}>
      {/* Logo */}
      <Animated.View style={[styles.logoArea, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <Animated.View style={[styles.logoGlow, { opacity: glowOpacity }]} />
        <Animated.View style={[styles.orbitRing, { transform: [{ rotate: spin }] }]}>
          {[0, 90, 180, 270].map((deg, i) => (
            <View key={i} style={[styles.orbitDot, { transform: [{ rotate: `${deg}deg` }, { translateX: 70 }] }]} />
          ))}
        </Animated.View>
        <View style={styles.logoCircle}>
          <Text style={styles.logoLetter}>N</Text>
        </View>
      </Animated.View>

      {/* Title */}
      <Animated.View style={{ opacity: logoOpacity, alignItems: 'center' }}>
        <Text style={styles.title}>NAKSHATRA</Text>
        <Text style={styles.tagline}>Your Personal Voice Intelligence</Text>
      </Animated.View>

      {/* Card */}
      <Animated.View style={[styles.card, { opacity: cardOpacity, transform: [{ translateY: cardY }] }]}>
        <View style={styles.cardTopBar} />
        <Text style={styles.welcomeText}>Welcome</Text>
        <Text style={styles.signInText}>Sign in to continue</Text>

        <TouchableOpacity style={[styles.googleBtn, loading && { opacity: 0.6 }]} onPress={handleGoogleSignIn} disabled={loading} activeOpacity={0.8}>
          <LinearGradient colors={[colors.surface, colors.surfaceLight]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.googleBtnGradient}>
            <View style={styles.googleIcon}><Text style={styles.googleIconText}>G</Text></View>
            <Text style={styles.googleBtnText}>{loading ? 'Signing in...' : 'Continue with Google'}</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Secure & Private</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={{ gap: 6 }}>
          {['🔒 Data stored locally on your device', '🎙️ AI-powered voice assistant', '✨ Fully personalized experience'].map((f, i) => (
            <Text key={i} style={styles.featureText}>{f}</Text>
          ))}
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  logoArea: { justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg, width: 160, height: 160 },
  logoGlow: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: colors.primaryGlow },
  orbitRing: { position: 'absolute', width: 150, height: 150, justifyContent: 'center', alignItems: 'center' },
  orbitDot: { position: 'absolute', width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.accent },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: colors.backgroundCard, borderWidth: 2, borderColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  logoLetter: { fontSize: 44, fontWeight: 'bold', color: colors.accent },
  title: { fontSize: fonts.sizes.xl, fontWeight: 'bold', color: colors.textPrimary, letterSpacing: 6, textAlign: 'center' },
  tagline: { fontSize: fonts.sizes.xs, color: colors.textSecondary, textAlign: 'center', letterSpacing: 1.5, marginTop: spacing.xs, marginBottom: spacing.xl },
  card: { width: '100%', backgroundColor: colors.backgroundCard, borderRadius: borderRadius.lg, padding: spacing.xl, borderWidth: 1, borderColor: colors.border },
  cardTopBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: colors.accent, borderTopLeftRadius: borderRadius.lg, borderTopRightRadius: borderRadius.lg },
  welcomeText: { fontSize: fonts.sizes.lg, fontWeight: 'bold', color: colors.textPrimary, marginBottom: spacing.xs },
  signInText: { fontSize: fonts.sizes.sm, color: colors.textMuted, marginBottom: spacing.xl },
  googleBtn: { borderRadius: borderRadius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  googleBtnGradient: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, paddingHorizontal: spacing.lg },
  googleIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  googleIconText: { fontSize: 18, fontWeight: 'bold', color: '#4285F4' },
  googleBtnText: { fontSize: fonts.sizes.md, color: colors.textPrimary, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.lg },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { marginHorizontal: spacing.md, fontSize: fonts.sizes.xs, color: colors.textMuted },
  featureText: { fontSize: fonts.sizes.sm, color: colors.textSecondary },
});
