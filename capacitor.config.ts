import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.harvais.game',
  appName: 'HARVAIS',
  webDir: 'dist',
  android: {
    backgroundColor: '#120e17',
    allowMixedContent: false,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
