import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Animated, Easing, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import HolographicRing from '../components/HolographicRing';
import * as Speech from 'expo-speech';

const STEPS = [
  { id: 'welcome', title: "Hello! I'm NAKSHATRA", subtitle: "Let me get to know you before we begin", icon: '✨' },
  { id: 'name', title: "What's your name?", subtitle: "I'll use this to personalize our conversations", icon: '👤' },
  { id: 'wakeword', title: 'Set Your Wake Word', subtitle: 'This is what you say to activate me', icon: '🎙️' },
  { id: 'voice', title: 'Choose My Voice', subtitle: "Pick the voice you'd like me to use", icon: '🔊' },
  { id: 'personality', title: 'My Personality', subtitle: 'How would you like me to interact?', icon: '🤖' },
  { id: 'done', title: 'All Set! 🚀', subtitle: 'NAKSHATRA is ready to assist you', icon: '🌟' },
];

export default function SetupScreen({ navigation }) {
  const { user, settings, saveSettings } = useApp();
  const [step, setStep] = useState(0);
  const [userName, setUserName] = useState(user?.name || '');
  const [wakeWord, setWakeWord] = useState('nakshatra');
  const [voice, setVoice] = useState('female');
  const [personality, setPersonality] = useState('assistant');

  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentY = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (step / (STEPS.length - 1)) * 100,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [step]);

  const speakStep = (stepIdx) => {
    const msgs = [
      "Hello! I'm NAKSHATRA. Let's set me up for you!",
      "What's your name? I'll use it to make our conversations personal.",
      "Now, set your wake word. Say this phrase to activate me anytime.",
      "Let's choose my voice. Tap to preview each one.",
      "How would you like me to interact with you?",
      "All done! I'm ready to assist you. Let's get started!",
    ];
    Speech.speak(msgs[stepIdx], { pitch: voice === 'female' ? 1.2 : 0.85, rate: 0.95 });
  };

  const animateToStep = (nextStep) => {
    Animated.timing(contentOpacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      contentY.setValue(20);
      Animated.parallel([
        Animated.timing(contentOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(contentY, { toValue: 0, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
      speakStep(nextStep);
    });
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) animateToStep(step + 1);
    else finishSetup();
  };

  const finishSetup = async () => {
    await saveSettings({ wakeWord: wakeWord.toLowerCase().trim() || 'nakshatra', voice, personality, setupComplete: true, userName: userName.trim() || 'User' });
    Speech.stop();
    navigation.replace('Main');
  };

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const currentStep = STEPS[step];

  const renderContent = () => {
    switch (currentStep.id) {
      case 'welcome':
        return (
          <View style={styles.centerContent}>
            <HolographicRing size={180} />
            <Text style={styles.welcomeMsg}>I'll ask a few quick questions to personalize your experience. This only happens once!</Text>
          </View>
        );
      case 'name':
        return (
          <View style={styles.inputSection}>
            <TextInput style={styles.input} placeholder="Enter your name..." placeholderTextColor={colors.textMuted} value={userName} onChangeText={setUserName} autoFocus maxLength={30} />
            {userName.length > 0 && <Text style={styles.preview}>Nice to meet you, {userName}! 👋</Text>}
          </View>
        );
      case 'wakeword':
        return (
          <View style={styles.inputSection}>
            <Text style={styles.hint}>Default: "nakshatra"</Text>
            <TextInput style={styles.input} placeholder="e.g. hey nakshatra, nova..." placeholderTextColor={colors.textMuted} value={wakeWord} onChangeText={setWakeWord} autoCapitalize="none" maxLength={30} />
            <Text style={styles.hint2}>💡 Say this word to wake me up from anywhere</Text>
            <View style={styles.chipRow}>
              {['nakshatra', 'hey nakshatra', 'nova', 'naks'].map(w => (
                <TouchableOpacity key={w} style={[styles.chip, wakeWord === w && styles.chipActive]} onPress={() => setWakeWord(w)}>
                  <Text style={[styles.chipText, wakeWord === w && styles.chipTextActive]}>{w}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 'voice':
        return (
          <View style={styles.voiceSection}>
            {[{ id: 'female', label: 'Female', desc: 'Warm, clear & natural', emoji: '👩' }, { id: 'male', label: 'Male', desc: 'Deep, calm & professional', emoji: '👨' }].map(v => (
              <TouchableOpacity key={v.id} style={[styles.voiceCard, voice === v.id && styles.voiceCardActive]} onPress={() => { setVoice(v.id); Speech.speak(`Hi! This is my ${v.label.toLowerCase()} voice.`, { pitch: v.id === 'female' ? 1.2 : 0.85 }); }} activeOpacity={0.8}>
                <Text style={styles.voiceEmoji}>{v.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.voiceLabel, voice === v.id && styles.activeTxt]}>{v.label}</Text>
                  <Text style={styles.voiceDesc}>{v.desc}</Text>
                </View>
                {voice === v.id && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
            <Text style={styles.hint2}>Tap to preview</Text>
          </View>
        );
      case 'personality':
        return (
          <View style={styles.voiceSection}>
            {[{ id: 'assistant', label: 'Professional', emoji: '💼' }, { id: 'friendly', label: 'Friendly', emoji: '😊' }, { id: 'formal', label: 'Formal', emoji: '🎓' }, { id: 'jarvis', label: 'JARVIS Mode', emoji: '🤖' }].map(p => (
              <TouchableOpacity key={p.id} style={[styles.voiceCard, personality === p.id && styles.voiceCardActive]} onPress={() => setPersonality(p.id)} activeOpacity={0.8}>
                <Text style={styles.voiceEmoji}>{p.emoji}</Text>
                <Text style={[styles.voiceLabel, { flex: 1 }, personality === p.id && styles.activeTxt]}>{p.label}</Text>
                {personality === p.id && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        );
      case 'done':
        return (
          <View style={styles.centerContent}>
            <HolographicRing size={150} />
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>YOUR SETUP</Text>
              {[['Name', userName || 'User'], ['Wake Word', `"${wakeWord}"`], ['Voice', voice === 'female' ? 'Female 👩' : 'Male 👨'], ['Personality', personality.charAt(0).toUpperCase() + personality.slice(1)]].map(([l, v]) => (
                <View key={l} style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{l}</Text>
                  <Text style={styles.summaryValue}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
        );
      default: return null;
    }
  };

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background]} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <View style={styles.dots}>
          {STEPS.map((_, i) => <View key={i} style={[styles.dot, i <= step && styles.dotActive]} />)}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.header, { opacity: contentOpacity, transform: [{ translateY: contentY }] }]}>
            <Text style={styles.stepIcon}>{currentStep.icon}</Text>
            <Text style={styles.stepTitle}>{currentStep.title}</Text>
            <Text style={styles.stepSubtitle}>{currentStep.subtitle}</Text>
          </Animated.View>
          <Animated.View style={{ opacity: contentOpacity, transform: [{ translateY: contentY }] }}>
            {renderContent()}
          </Animated.View>
        </ScrollView>

        <View style={styles.navRow}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => animateToStep(step - 1)}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.nextBtn, { flex: step > 0 ? 0 : 1 }]} onPress={handleNext} activeOpacity={0.8}>
            <LinearGradient colors={[colors.primary, colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.nextBtnGradient}>
              <Text style={styles.nextBtnText}>{step === STEPS.length - 1 ? "Let's Go! 🚀" : 'Continue →'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressBar: { height: 3, backgroundColor: colors.surface, marginTop: 44 },
  progressFill: { height: '100%', backgroundColor: colors.accent },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.surface },
  dotActive: { backgroundColor: colors.accent },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingBottom: 100 },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  stepIcon: { fontSize: 48, marginBottom: spacing.md },
  stepTitle: { fontSize: fonts.sizes.xl, fontWeight: 'bold', color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.sm },
  stepSubtitle: { fontSize: fonts.sizes.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  centerContent: { alignItems: 'center', gap: spacing.xl },
  welcomeMsg: { fontSize: fonts.sizes.md, color: colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  inputSection: { gap: spacing.md },
  input: { backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.md, fontSize: fonts.sizes.md, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  hint: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  hint2: { fontSize: fonts.sizes.xs, color: colors.textMuted, textAlign: 'center' },
  preview: { fontSize: fonts.sizes.md, color: colors.accent, textAlign: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  chipText: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  chipTextActive: { color: colors.accent },
  voiceSection: { gap: spacing.md },
  voiceCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  voiceCardActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  voiceEmoji: { fontSize: 30 },
  voiceLabel: { fontSize: fonts.sizes.md, fontWeight: '600', color: colors.textPrimary },
  voiceDesc: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  activeTxt: { color: colors.accent },
  check: { fontSize: 20, color: colors.accent },
  summaryCard: { width: '100%', backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  summaryTitle: { fontSize: fonts.sizes.sm, fontWeight: 'bold', color: colors.accent, marginBottom: spacing.md, letterSpacing: 2 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  summaryLabel: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  summaryValue: { fontSize: fonts.sizes.sm, color: colors.textPrimary, fontWeight: '600' },
  navRow: { flexDirection: 'row', gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.xl },
  backBtn: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border },
  backBtnText: { color: colors.textSecondary, fontSize: fonts.sizes.md },
  nextBtn: { borderRadius: borderRadius.md, overflow: 'hidden' },
  nextBtnGradient: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, alignItems: 'center' },
  nextBtnText: { fontSize: fonts.sizes.md, fontWeight: 'bold', color: colors.textPrimary, letterSpacing: 1 },
});
