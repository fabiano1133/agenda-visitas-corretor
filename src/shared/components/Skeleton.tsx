import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { theme } from '../theme';

type SkeletonBlockProps = {
  width?: number | string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * Se true, aplica um efeito de "pulse" suave na opacidade.
   */
  animated?: boolean;
};

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  width = '100%',
  height = 16,
  style,
  animated = true,
}) => {
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [animated, opacity]);

  return (
    <Animated.View
      style={[
        styles.base,
        { width, height, opacity },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.border,
  },
});

