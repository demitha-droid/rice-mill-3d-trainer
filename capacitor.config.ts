import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.super1000.ricemilltrainer',
  appName: 'Super 1000 Mill Trainer',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#e7ecef',
  },
};

export default config;
