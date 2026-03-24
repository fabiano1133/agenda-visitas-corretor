import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { nativeStackHeaderOptions } from '../defaultHeaderOptions';
import { PropertiesListScreen } from '../../../features/properties/screens/PropertiesListScreen';
import { PropertyFormScreen } from '../../../features/properties/screens/PropertyFormScreen';
import { PropertyDetailScreen } from '../../../features/properties/screens/PropertyDetailScreen';

export type PropertiesStackParamList = {
  PropertiesList: undefined;
  PropertyForm: { propertyId?: string } | undefined;
  PropertyDetail: { propertyId: string };
};

const Stack = createNativeStackNavigator<PropertiesStackParamList>();

export const PropertiesStackNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      ...nativeStackHeaderOptions,
      // transição padrão entre telas de imóveis
      animation: 'slide_from_right',
      animationDuration: 320,
      gestureEnabled: true,
    }}
  >
    <Stack.Screen
      name="PropertiesList"
      component={PropertiesListScreen}
      options={{ title: 'Imóveis' }}
    />
    <Stack.Screen
      name="PropertyForm"
      component={PropertyFormScreen}
      options={{
        title: 'Novo imóvel',
        // abertura do formulário com sensação de modal
        animation: 'slide_from_bottom',
        animationDuration: 320,
      }}
    />
    <Stack.Screen
      name="PropertyDetail"
      component={PropertyDetailScreen}
      options={{
        title: 'Detalhes do imóvel',
      }}
    />
  </Stack.Navigator>
);
