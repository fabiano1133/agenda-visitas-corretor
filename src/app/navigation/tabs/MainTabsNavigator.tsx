import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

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

export const MainTabsNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Headers são controlados pelos stacks internos (Home, Properties, Visits, Clients)
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          textAlign: 'center',
        },
        tabBarItemStyle: {
          paddingVertical: theme.spacing.xs,
          justifyContent: 'center',
          alignItems: 'center',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          if (route.name === 'Home') {
            iconName = 'home-outline';
          } else if (route.name === 'Properties') {
            iconName = 'business-outline';
          } else if (route.name === 'Visits') {
            iconName = 'calendar-outline';
          } else if (route.name === 'Clients') {
            iconName = 'people-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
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

