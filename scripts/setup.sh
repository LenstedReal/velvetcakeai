#!/usr/bin/env sh
# One-time setup: installs the exact package versions that match Expo SDK 58.
set -e
npm install
npx expo install expo-router react-native react-dom react-native-web \
  react-native-safe-area-context react-native-screens expo-linking expo-constants \
  expo-status-bar expo-linear-gradient @expo/vector-icons \
  @react-native-async-storage/async-storage
echo "Setup done. Test the web build with: npx expo export -p web"
