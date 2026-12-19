import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors } from '../utils/theme';

const { width } = Dimensions.get('window');

const Ring = ({ size, delay, duration, opacity, isListening, isSpeaking }) => {
  const scale = useSharedValue(1);
  const ringOpacity = useSharedValue(opacity);

  useEffect(() => {
    if (isListening || isSpeaking) {
      scale.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1.3, { duration: duration / 2, easing: Easing.out(Easing.sin) }),
            withTiming(1.0, { duration: duration / 2, easing: Easing.in(Easing.sin) })
          ),
          -1,
          false
        )
      );
      ringOpacity.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(opacity * 1.5, { duration: duration / 2 }),
            withTiming(opacity * 0.5, { duration: duration / 2 })
          ),
          -1,
          false
        )
      );
    } else {
      // Idle gentle pulse
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 2000, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      );
      ringOpacity.value = withRepeat(
        withSequence(
          withTiming(opacity, { duration: 2000 }),
          withTiming(opacity * 0.6, { duration: 2000 })
        ),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(scale);
      cancelAnimation(ringOpacity);
    };
  }, [isListening, isSpeaking]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: ringOpacity.value,
  }));

  return (
    <Animated.View style={[styles.ring, animStyle, { width: size, height: size, borderRadius: size / 2 }]} />
  );
};

const HolographicRing = ({ size = 220, isListening = false, isSpeaking = false, style }) => {
  const rotate = useSharedValue(0);
  const rotate2 = useSharedValue(0);
  const coreGlow = useSharedValue(0.6);

  useEffect(() => {
    rotate.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
    rotate2.value = withRepeat(
      withTiming(-360, { duration: 12000, easing: Easing.linear }),
      -1,
      false
    );

    if (isListening || isSpeaking) {
      coreGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 400 }),
          withTiming(0.5, { duration: 400 })
        ),
        -1,
        false
      );
    } else {
      coreGlow.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1500 }),
          withTiming(0.4, { duration: 1500 })
        ),
        -1,
        false
      );
    }

    return () => {
      cancelAnimation(rotate);
      cancelAnimation(rotate2);
      cancelAnimation(coreGlow);
    };
  }, [isListening, isSpeaking]);

  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate.value}deg` }],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotate2.value}deg` }],
  }));

  const coreStyle = useAnimatedStyle(() => ({
    opacity: coreGlow.value,
    shadowOpacity: coreGlow.value,
  }));

  const statusColor = isListening ? colors.success : isSpeaking ? colors.accent : colors.primary;
  const half = size / 2;

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Outer glow rings */}
      <Ring size={size * 1.3} delay={0} duration={1200} opacity={0.1} isListening={isListening} isSpeaking={isSpeaking} />
      <Ring size={size * 1.15} delay={150} duration={1000} opacity={0.15} isListening={isListening} isSpeaking={isSpeaking} />

      {/* Main ring structure */}
      <View style={[StyleSheet.absoluteFill, styles.ringWrapper]}>
        {/* Outer rotating arc */}
        <Animated.View style={[styles.outerArc, outerStyle, { width: size, height: size, borderRadius: half }]}>
          <View style={[styles.arcDot, { backgroundColor: statusColor, top: 0, left: half - 4 }]} />
          <View style={[styles.arcDotSmall, { backgroundColor: statusColor, bottom: 10, right: 10 }]} />
        </Animated.View>

        {/* Middle ring */}
        <View style={[styles.middleRing, { width: size * 0.78, height: size * 0.78, borderRadius: size * 0.39, borderColor: statusColor + '60' }]} />

        {/* Inner rotating arc (opposite direction) */}
        <Animated.View style={[styles.innerArc, innerStyle, { width: size * 0.65, height: size * 0.65, borderRadius: size * 0.325 }]}>
          <View style={[styles.arcDot, { backgroundColor: colors.accentGlow, top: 0, left: (size * 0.65 / 2) - 3 }]} />
        </Animated.View>

        {/* Core glow */}
        <Animated.View style={[styles.core, coreStyle, {
          width: size * 0.35,
          height: size * 0.35,
          borderRadius: size * 0.175,
          backgroundColor: statusColor + '20',
          shadowColor: statusColor,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 0 },
        }]}>
          {/* Inner core dot */}
          <View style={[styles.coreDot, { backgroundColor: statusColor, shadowColor: statusColor }]} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  outerArc: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderStyle: 'dashed',
    opacity: 0.7,
  },
  middleRing: {
    position: 'absolute',
    borderWidth: 1,
  },
  innerArc: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: colors.primaryLight + '80',
    borderStyle: 'dotted',
  },
  arcDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  arcDotSmall: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  core: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  coreDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
});

export default HolographicRing;
