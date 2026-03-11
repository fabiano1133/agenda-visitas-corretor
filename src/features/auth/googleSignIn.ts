/**
 * Login com Google via @react-native-google-signin/google-signin.
 * Documentação: https://react-native-google-signin.github.io/docs/install
 *
 * Não funciona no Expo Go (usa código nativo). Use development build: npx expo prebuild && npx expo run:ios / run:android
 */

import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import {
  GoogleSignin,
  isCancelledResponse,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';

declare const process: {
  env?: {
    EXPO_PUBLIC_GOOGLE_CLIENT_ID?: string;
    EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?: string;
  };
};

const GOOGLE_WEB_CLIENT_ID =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_GOOGLE_CLIENT_ID) ||
  '611352651167-74a6gjo4dccig7vsruseousentnordvc.apps.googleusercontent.com';

/** Client ID do tipo iOS (Google Cloud Console). No iOS é obrigatório se não usar Firebase. */
const GOOGLE_IOS_CLIENT_ID =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID) ||
  GOOGLE_WEB_CLIENT_ID;

/** Payload decodificado do id_token (claims básicos). */
export type GoogleIdTokenClaims = {
  sub: string;
  email?: string;
  name?: string;
  picture?: string;
};

/**
 * Hook para login com Google.
 * Retorna signInWithGoogle (abre o fluxo nativo) e, ao concluir com sucesso, onSuccess recebe idToken e dados.
 */
export function useGoogleSignIn(options: {
  onSuccess: (params: { idToken: string; providerId: string; name: string; email: string }) => void;
  onError?: (message: string) => void;
}) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      offlineAccess: false,
      ...(Platform.OS === 'ios' ? { iosClientId: GOOGLE_IOS_CLIENT_ID } : {}),
    });
    setIsReady(true);
  }, []);

  const signInWithGoogle = async () => {
    if (!isReady) {
      options.onError?.('Google Sign-In ainda não está pronto.');
      return;
    }
    try {
      const hasPlayServices = await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      if (!hasPlayServices) {
        options.onError?.('Google Play Services não disponível ou desatualizado.');
        return;
      }
      const response = await GoogleSignin.signIn({});
      if (isCancelledResponse(response)) {
        options.onError?.('Login cancelado.');
        return;
      }
      if (!isSuccessResponse(response)) {
        options.onError?.('Login com Google falhou.');
        return;
      }
      const { data } = response;
      const user = data.user;
      let idToken = data.idToken ?? null;
      if (!idToken) {
        const tokens = await GoogleSignin.getTokens();
        idToken = tokens.idToken;
      }
      if (!idToken) {
        options.onError?.('Não foi possível obter o idToken do Google.');
        return;
      }
      options.onSuccess({
        idToken,
        providerId: user.id,
        name: user.name ?? 'Usuário Google',
        email: user.email ?? '',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login com Google falhou.';
      options.onError?.(message);
    }
  };

  return {
    signInWithGoogle,
    isReady,
  };
}
