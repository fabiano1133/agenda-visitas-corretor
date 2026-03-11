import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../../../shared/theme';
import { Button } from '../../../shared/components';

export type OnboardingScreenProps = {
  onComplete: () => void;
};

type SlideItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: 'layers-outline' | 'rocket-outline';
  iconBg: 'primary' | 'pro';
};

const SLIDES: SlideItem[] = [
  {
    id: '1',
    title: 'Tudo em um só lugar',
    subtitle:
      'Controle centralizado de visitas, imóveis e clientes. Gerencie sua rotina de forma simples e organizada.',
    icon: 'layers-outline',
    iconBg: 'primary',
  },
  {
    id: '2',
    title: 'Plano PRO',
    subtitle:
      'Agende visitas ilimitadas e envie notificações aos clientes sobre o status de cada visita. Mais produtividade para você.',
    icon: 'rocket-outline',
    iconBg: 'pro',
  },
];

function IllustrationArea({
  icon,
  iconBg,
}: {
  icon: SlideItem['icon'];
  iconBg: SlideItem['iconBg'];
}) {
  const { width } = useWindowDimensions();
  const size = Math.min(width * 0.7, 320);

  return (
    <View style={[styles.illustrationWrap, { width: size, height: size }]}>
      <View style={[styles.shape, styles.shapeCircle1, { width: size * 0.55, height: size * 0.55 }]} />
      <View style={[styles.shape, styles.shapeCircle2, { width: size * 0.4, height: size * 0.4 }]} />
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={size * 0.38}
          color={theme.colors.primary}
        />
      </View>
    </View>
  );
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [page, setPage] = useState(0);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<SlideItem>>(null);
  const isLast = page === SLIDES.length - 1;

  const onNext = () => {
    if (isLast) {
      onComplete();
    } else {
      listRef.current?.scrollToIndex({ index: page + 1, animated: true });
      setPage(page + 1);
    }
  };

  const onScroll = (e: { nativeEvent: { contentOffset: { x: number } } }) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    if (index >= 0 && index < SLIDES.length) setPage(index);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.illustrationArea}>
              <IllustrationArea icon={item.icon} iconBg={item.iconBg} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + theme.spacing.md }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => {
                listRef.current?.scrollToIndex({ index: i, animated: true });
                setPage(i);
              }}
              style={styles.dotWrap}
            >
              <View
                style={[
                  styles.dot,
                  i === page && styles.dotActive,
                ]}
              />
            </Pressable>
          ))}
        </View>
        <Button
          title={isLast ? 'Começar' : 'Próximo'}
          onPress={onNext}
          style={styles.button}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.xl,
  },
  illustrationArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 280,
  },
  illustrationWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  shape: {
    position: 'absolute',
    borderRadius: 9999,
  },
  shapeCircle1: {
    backgroundColor: theme.colors.primaryLight + '35',
    top: '5%',
    left: '10%',
  },
  shapeCircle2: {
    backgroundColor: theme.colors.primary + '22',
    bottom: '12%',
    right: '2%',
  },
  shapeCircle3: {
    backgroundColor: theme.colors.primaryLight + '45',
    top: '22%',
    right: '-2%',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.primaryLight + '45',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: theme.typography.fontSizes.xxl,
    fontWeight: theme.typography.fontWeights.bold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  footer: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  dotWrap: {
    padding: theme.spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.border,
  },
  dotActive: {
    backgroundColor: theme.colors.primary,
    width: 24,
  },
  button: {
    width: '100%',
    backgroundColor: theme.colors.primary,
  },
});
