import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './src/navigation/types';
import { CreateGameScreen } from './src/screens/CreateGameScreen';
import { GameplayScreen } from './src/screens/GameplayScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { HowToPlayScreen } from './src/screens/HowToPlayScreen';
import { PlayerSetupScreen } from './src/screens/PlayerSetupScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';
import { RevealScreen } from './src/screens/RevealScreen';
import { RoleRevealScreen } from './src/screens/RoleRevealScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StatisticsScreen } from './src/screens/StatisticsScreen';
import { VotingScreen } from './src/screens/VotingScreen';
import { GameProvider } from './src/state/GameContext';
import { SettingsProvider, useSettings } from './src/state/SettingsContext';
import { StatsProvider } from './src/state/StatsContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { theme, ready } = useSettings();
  if (!ready) return null;

  const navTheme = theme.name === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      theme={{
        ...navTheme,
        colors: {
          ...navTheme.colors,
          background: theme.colors.background,
        },
      }}
    >
      <StatusBar style={theme.name === 'dark' ? 'light' : 'dark'} />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 260,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="HowToPlay"
          component={HowToPlayScreen}
          options={{ animation: 'slide_from_right', gestureEnabled: true }}
        />
        <Stack.Screen
          name="CreateGame"
          component={CreateGameScreen}
          options={{ animation: 'slide_from_right', gestureEnabled: true }}
        />
        <Stack.Screen
          name="PlayerSetup"
          component={PlayerSetupScreen}
          options={{ animation: 'slide_from_right', gestureEnabled: true }}
        />
        <Stack.Screen name="RoleReveal" component={RoleRevealScreen} />
        <Stack.Screen name="Gameplay" component={GameplayScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="Voting" component={VotingScreen} />
        <Stack.Screen name="Reveal" component={RevealScreen} />
        <Stack.Screen
          name="Statistics"
          component={StatisticsScreen}
          options={{ animation: 'slide_from_right', gestureEnabled: true }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ animation: 'slide_from_right', gestureEnabled: true }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <StatsProvider>
          <GameProvider>
            <AppNavigator />
          </GameProvider>
        </StatsProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
