import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuthStore } from '../../core/store/authStore';
import { OnboardingScreen } from '../../features/onboarding/screens/OnboardingScreen';
import { ProfileGate } from './ProfileGate';
import { AuthNavigator } from './stacks/AuthNavigator';

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  MainTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootNavigatorProps = {
  onboardingSeen: boolean;
  onOnboardingComplete: () => void;
};

export const RootNavigator: React.FC<RootNavigatorProps> = ({
  onboardingSeen,
  onOnboardingComplete,
}) => {
  const user = useAuthStore((state) => state.user);

  const showOnboarding = !user && !onboardingSeen;

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
      }}
    >
      {user ? (
        <Stack.Screen name="MainTabs" component={ProfileGate} />
      ) : showOnboarding ? (
        <Stack.Screen name="Onboarding">
          {() => <OnboardingScreen onComplete={onOnboardingComplete} />}
        </Stack.Screen>
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};

