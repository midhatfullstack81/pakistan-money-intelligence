import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './navigation/AppNavigator';
import { PortfolioProvider } from './store/portfolio';
import { PreferencesProvider } from './store/preferences';

export default function App() {
  return (
    <PreferencesProvider>
      <PortfolioProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </PortfolioProvider>
    </PreferencesProvider>
  );
}