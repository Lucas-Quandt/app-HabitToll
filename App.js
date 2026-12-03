import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { HabitTollProvider, useHabitToll } from './src/context/HabitTollContext';
import SplashIntro from './src/components/SplashIntro';
import HomeScreen from './src/screens/HomeScreen';
import ConfigScreen from './src/screens/ConfigScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import TollChallengeScreen from './src/screens/TollChallengeScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          fontWeight: '700',
          color: '#0F172A',
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'shield-outline';

          if (route.name === 'Inicio') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          } else if (route.name === 'Configurar') {
            iconName = focused ? 'options' : 'options-outline';
          } else if (route.name === 'Historico') {
            iconName = focused ? 'time' : 'time-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ title: 'HabitToll', tabBarLabel: 'Início' }}
      />
      <Tab.Screen
        name="Configurar"
        component={ConfigScreen}
        options={{ title: 'Configurar Pedágios', tabBarLabel: 'Configurar' }}
      />
      <Tab.Screen
        name="Historico"
        component={HistoryScreen}
        options={{ title: 'Histórico e Sequência', tabBarLabel: 'Histórico' }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { isLoaded } = useHabitToll();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <View style={styles.root}>
      <StatusBar style={showSplash ? 'light' : 'dark'} />

      {isLoaded ? (
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: '#FFFFFF' },
              headerTitleStyle: { fontWeight: '700', color: '#0F172A' },
              headerTintColor: '#0F172A',
              headerShadowVisible: false,
            }}
          >
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="TollChallenge"
              component={TollChallengeScreen}
              options={({ route }) => ({
                title: `Pedágio • ${route.params?.appName || 'App'}`,
              })}
            />
          </Stack.Navigator>
        </NavigationContainer>
      ) : null}

      {showSplash ? (
        <SplashIntro
          isAppReady={isLoaded}
          onFinish={() => setShowSplash(false)}
        />
      ) : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <HabitTollProvider>
        <RootNavigator />
      </HabitTollProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
});
