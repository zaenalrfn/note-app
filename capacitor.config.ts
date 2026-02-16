import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.id.noteapp',
  appName: 'Note App',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
