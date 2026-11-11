#!/usr/bin/env sh
# Installs the package versions that match Expo SDK 58.
set -e
npm install
npx expo install expo-router react react-dom react-native react-native-web \
  react-native-safe-area-context react-native-screens expo-linking expo-constants \
  expo-status-bar expo-splash-screen expo-linear-gradient expo-font expo-audio \
  @expo/vector-icons @react-native-async-storage/async-storage react-native-webview \
  @expo-google-fonts/great-vibes
echo "Setup done. Check that the app bundles with: npm run check"
