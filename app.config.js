export default {
  expo: {
    name: 'saas-app',
    slug: 'saas-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    scheme: 'saas-app',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    plugins: [
      [
        '@react-native-google-signin/google-signin',
        {
          iosUrlScheme: 'com.googleusercontent.apps.611352651167-74a6gjo4dccig7vsruseousentnordvc',
        },
      ],
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.scheduler-properties.app',
    },
    android: {
      package: 'com.schedulerproperties.app',
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: { favicon: './assets/favicon.png' },
    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
      googleClientId:
        process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ??
        '611352651167-74a6gjo4dccig7vsruseousentnordvc.apps.googleusercontent.com',
      eas: {
        projectId: '4d354a04-fa4d-46a9-abdc-1c47983adeea',
      },
    },
  },
};
