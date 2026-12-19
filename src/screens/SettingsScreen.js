import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Switch, Platform, StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, borderRadius } from '../utils/theme';
import { useApp } from '../context/AppContext';
import * as Speech from 'expo-speech';

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const SettingRow = ({ label, sublabel, right }) => (
  <View style={styles.settingRow}>
    <View style={{ flex: 1 }}>
      <Text style={styles.settingLabel}>{label}</Text>
      {sublabel && <Text style={styles.settingSubLabel}>{sublabel}</Text>}
    </View>
    <View>{right}</View>
  </View>
);

export default function SettingsScreen({ navigation }) {
  const { settings, saveSettings, user, logout } = useApp();
  const [localSettings, setLocalSettings] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    await saveSettings(localSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const testVoice = (gender) => {
    Speech.stop();
    Speech.speak(`Hi! I'm NAKSHATRA. This is my ${gender} voice.`, {
      pitch: gender === 'female' ? 1.2 : 0.85,
      rate: localSettings.voiceSpeed || 1.0,
    });
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: async () => {
          await logout();
          navigation.replace('Login');
        }},
      ]
    );
  };

  const handleResetSetup = () => {
    Alert.alert(
      'Reset Setup',
      'This will restart the initial setup. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: async () => {
          await saveSettings({ setupComplete: false });
          navigation.replace('Setup');
        }},
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[colors.backgroundDark, colors.background]} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity
          style={[styles.saveBtn, saved && styles.saveBtnDone]}
          onPress={handleSave}
        >
          <Text style={[styles.saveBtnText, saved && styles.saveBtnTextDone]}>
            {saved ? '✓ Saved' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        {/* Account */}
        <Section title="👤 Account">
          <SettingRow
            label={user?.name || 'User'}
            sublabel={user?.email || ''}
            right={
              <TouchableOpacity style={styles.smallBtn} onPress={handleLogout}>
                <Text style={styles.smallBtnText}>Sign Out</Text>
              </TouchableOpacity>
            }
          />
          <SettingRow
            label="Your Name"
            sublabel="How NAKSHATRA addresses you"
            right={
              <TextInput
                style={styles.miniInput}
                value={localSettings.userName || ''}
                onChangeText={v => update('userName', v)}
                placeholder="Your name"
                placeholderTextColor={colors.textMuted}
                maxLength={30}
              />
            }
          />
        </Section>

        {/* Wake Word */}
        <Section title="🎙️ Wake Word">
          <SettingRow
            label="Wake Word"
            sublabel='Say this to activate NAKSHATRA'
            right={
              <TextInput
                style={styles.miniInput}
                value={localSettings.wakeWord || ''}
                onChangeText={v => update('wakeWord', v.toLowerCase())}
                placeholder="nakshatra"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                maxLength={30}
              />
            }
          />
          <View style={styles.chipRow}>
            {['nakshatra', 'hey nakshatra', 'nova', 'naks'].map(w => (
              <TouchableOpacity
                key={w}
                style={[styles.chip, localSettings.wakeWord === w && styles.chipActive]}
                onPress={() => update('wakeWord', w)}
              >
                <Text style={[styles.chipText, localSettings.wakeWord === w && styles.chipTextActive]}>{w}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Section>

        {/* Voice */}
        <Section title="🔊 Voice">
          <SettingRow label="Voice Gender" sublabel="Choose male or female voice" right={null} />
          <View style={styles.voiceRow}>
            {['female', 'male'].map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.voiceOption, localSettings.voice === g && styles.voiceOptionActive]}
                onPress={() => { update('voice', g); testVoice(g); }}
              >
                <Text style={styles.voiceEmoji}>{g === 'female' ? '👩' : '👨'}</Text>
                <Text style={[styles.voiceLabel, localSettings.voice === g && styles.voiceLabelActive]}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <SettingRow
            label="Speech Speed"
            sublabel={`${localSettings.voiceSpeed?.toFixed(1) || '1.0'}x`}
            right={
              <View style={styles.speedBtns}>
                {[0.75, 1.0, 1.25, 1.5].map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.speedBtn, localSettings.voiceSpeed === s && styles.speedBtnActive]}
                    onPress={() => update('voiceSpeed', s)}
                  >
                    <Text style={[styles.speedBtnText, localSettings.voiceSpeed === s && styles.speedBtnTextActive]}>{s}x</Text>
                  </TouchableOpacity>
                ))}
              </View>
            }
          />
        </Section>

        {/* Personality */}
        <Section title="🤖 Personality">
          {[
            { id: 'assistant', label: 'Professional', emoji: '💼' },
            { id: 'friendly', label: 'Friendly', emoji: '😊' },
            { id: 'formal', label: 'Formal', emoji: '🎓' },
            { id: 'jarvis', label: 'JARVIS Mode', emoji: '🤖' },
          ].map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.personalityRow, localSettings.personality === p.id && styles.personalityRowActive]}
              onPress={() => update('personality', p.id)}
            >
              <Text style={styles.personalityEmoji}>{p.emoji}</Text>
              <Text style={[styles.personalityLabel, localSettings.personality === p.id && styles.personalityLabelActive]}>
                {p.label}
              </Text>
              {localSettings.personality === p.id && <Text style={styles.check}>✓</Text>}
            </TouchableOpacity>
          ))}
        </Section>

        {/* Visual */}
        <Section title="✨ Visual Effects">
          <SettingRow
            label="Ring Popup"
            sublabel="Show holographic ring on wake word"
            right={
              <Switch
                value={localSettings.showRingPopup !== false}
                onValueChange={v => update('showRingPopup', v)}
                trackColor={{ false: colors.surface, true: colors.primaryGlow }}
                thumbColor={localSettings.showRingPopup !== false ? colors.accent : colors.textMuted}
              />
            }
          />
          <SettingRow
            label="Edge Lighting"
            sublabel="Glow around screen border"
            right={
              <Switch
                value={!!localSettings.showEdgeLighting}
                onValueChange={v => update('showEdgeLighting', v)}
                trackColor={{ false: colors.surface, true: colors.primaryGlow }}
                thumbColor={localSettings.showEdgeLighting ? colors.accent : colors.textMuted}
              />
            }
          />
        </Section>

        {/* API Keys */}
        <Section title="🔑 API Keys">
          <Text style={styles.apiNote}>
            These keys unlock full AI capabilities. Add them to get the best experience.
          </Text>
          <View style={styles.apiRow}>
            <Text style={styles.apiLabel}>Gemini API Key</Text>
            <Text style={styles.apiSubLabel}>For AI responses (free at aistudio.google.com)</Text>
            <TextInput
              style={styles.apiInput}
              value={localSettings.geminiApiKey || ''}
              onChangeText={v => update('geminiApiKey', v)}
              placeholder="AIza..."
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>
          <View style={styles.apiRow}>
            <Text style={styles.apiLabel}>ElevenLabs API Key</Text>
            <Text style={styles.apiSubLabel}>For human-like voice (elevenlabs.io)</Text>
            <TextInput
              style={styles.apiInput}
              value={localSettings.elevenLabsApiKey || ''}
              onChangeText={v => update('elevenLabsApiKey', v)}
              placeholder="Your ElevenLabs key..."
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>
          <View style={styles.apiRow}>
            <Text style={styles.apiLabel}>ElevenLabs Voice ID</Text>
            <Text style={styles.apiSubLabel}>Voice ID from ElevenLabs (optional)</Text>
            <TextInput
              style={styles.apiInput}
              value={localSettings.elevenLabsVoiceId || ''}
              onChangeText={v => update('elevenLabsVoiceId', v)}
              placeholder="e.g. EXAVITQu4vr4xnSDxMaL"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
            />
          </View>
        </Section>

        {/* Danger Zone */}
        <Section title="⚠️ Account Actions">
          <TouchableOpacity style={styles.dangerBtn} onPress={handleResetSetup}>
            <Text style={styles.dangerBtnText}>🔄 Redo Initial Setup</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.dangerBtn, styles.dangerBtnRed]} onPress={handleLogout}>
            <Text style={[styles.dangerBtnText, styles.dangerBtnTextRed]}>🚪 Sign Out</Text>
          </TouchableOpacity>
        </Section>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  headerTitle: { flex: 1, fontSize: fonts.sizes.lg, fontWeight: 'bold', color: colors.textPrimary, marginLeft: spacing.sm },
  saveBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.accent },
  saveBtnDone: { backgroundColor: colors.success + '20', borderColor: colors.success },
  saveBtnText: { fontSize: fonts.sizes.sm, color: colors.accent, fontWeight: '600' },
  saveBtnTextDone: { color: colors.success },
  scroll: { padding: spacing.lg },
  section: { marginBottom: spacing.xl },
  sectionTitle: { fontSize: fonts.sizes.sm, color: colors.accent, letterSpacing: 1.5, fontWeight: '700', marginBottom: spacing.sm },
  sectionCard: { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border + '50' },
  settingLabel: { fontSize: fonts.sizes.md, color: colors.textPrimary, fontWeight: '500' },
  settingSubLabel: { fontSize: fonts.sizes.xs, color: colors.textMuted, marginTop: 2 },
  miniInput: { backgroundColor: colors.backgroundCard, borderRadius: borderRadius.sm, padding: spacing.sm, fontSize: fonts.sizes.sm, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border, minWidth: 120, textAlign: 'right' },
  smallBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.sm, borderWidth: 1, borderColor: colors.error },
  smallBtnText: { fontSize: fonts.sizes.sm, color: colors.error },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.md },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, borderWidth: 1, borderColor: colors.border },
  chipActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  chipText: { fontSize: fonts.sizes.sm, color: colors.textMuted },
  chipTextActive: { color: colors.accent },
  voiceRow: { flexDirection: 'row', gap: spacing.md, padding: spacing.md },
  voiceOption: { flex: 1, alignItems: 'center', padding: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, gap: spacing.xs },
  voiceOptionActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  voiceEmoji: { fontSize: 28 },
  voiceLabel: { fontSize: fonts.sizes.sm, color: colors.textSecondary },
  voiceLabelActive: { color: colors.accent, fontWeight: '600' },
  speedBtns: { flexDirection: 'row', gap: 4 },
  speedBtn: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: borderRadius.sm, borderWidth: 1, borderColor: colors.border },
  speedBtnActive: { borderColor: colors.accent, backgroundColor: colors.primaryGlow2 },
  speedBtnText: { fontSize: fonts.sizes.xs, color: colors.textMuted },
  speedBtnTextActive: { color: colors.accent },
  personalityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border + '50' },
  personalityRowActive: { backgroundColor: colors.primaryGlow2 },
  personalityEmoji: { fontSize: 22 },
  personalityLabel: { flex: 1, fontSize: fonts.sizes.md, color: colors.textPrimary },
  personalityLabelActive: { color: colors.accent, fontWeight: '600' },
  check: { fontSize: 18, color: colors.accent },
  apiNote: { padding: spacing.md, fontSize: fonts.sizes.sm, color: colors.textMuted, lineHeight: 20 },
  apiRow: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border + '50', gap: spacing.sm },
  apiLabel: { fontSize: fonts.sizes.sm, color: colors.textPrimary, fontWeight: '600' },
  apiSubLabel: { fontSize: fonts.sizes.xs, color: colors.textMuted },
  apiInput: { backgroundColor: colors.backgroundCard, borderRadius: borderRadius.sm, padding: spacing.sm, fontSize: fonts.sizes.sm, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  dangerBtn: { margin: spacing.md, padding: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  dangerBtnRed: { borderColor: colors.error + '60' },
  dangerBtnText: { fontSize: fonts.sizes.md, color: colors.textSecondary },
  dangerBtnTextRed: { color: colors.error },
});
