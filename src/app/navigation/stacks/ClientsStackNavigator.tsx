import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { nativeStackHeaderOptions } from '../defaultHeaderOptions';
import { ClientsScreen } from '../../../features/clients/screens/ClientsScreen';
import { ClientFormScreen } from '../../../features/clients/screens/ClientFormScreen';

export type ClientsStackParamList = {
  ClientsList: undefined;
  ClientForm: { clientId?: string } | undefined;
};

const Stack = createNativeStackNavigator<ClientsStackParamList>();

export const ClientsStackNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      ...nativeStackHeaderOptions,
      animation: 'slide_from_right',
    }}
  >
    <Stack.Screen
      name="ClientsList"
      component={ClientsScreen}
      options={{ title: 'Clientes' }}
    />
    <Stack.Screen
      name="ClientForm"
      component={ClientFormScreen}
      options={{
        title: 'Novo cliente',
        animation: 'slide_from_bottom',
      }}
    />
  </Stack.Navigator>
);

