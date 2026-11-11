#!/usr/bin/env sh
# One-time setup: installs the package versions that match Expo SDK 58.
set -e
npm install
npx expo install expo-router react react-dom react-native react-native-web \
  react-native-safe-area-context react-native-screens expo-linking expo-constants \
  expo-status-bar expo-linear-gradient @expo/vector-icons \
  @react-native-async-storage/async-storage react-native-webview
node scripts/check-react.mjs
echo "Setup done. Test the web build with: npm run build:web"
