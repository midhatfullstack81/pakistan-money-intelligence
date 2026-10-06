import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './navigation/AppNavigator';
import { PortfolioProvider } from './store/portfolio';

export default function App() {
  return (
    <PortfolioProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </PortfolioProvider>
  );
}