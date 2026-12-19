import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState({
    wakeWord: 'nakshatra',
    voice: 'female',
    voiceSpeed: 1.0,
    voicePitch: 1.0,
    showRingPopup: true,
    showEdgeLighting: false,
    theme: 'dark',
    geminiApiKey: '',
    elevenLabsApiKey: '',
    elevenLabsVoiceId: '',
    personality: 'assistant', // assistant, friendly, formal
    name: 'Nakshatra',
    setupComplete: false,
  });
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [isWakeWordActive, setIsWakeWordActive] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('nakshatra_user');
      const savedSettings = await AsyncStorage.getItem('nakshatra_settings');
      const savedConversation = await AsyncStorage.getItem('nakshatra_conversation');

      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedSettings) {
        setSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
      }
      if (savedConversation) {
        const conv = JSON.parse(savedConversation);
        // Keep only last 50 messages
        setConversation(conv.slice(-50));
      }
    } catch (e) {
      console.log('Load error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUser = async (userData) => {
    try {
      await AsyncStorage.setItem('nakshatra_user', JSON.stringify(userData));
      setUser(userData);
    } catch (e) {
      console.log('Save user error:', e);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      const updated = { ...settings, ...newSettings };
      await AsyncStorage.setItem('nakshatra_settings', JSON.stringify(updated));
      setSettings(updated);
    } catch (e) {
      console.log('Save settings error:', e);
    }
  };

  const addMessage = async (message) => {
    const newConv = [...conversation, { ...message, id: Date.now(), timestamp: new Date().toISOString() }];
    setConversation(newConv);
    try {
      await AsyncStorage.setItem('nakshatra_conversation', JSON.stringify(newConv.slice(-50)));
    } catch (e) {}
  };

  const clearConversation = async () => {
    setConversation([]);
    await AsyncStorage.removeItem('nakshatra_conversation');
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('nakshatra_user');
  };

  return (
    <AppContext.Provider value={{
      user, setUser: saveUser,
      settings, saveSettings,
      isLoading,
      isListening, setIsListening,
      isSpeaking, setIsSpeaking,
      conversation, addMessage, clearConversation,
      isWakeWordActive, setIsWakeWordActive,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
