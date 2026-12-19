import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors } from '../utils/theme';

export default function EdgeLighting({ isActive, isListening, isSpeaking, show = true }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const edgeColor = isListening ? colors.success : isSpeaking ? colors.accent : colors.primary;

  useEffect(() => {
    if (show && isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.3, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else if (show) {
      Animated.timing(opacity, { toValue: 0.25, duration: 500, useNativeDriver: true }).start();
    } else {
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }
  }, [isActive, isListening, isSpeaking, show]);

  if (!show) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[styles.top, { backgroundColor: edgeColor, opacity }]} />
      <Animated.View style={[styles.bottom, { backgroundColor: edgeColor, opacity }]} />
      <Animated.View style={[styles.left, { backgroundColor: edgeColor, opacity }]} />
      <Animated.View style={[styles.right, { backgroundColor: edgeColor, opacity }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3 },
  left: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  right: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 3 },
});
