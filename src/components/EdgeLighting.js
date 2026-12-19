import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors } from '../utils/theme';

const { width, height } = Dimensions.get('window');
const EDGE_WIDTH = 3;

const EdgeLighting = ({ isActive, isListening, isSpeaking, show = true }) => {
  const opacity = useSharedValue(0);
  const colorProgress = useSharedValue(0);

  const edgeColor = isListening ? colors.success : isSpeaking ? colors.accent : colors.primary;

  useEffect(() => {
    if (show && isActive) {
      opacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 500 }),
          withTiming(0.4, { duration: 500 })
        ),
        -1,
        false
      );
    } else if (show) {
      opacity.value = withTiming(0.3, { duration: 500 });
    } else {
      opacity.value = withTiming(0, { duration: 300 });
    }
    return () => cancelAnimation(opacity);
  }, [isActive, isListening, isSpeaking, show]);

  const edgeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!show) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Top edge */}
      <Animated.View style={[styles.top, edgeStyle, { backgroundColor: edgeColor }]} />
      {/* Bottom edge */}
      <Animated.View style={[styles.bottom, edgeStyle, { backgroundColor: edgeColor }]} />
      {/* Left edge */}
      <Animated.View style={[styles.left, edgeStyle, { backgroundColor: edgeColor }]} />
      {/* Right edge */}
      <Animated.View style={[styles.right, edgeStyle, { backgroundColor: edgeColor }]} />

      {/* Corner glows */}
      <Animated.View style={[styles.cornerTL, edgeStyle, { backgroundColor: edgeColor }]} />
      <Animated.View style={[styles.cornerTR, edgeStyle, { backgroundColor: edgeColor }]} />
      <Animated.View style={[styles.cornerBL, edgeStyle, { backgroundColor: edgeColor }]} />
      <Animated.View style={[styles.cornerBR, edgeStyle, { backgroundColor: edgeColor }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: EDGE_WIDTH,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  bottom: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    height: EDGE_WIDTH,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  left: {
    position: 'absolute',
    left: 0,
    top: 20,
    bottom: 20,
    width: EDGE_WIDTH,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  right: {
    position: 'absolute',
    right: 0,
    top: 20,
    bottom: 20,
    width: EDGE_WIDTH,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopLeftRadius: 4,
    shadowRadius: 10,
    elevation: 6,
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderTopRightRadius: 4,
    shadowRadius: 10,
    elevation: 6,
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 20,
    height: 20,
    borderBottomLeftRadius: 4,
    shadowRadius: 10,
    elevation: 6,
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderBottomRightRadius: 4,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default EdgeLighting;
