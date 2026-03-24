import React from 'react';
import { createBottomTabNavigator, SceneStyleInterpolators } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { Animated, Pressable, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { defaultHeaderOptions } from '../defaultHeaderOptions';
import type { VisitsStackParamList } from '../stacks/VisitsStackNavigator';
import type { PropertiesStackParamList } from '../stacks/PropertiesStackNavigator';
import type { ClientsStackParamList } from '../stacks/ClientsStackNavigator';
import type { HomeStackParamList } from '../stacks/HomeStackNavigator';
import { HomeStackNavigator } from '../stacks/HomeStackNavigator';
import { VisitsStackNavigator } from '../stacks/VisitsStackNavigator';
import { PropertiesStackNavigator } from '../stacks/PropertiesStackNavigator';
import { ClientsStackNavigator } from '../stacks/ClientsStackNavigator';
import { theme } from '../../../shared/theme';

export type MainTabsParamList = {
  Home: NavigatorScreenParams<HomeStackParamList>;
  Properties: NavigatorScreenParams<PropertiesStackParamList>;
  Visits: NavigatorScreenParams<VisitsStackParamList>;
  Clients: NavigatorScreenParams<ClientsStackParamList>;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

function getIconName(routeName: keyof MainTabsParamList): keyof typeof Ionicons.glyphMap {
  if (routeName === 'Home') return 'home-outline';
  if (routeName === 'Properties') return 'business-outline';
  if (routeName === 'Visits') return 'calendar-outline';
  return 'people-outline';
}

const AnimatedTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { width } = useWindowDimensions();
  const safeInsets = useSafeAreaInsets();

  const tabCount = state.routes.length;
  const tabWidth = width / tabCount;
  const indicatorPadding = 16;
  const indicatorWidth = Math.max(tabWidth - indicatorPadding * 2, 40);

  const translateX = React.useRef(new Animated.Value(tabWidth * state.index)).current;

  React.useEffect(() => {
    Animated.spring(translateX, {
      toValue: tabWidth * state.index,
      useNativeDriver: true,
      friction: 8,
      tension: 120,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.index, tabWidth]);

  return (
    <View
      style={[
        styles.tabBar,
        {
          paddingBottom: safeInsets.bottom || 0,
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          {
            width: indicatorWidth,
            transform: [{ translateX }],
            left: indicatorPadding,
            backgroundColor: 'transparent',
          },
        ]}
      />

      <View style={styles.tabRow}>
        {state.routes.map((route, idx) => {
          const name = route.name as keyof MainTabsParamList;
          const descriptor = descriptors[route.key];
          const isFocused = state.index === idx;
          const label =
            name === 'Home'
              ? 'Início'
              : name === 'Properties'
                ? 'Imóveis'
                : name === 'Visits'
                  ? 'Visitas'
                  : 'Clientes';

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              style={styles.tabItem}
              onPress={() => navigation.navigate(route.name as never)}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            >
              <View style={styles.tabIconWrap}>
                <Ionicons name={getIconName(name)} size={22} color={isFocused ? theme.colors.primary : theme.colors.textSecondary} />
              </View>
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  tabRow: {
    flexDirection: 'row',
    flex: 1,
  },
  tabItem: {
    flex: 1,
    paddingVertical: theme.spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrap: {
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: theme.typography.fontSizes.xs,
    fontWeight: theme.typography.fontWeights.medium,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  tabLabelActive: {
    color: theme.colors.primary,
  },
  indicator: {
    position: 'absolute',
    top: 8,
    bottom: 8,
    borderRadius: 18,
  },
});

export const MainTabsNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Headers são controlados pelos stacks internos (Home, Properties, Visits, Clients)
        headerShown: false,
        animationEnabled: true,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
        },
        sceneStyleInterpolator: SceneStyleInterpolators.forShift,
      })}
      tabBar={(props) => <AnimatedTabBar {...props} />}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ title: 'Início' }}
      />
      <Tab.Screen
        name="Properties"
        component={PropertiesStackNavigator}
        options={{ title: 'Imóveis' }}
      />
      <Tab.Screen
        name="Visits"
        component={VisitsStackNavigator}
        options={{ title: 'Visitas' }}
      />
      <Tab.Screen
        name="Clients"
        component={ClientsStackNavigator}
        options={{ title: 'Clientes' }}
      />
    </Tab.Navigator>
  );
};

