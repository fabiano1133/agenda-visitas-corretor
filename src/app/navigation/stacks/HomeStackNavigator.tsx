import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { nativeStackHeaderOptions } from '../defaultHeaderOptions';
import { HomeScreen } from '../../../features/home/screens/HomeScreen';
import { UserProfileScreen } from '../../../features/account/screens/UserProfileScreen';
import { WhatsappSettingsScreen } from '../../../features/account/screens/WhatsappSettingsScreen';

export type HomeStackParamList = {
  HomeMain: undefined;
  UserProfile: undefined;
  WhatsappSettings: undefined;
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export const HomeStackNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      ...nativeStackHeaderOptions,
      animation: 'slide_from_right',
      animationDuration: 320,
      gestureEnabled: true,
    }}
  >
    <Stack.Screen
      name="HomeMain"
      component={HomeScreen}
        options={{ title: 'Início', headerShown: false }}
    />
    <Stack.Screen
      name="UserProfile"
      component={UserProfileScreen}
      options={{ title: 'Perfil' }}
    />
    <Stack.Screen
      name="WhatsappSettings"
      component={WhatsappSettingsScreen}
      options={{ title: 'WhatsApp' }}
    />
  </Stack.Navigator>
);

