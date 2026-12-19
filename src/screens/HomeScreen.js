import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions,
  ScrollView, Platform, StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle,
  withTiming, withRepeat, withSequence, Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import HolographicRing from '../components/HolographicRing';
import EdgeLighting from '../components/EdgeLighting';
import GeminiService from '../services/GeminiService';
import VoiceService from '../services/VoiceService';

const { width, height } = Dimensions.get('window');

// Simulated speech recognition (use expo-speech-recognition in production)
const simulateListen = () => {
  return new Promise((resolve) => {
    // Simulate listening for 3 seconds then returning a mock query
    setTimeout(() => {
      resolve(null); // null means user didn't say anything detected
    }, 3000);
  });
};

export default function HomeScreen({ navigation }) {
  const { user, settings, isListening, setIsListening, isSpeaking, setIsSpeaking, conversation, addMessage } = useApp();
  const [status, setStatus] = useState('idle'); // idle, listening, thinking, speaking
  const [currentText, setCurrentText] = useState('');
  const [responseText, setResponseText] = useState('');
  const [wakeWordDetected, setWakeWordDetected] = useState(false);
  const scrollRef = useRef(null);

  const micScale = useSharedValue(1);
  const statusOpacity = useSharedValue(1);

  useEffect(() => {
    // Configure services
    GeminiService.configure(settings.geminiApiKey, settings.personality, settings.userName || user?.name);
    VoiceService.configure({
      apiKey: settings.elevenLabsApiKey,
      voiceId: settings.elevenLabsVoiceId,
      voiceGender: settings.voice,
      speed: settings.voiceSpeed,
      pitch: settings.voicePitch,
    });

    // Greet on first load
    greetUser();
  }, []);

  useEffect(() => {
    if (isListening) {
      micScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 500 }),
          withTiming(1.0, { duration: 500 })
        ), -1, false
      );
    } else {
      micScale.value = withTiming(1, { duration: 300 });
    }
  }, [isListening]);

  const greetUser = async () => {
    const hour = new Date().getHours();
    const timeGreet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const name = settings.userName || user?.name || 'there';
    const greeting = `${timeGreet}, ${name}! I'm NAKSHATRA, ready to assist you. Tap the microphone or say "${settings.wakeWord}" to get started.`;
    
    setResponseText(greeting);
    setStatus('speaking');
    setIsSpeaking(true);
    
    await VoiceService.speak(greeting, {
      onEnd: () => {
        setIsSpeaking(false);
        setStatus('idle');
      }
    });
  };

  const startListening = useCallback(async () => {
    if (isListening || isSpeaking) {
      VoiceService.stop();
      setIsSpeaking(false);
      setIsListening(false);
      setStatus('idle');
      return;
    }

    setIsListening(true);
    setStatus('listening');
    setCurrentText('Listening...');
    setResponseText('');

    // In production: use expo-speech-recognition or @react-native-voice/voice
    // For now we simulate with a text input approach
    // The actual speech-to-text is handled via the TextInput in the chat
    
    // Simulate a listening timeout
    setTimeout(() => {
      if (status === 'listening') {
        setIsListening(false);
        setStatus('idle');
        setCurrentText('');
      }
    }, 5000);
  }, [isListening, isSpeaking]);

  const handleUserInput = async (text) => {
    if (!text.trim()) return;
    
    setIsListening(false);
    setStatus('thinking');
    setCurrentText('');
    
    // Add user message
    await addMessage({ role: 'user', content: text });
    
    // Get AI response
    try {
      const response = await GeminiService.sendMessage(text, conversation);
      setResponseText(response);
      await addMessage({ role: 'assistant', content: response });
      
      // Speak the response
      setStatus('speaking');
      setIsSpeaking(true);
      await VoiceService.speak(response, {
        onEnd: () => {
          setIsSpeaking(false);
          setStatus('idle');
        }
      });
    } catch (e) {
      setStatus('idle');
      setIsSpeaking(false);
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'listening': return `Listening for "${settings.wakeWord}"...`;
      case 'thinking': return 'Thinking...';
      case 'speaking': return 'Speaking...';
      default: return `Say "${settings.wakeWord}" or tap mic`;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'listening': return colors.success;
      case 'thinking': return colors.warning;
      case 'speaking': return colors.accent;
      default: return colors.textMuted;
    }
  };

  const micStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.backgroundDark} />
      <LinearGradient colors={[colors.backgroundDark, colors.background, '#000814']} style={StyleSheet.absoluteFill} />

      {/* Edge Lighting */}
      <EdgeLighting
        isActive={isListening || isSpeaking}
        isListening={isListening}
        isSpeaking={isSpeaking}
        show={settings.showEdgeLighting}
      />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>
            {new Date().getHours() < 12 ? 'Good Morning' : new Date().getHours() < 17 ? 'Good Afternoon' : 'Good Evening'}
          </Text>
          <Text style={styles.userName}>{settings.userName || user?.name || 'User'}</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Main Ring Area */}
      <View style={styles.ringArea}>
        <HolographicRing
          size={Math.min(width * 0.6, 240)}
          isListening={isListening}
          isSpeaking={isSpeaking}
        />

        {/* Status pill */}
        <View style={[styles.statusPill, { borderColor: getStatusColor() + '60' }]}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
          <Text style={[styles.statusText, { color: getStatusColor() }]}>{getStatusText()}</Text>
        </View>
      </View>

      {/* Response Text */}
      {responseText ? (
        <View style={styles.responseCard}>
          <LinearGradient colors={[colors.backgroundCard, colors.surface]} style={styles.responseGradient}>
            <Text style={styles.nakshatraLabel}>NAKSHATRA</Text>
            <ScrollView style={styles.responseScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.responseText}>{responseText}</Text>
            </ScrollView>
          </LinearGradient>
        </View>
      ) : null}

      {/* Recent conversation quick preview */}
      {conversation.length > 0 && !responseText && (
        <TouchableOpacity
          style={styles.historyCard}
          onPress={() => navigation.navigate('Chat')}
        >
          <Text style={styles.historyLabel}>Recent conversation →</Text>
          <Text style={styles.historyPreview} numberOfLines={1}>
            {conversation[conversation.length - 1]?.content}
          </Text>
        </TouchableOpacity>
      )}

      {/* Mic Button */}
      <View style={styles.micArea}>
        <Animated.View style={micStyle}>
          <TouchableOpacity
            style={[styles.micBtn, isListening && styles.micBtnActive]}
            onPress={startListening}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={isListening ? [colors.success + 'CC', colors.success] : isSpeaking ? [colors.accent + 'CC', colors.primaryDark] : [colors.primary, colors.primaryDark]}
              style={styles.micBtnGradient}
            >
              <Text style={styles.micIcon}>{isListening ? '🔴' : isSpeaking ? '🔊' : '🎙️'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.micHint}>
          {isListening ? 'Tap to stop' : isSpeaking ? 'Tap to interrupt' : 'Tap to speak'}
        </Text>
      </View>

      {/* Quick actions */}
      <View style={styles.quickActions}>
        {[
          { label: 'Chat', icon: '💬', screen: 'Chat' },
          { label: 'History', icon: '📜', screen: 'Chat' },
          { label: 'Settings', icon: '⚙️', screen: 'Settings' },
        ].map((action) => (
          <TouchableOpacity
            key={action.label}
            style={styles.quickBtn}
            onPress={() => navigation.navigate(action.screen)}
          >
            <Text style={styles.quickIcon}>{action.icon}</Text>
            <Text style={styles.quickLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl + (Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 44),
    paddingBottom: spacing.md,
  },
  greeting: { fontSize: fonts.sizes.sm, color: colors.textMuted, letterSpacing: 0.5 },
  userName: { fontSize: fonts.sizes.lg, fontWeight: 'bold', color: colors.textPrimary },
  settingsBtn: { padding: spacing.sm },
  settingsIcon: { fontSize: 24 },
  ringArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    backgroundColor: colors.backgroundCard,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: fonts.sizes.sm, letterSpacing: 0.5 },
  responseCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: 120,
  },
  responseGradient: { padding: spacing.md },
  nakshatraLabel: { fontSize: fonts.sizes.xs, color: colors.accent, letterSpacing: 2, marginBottom: spacing.xs, fontWeight: '600' },
  responseScroll: { maxHeight: 80 },
  responseText: { fontSize: fonts.sizes.md, color: colors.textPrimary, lineHeight: 22 },
  historyCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyLabel: { fontSize: fonts.sizes.xs, color: colors.accent, marginBottom: 4, letterSpacing: 1 },
  historyPreview: { fontSize: fonts.sizes.sm, color: colors.textSecondary },
  micArea: { alignItems: 'center', paddingBottom: spacing.lg, gap: spacing.sm },
  micBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  micBtnActive: {
    shadowColor: colors.success,
    shadowRadius: 20,
  },
  micBtnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  micIcon: { fontSize: 28 },
  micHint: { fontSize: fonts.sizes.xs, color: colors.textMuted, letterSpacing: 0.5 },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  quickBtn: {
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    minWidth: 72,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickIcon: { fontSize: 22 },
  quickLabel: { fontSize: fonts.sizes.xs, color: colors.textSecondary, letterSpacing: 0.5 },
});
