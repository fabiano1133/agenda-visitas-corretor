import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { nativeStackHeaderOptions } from '../defaultHeaderOptions';
import { VisitsListScreen } from '../../../features/visits/screens/VisitsListScreen';
import { ScheduleScreen } from '../../../features/visits/screens/ScheduleScreen';
import { VisitDetailScreen } from '../../../features/visits/screens/VisitDetailScreen';

export type VisitsStackParamList = {
  VisitsList: undefined;
  Schedule: { visitId?: string; propertyId?: string };
  VisitDetail: { visitId: string };
};

const Stack = createNativeStackNavigator<VisitsStackParamList>();

export const VisitsStackNavigator: React.FC = () => (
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
      name="VisitsList"
      component={VisitsListScreen}
      options={{ title: 'Visitas' }}
    />
    <Stack.Screen
      name="Schedule"
      component={ScheduleScreen}
      options={({ route }) => ({
        title: route.params?.visitId ? 'Reagendar visita' : 'Agendar visita',
        animation: 'slide_from_bottom',
        animationDuration: 320,
      })}
    />
    <Stack.Screen
      name="VisitDetail"
      component={VisitDetailScreen}
      options={{ title: 'Detalhes da visita' }}
    />
  </Stack.Navigator>
);

