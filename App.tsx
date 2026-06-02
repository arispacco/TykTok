/**
 * TykTok MVP Phase 1
 *
 * @format
 */

import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WalletProvider } from './src/context/WalletContext';
import { isSupabaseConfigured } from './src/config/env';
import { useSupabase } from './src/hooks/useSupabase';
import { AuthScreen } from './src/screens/AuthScreen';
import { FeedScreen } from './src/screens/FeedScreen';
import { colors } from './src/theme/colors';

function Root() {
  const { user, isAuthLoading } = useSupabase();

  if (isSupabaseConfigured() && !isAuthLoading && !user) {
    return <AuthScreen />;
  }

  return (
    <WalletProvider userId={user?.id}>
      <FeedScreen />
    </WalletProvider>
  );
}

function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={colors.videoBg} />
        <Root />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
