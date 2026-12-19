import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Dimensions, KeyboardAvoidingView, Platform,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withDelay, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import HolographicRing from '../components/HolographicRing';
import * as Speech from 'expo-speech';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    id: 'welcome',
    title: 'Hello! I\'m NAKSHATRA',
    subtitle: 'Let me get to know you better before we begin',
    icon: '✨',
  },
  {
    id: 'name',
    title: 'What\'s your name?',
    subtitle: 'I\'ll use this to personalize our conversations',
    icon: '👤',
  },
  {
    id: 'wakeword',
    title: 'Set Your Wake Word',
    subtitle: 'This is what you say to activate me',
    icon: '🎙️',
  },
  {
    id: 'voice',
    title: 'Choose My Voice',
    subtitle: 'Pick the voice you\'d like me to use',
    icon: '🔊',
  },
  {
    id: 'personality',
    title: 'My Personality',
    subtitle: 'How would you like me to interact?',
    icon: '🤖',
  },
  {
    id: 'done',
    title: 'All Set! 🚀',
    subtitle: 'NAKSHATRA is ready to assist you',
    icon: '🌟',
  },
];

export default function SetupScreen({ navigation }) {
  const { user, settings, saveSettings } = useApp();
  const [step, setStep] = useState(0);
  const [userName, setUserName] = useState(user?.name || '');
  const [wakeWord, setWakeWord] = useState('nakshatra');
  const [voice, setVoice] = useState('female');
  const [personality, setPersonality] = useState('assistant');

  const contentOpacity = useSharedValue(1);
  const contentY = useSharedValue(0);
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming((step / (STEPS.length - 1)) * 100, { duration: 400 });
  }, [step]);

  const speakStep = (stepIdx) => {
    const messages = [
      `Hello! I'm NAKSHATRA, your personal AI assistant. Let's set me up for you!`,
      `What's your name? I'll use it to make our conversations personal.`,
      `Now, set your wake word. Say this phrase to activate me anytime.`,
      `Let's choose my voice. Pick the one you like best.`,
      `How would you like me to interact with you? Choose my personality.`,
      `All done! I'm ready to assist you. Let's get started!`,
    ];
    Speech.speak(messages[stepIdx], {
      pitch: voice === 'female' ? 1.2 : 0.85,
      rate: 0.95,
    });
  };

  const animateToStep = (nextStep) => {
    contentOpacity.value = withTiming(0, { duration: 200 }, () => {
      contentY.value = -20;
    });
    setTimeout(() => {
      setStep(nextStep);
      contentY.value = 20;
      contentOpacity.value = withTiming(1, { duration: 300 });
      contentY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.cubic) });
      speakStep(nextStep);
    }, 220);
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      animateToStep(step + 1);
    } else {
      finishSetup();
    }
  };

  const finishSetup = async () => {
    await saveSettings({
      wakeWord: wakeWord.toLowerCase().trim() || 'nakshatra',
      voice,
      personality,
      setupComplete: true,
      userName: userName.trim() || 'User',
    });
    Speech.stop();
    navigation.replace('Main');
  };

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  const currentStep = STEPS[step];

  const renderStepContent = () => {
    switch (currentStep.id) {
      case 'welcome':
        return (
          <View style={styles.welcomeContent}>
            <HolographicRing size={180} />
            <Text style={styles.welcomeMsg}>
              I'll ask you a few quick questions to personalize your experience.
              This only happens once!
            </Text>
          </View>
        );

      case 'name':
        return (
          <View style={styles.inputSection}>
            <TextInput
              style={styles.input}
              placeholder="Enter your name..."
              placeholderTextColor={colors.textMuted}
              value={userName}
              onChangeText={setUserName}
              autoFocus
              maxLength={30}
            />
            {userName.length > 0 && (
              <Text style={styles.preview}>
                Nice to meet you, {userName}! 👋
              </Text>
            )}
          </View>
        );

      case 'wakeword':
        return (
          <View style={styles.inputSection}>
            <Text style={styles.hint}>Default: "nakshatra"</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. hey nakshatra, nova..."
              placeholderTextColor={colors.textMuted}
              value={wakeWord}
              onChangeText={setWakeWord}
              autoCapitalize="none"
              maxLength={30}
            />
            <Text style={styles.hint2}>
              💡 Say this word to wake me up from anywhere
            </Text>
            <View style={styles.suggestRow}>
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
            {[
              { id: 'female', label: 'Female', desc: 'Warm, clear & natural', emoji: '👩' },
              { id: 'male', label: 'Male', desc: 'Deep, calm & professional', emoji: '👨' },
            ].map(v => (
              <TouchableOpacity
                key={v.id}
                style={[styles.voiceCard, voice === v.id && styles.voiceCardActive]}
                onPress={() => {
                  setVoice(v.id);
                  Speech.speak(`Hi! This is my ${v.label.toLowerCase()} voice. How does this sound?`, {
                    pitch: v.id === 'female' ? 1.2 : 0.85,
                    rate: 0.95,
                  });
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.voiceEmoji}>{v.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.voiceLabel, voice === v.id && styles.voiceLabelActive]}>{v.label}</Text>
                  <Text style={styles.voiceDesc}>{v.desc}</Text>
                </View>
                {voice === v.id && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
            <Text style={styles.hint2}>Tap to preview the voice</Text>
          </View>
        );

      case 'personality':
        return (
          <View style={styles.personalitySection}>
            {[
              { id: 'assistant', label: 'Professional', desc: 'Helpful, efficient & clear', emoji: '💼' },
              { id: 'friendly', label: 'Friendly', desc: 'Warm, casual & conversational', emoji: '😊' },
              { id: 'formal', label: 'Formal', desc: 'Precise, structured & detailed', emoji: '🎓' },
              { id: 'jarvis', label: 'JARVIS Mode', desc: 'Sophisticated, witty & sharp', emoji: '🤖' },
            ].map(p => (
              <TouchableOpacity
                key={p.id}
                style={[styles.personalityCard, personality === p.id && styles.personalityCardActive]}
                onPress={() => setPersonality(p.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.personalityEmoji}>{p.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.personalityLabel, personality === p.id && styles.personalityLabelActive]}>{p.label}</Text>
                  <Text style={styles.personalityDesc}>{p.desc}</Text>
                </View>
                {personality === p.id && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'done':
        return (
          <View style={styles.doneSection}>
            <HolographicRing size={160} />
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>Your Setup</Text>
              <SummaryRow label="Name" value={userName || 'User'} />
              <SummaryRow label="Wake Word" value={`"${wakeWord}"`} />
              <SummaryRow label="Voice" value={voice === 'female' ? 'Female 👩' : 'Male 👨'} />
              <SummaryRow label="Personality" value={personality.charAt(0).toUpperCase() + personality.slice(1)} />
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <LinearGradient colors={[colors.backgroundDark, colors.background]} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        {/* Progress bar */}
        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, progressStyle]} />
        </View>

        {/* Step indicators */}
        <View style={styles.stepIndicators}>
          {STEPS.map((_, i) => (
            <View key={i} style={[styles.stepDot, i <= step && styles.stepDotActive]} />
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <Animated.View style={[styles.header, contentStyle]}>
            <Text style={styles.stepIcon}>{currentStep.icon}</Text>
            <Text style={styles.stepTitle}>{currentStep.title}</Text>
            <Text style={styles.stepSubtitle}>{currentStep.subtitle}</Text>
          </Animated.View>

          {/* Content */}
          <Animated.View style={[styles.content, contentStyle]}>
            {renderStepContent()}
          </Animated.View>
        </ScrollView>

        {/* Navigation */}
        <View style={styles.navRow}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => animateToStep(step - 1)}>
              <Text style={styles.backBtnText}>← Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, { flex: step > 0 ? 0 : 1 }]}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.nextBtnGradient}
            >
              <Text style={styles.nextBtnText}>
                {step === STEPS.length - 1 ? "Let's Go! 🚀" : 'Continue →'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const SummaryRow = ({ label, value }) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  progressBar: { height: 3, backgroundColor: colors.surface, marginTop: 44 },
  progressFill: { height: '100%', backgroundColor: colors.accent },
  stepIndicators: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: spacing.md },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.surface },
  stepDotActive: { backgroundColor: colors.accent, shadowColor: colors.accent, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingBottom: 100 },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  stepIcon: { fontSize: 48, marginBottom: spacing.md },
  stepTitle: { fontSize: fonts.sizes.xl, fontWeight: 'bold', color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.sm },
  stepSubtitle: { fontSize: fonts.sizes.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  content: { width: '100%' },
  welcomeContent: { alignItems: 'center', gap: spacing.xl },
  welcomeMsg: { fontSize: fonts.sizes.md, color: colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  inputSection: { gap: spacing.md },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fonts.sizes.md,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  hint2: { fontSize: fonts.sizes.xs, color: colors.textMuted, textAlign: 'center' },
  preview: { fontSize: fonts.sizes.md, color: colors.accent, textAlign: 'center', fontStyle: 'italic' },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  chipText: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  chipTextActive: { color: colors.accent },
  voiceSection: { gap: spacing.md },
  voiceCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  voiceCardActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  voiceEmoji: { fontSize: 32 },
  voiceLabel: { fontSize: fonts.sizes.md, fontWeight: '600', color: colors.textPrimary },
  voiceLabelActive: { color: colors.accent },
  voiceDesc: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  personalitySection: { gap: spacing.sm },
  personalityCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: borderRadius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  personalityCardActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  personalityEmoji: { fontSize: 28 },
  personalityLabel: { fontSize: fonts.sizes.md, fontWeight: '600', color: colors.textPrimary },
  personalityLabelActive: { color: colors.accent },
  personalityDesc: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  checkmark: { fontSize: 20, color: colors.accent },
  doneSection: { alignItems: 'center', gap: spacing.xl },
  summaryCard: { width: '100%', backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  summaryTitle: { fontSize: fonts.sizes.md, fontWeight: 'bold', color: colors.accent, marginBottom: spacing.md, letterSpacing: 1 },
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
