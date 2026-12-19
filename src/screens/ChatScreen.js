import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import GeminiService from '../services/GeminiService';
import VoiceService from '../services/VoiceService';
import HolographicRing from '../components/HolographicRing';

const TypingDots = () => {
  const dot1 = useSharedValue(0.3);
  const dot2 = useSharedValue(0.3);
  const dot3 = useSharedValue(0.3);

  useEffect(() => {
    dot1.value = withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1);
    setTimeout(() => dot2.value = withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1), 150);
    setTimeout(() => dot3.value = withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })), -1), 300);
  }, []);

  const d1Style = useAnimatedStyle(() => ({ opacity: dot1.value }));
  const d2Style = useAnimatedStyle(() => ({ opacity: dot2.value }));
  const d3Style = useAnimatedStyle(() => ({ opacity: dot3.value }));

  return (
    <View style={typingStyles.container}>
      <Animated.View style={[typingStyles.dot, d1Style]} />
      <Animated.View style={[typingStyles.dot, d2Style]} />
      <Animated.View style={[typingStyles.dot, d3Style]} />
    </View>
  );
};

const typingStyles = StyleSheet.create({
  container: { flexDirection: 'row', gap: 4, padding: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
});

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(10);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 300 });
    translateY.value = withTiming(0, { duration: 300 });
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Animated.View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowBot, style]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>N</Text>
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
        {!isUser && <Text style={styles.botName}>NAKSHATRA</Text>}
        <Text style={[styles.msgText, isUser ? styles.msgTextUser : styles.msgTextBot]}>
          {message.content}
        </Text>
        {time ? <Text style={styles.msgTime}>{time}</Text> : null}
      </View>
    </Animated.View>
  );
};

export default function ChatScreen({ navigation }) {
  const { settings, user, conversation, addMessage, clearConversation, isSpeaking, setIsSpeaking } = useApp();
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const flatListRef = useRef(null);

  useEffect(() => {
    GeminiService.configure(settings.geminiApiKey, settings.personality, settings.userName || user?.name);
    VoiceService.configure({
      apiKey: settings.elevenLabsApiKey,
      voiceId: settings.elevenLabsVoiceId,
      voiceGender: settings.voice,
      speed: settings.voiceSpeed,
    });
  }, [settings]);

  useEffect(() => {
    if (conversation.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [conversation]);

  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text || isThinking) return;

    setInputText('');
    await addMessage({ role: 'user', content: text });
    setIsThinking(true);

    try {
      const response = await GeminiService.sendMessage(text, conversation);
      await addMessage({ role: 'assistant', content: response });
      
      // Speak the response
      setIsSpeaking(true);
      await VoiceService.speak(response, {
        onEnd: () => setIsSpeaking(false),
      });
    } catch (e) {
      await addMessage({ role: 'assistant', content: 'Sorry, I had trouble processing that. Please try again.' });
    } finally {
      setIsThinking(false);
    }
  };

  const data = [
    ...conversation,
    ...(isThinking ? [{ id: 'typing', role: 'typing' }] : []),
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[colors.backgroundDark, colors.background]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>N</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>NAKSHATRA</Text>
            <Text style={styles.headerStatus}>
              {isSpeaking ? '🔊 Speaking' : isThinking ? '💭 Thinking...' : '● Online'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={clearConversation} style={styles.clearBtn}>
          <Text style={styles.clearIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>

      {/* Chat list */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {conversation.length === 0 && !isThinking ? (
          <View style={styles.emptyState}>
            <HolographicRing size={120} />
            <Text style={styles.emptyTitle}>Start a conversation</Text>
            <Text style={styles.emptySubtitle}>Type or use the mic on Home screen</Text>
            <View style={styles.suggestionsRow}>
              {[
                'What can you do?',
                'Tell me a joke',
                'What time is it?',
                'How are you?',
              ].map(s => (
                <TouchableOpacity key={s} style={styles.suggestion} onPress={() => setInputText(s)}>
                  <Text style={styles.suggestionText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={data}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            renderItem={({ item }) =>
              item.role === 'typing' ? (
                <View style={[styles.msgRow, styles.msgRowBot]}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>N</Text></View>
                  <View style={[styles.bubble, styles.bubbleBot]}>
                    <TypingDots />
                  </View>
                </View>
              ) : (
                <MessageBubble message={item} />
              )
            }
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Input */}
        <View style={styles.inputArea}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder={`Ask NAKSHATRA anything...`}
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={sendMessage}
              multiline
              maxLength={500}
              returnKeyType="send"
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!inputText.trim() || isThinking) && styles.sendBtnDisabled]}
              onPress={sendMessage}
              disabled={!inputText.trim() || isThinking}
            >
              <LinearGradient
                colors={inputText.trim() && !isThinking ? [colors.primary, colors.primaryDark] : [colors.surface, colors.surface]}
                style={styles.sendBtnGradient}
              >
                <Text style={styles.sendIcon}>→</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + spacing.md : 54,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.backgroundDark,
  },
  backBtn: { padding: spacing.sm },
  backIcon: { fontSize: 22, color: colors.accent },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginLeft: spacing.sm },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryGlow, borderWidth: 1.5, borderColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  headerAvatarText: { fontSize: 18, fontWeight: 'bold', color: colors.accent },
  headerTitle: { fontSize: fonts.sizes.md, fontWeight: 'bold', color: colors.textPrimary },
  headerStatus: { fontSize: fonts.sizes.xs, color: colors.textMuted },
  clearBtn: { padding: spacing.sm },
  clearIcon: { fontSize: 20 },
  list: { padding: spacing.md, gap: spacing.sm },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl, gap: spacing.lg },
  emptyTitle: { fontSize: fonts.sizes.lg, fontWeight: 'bold', color: colors.textPrimary },
  emptySubtitle: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  suggestion: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  suggestionText: { fontSize: fonts.sizes.sm, color: colors.textSecondary },
  msgRow: { flexDirection: 'row', marginVertical: spacing.xs, maxWidth: '85%' },
  msgRowUser: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  msgRowBot: { alignSelf: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primaryGlow, borderWidth: 1, borderColor: colors.accent, justifyContent: 'center', alignItems: 'center', marginHorizontal: spacing.sm, alignSelf: 'flex-end' },
  avatarText: { fontSize: 14, fontWeight: 'bold', color: colors.accent },
  bubble: { borderRadius: borderRadius.lg, padding: spacing.md, maxWidth: '100%' },
  bubbleUser: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleBot: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  botName: { fontSize: fonts.sizes.xs, color: colors.accent, marginBottom: 4, letterSpacing: 1, fontWeight: '600' },
  msgText: { fontSize: fonts.sizes.md, lineHeight: 22 },
  msgTextUser: { color: colors.textPrimary },
  msgTextBot: { color: colors.textPrimary },
  msgTime: { fontSize: fonts.sizes.xs, color: colors.textMuted, marginTop: 4, alignSelf: 'flex-end' },
  inputArea: { borderTopWidth: 1, borderTopColor: colors.border, padding: spacing.md, backgroundColor: colors.backgroundDark },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: { flex: 1, backgroundColor: colors.surface, borderRadius: borderRadius.lg, padding: spacing.md, fontSize: fonts.sizes.md, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border, maxHeight: 100 },
  sendBtn: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden' },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  sendIcon: { fontSize: 20, color: colors.textPrimary, fontWeight: 'bold' },
});
