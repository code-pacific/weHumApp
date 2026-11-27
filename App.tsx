import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';

// Screens & Components
import { SignupScreen, LoginScreen, AuthPendingScreen } from './screens/Auth';
import { HomeScreen } from './screens/Home';
import { CreateCommunityScreen } from './screens/Build';
import { BuildStack } from './navigation/BuildStack';
import { ExploreScreen, CommunityDetailScreen } from './screens/Explore';
import { EngageScreen, SurveyIntroScreen, SurveyQuestionsScreen } from './screens/Engage';
import { ProfileScreen } from './screens/Profile';
import { Icon } from './components/Icons';
import { AppProvider } from './context/AppContext';

SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ onLogout }: { onLogout: () => void }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: { height: 60, paddingBottom: 10 },
        tabBarIcon: ({ color, size }) => {
          let iconName = '';
          if (route.name === 'Create') iconName = 'create';
          else if (route.name === 'Build') iconName = 'build';
          else if (route.name === 'Explore') iconName = 'explore';
          else if (route.name === 'Engage') iconName = 'engage';
          else if (route.name === 'Profile') iconName = 'profile';
          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Create" component={CreateCommunityScreen} />
      <Tab.Screen name="Build" component={BuildStack} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Engage" component={EngageScreen} />
      <Tab.Screen name="Profile">
        {() => <ProfileScreen onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  const [fontsLoaded] = useFonts({
    // 'BrandSerif': require('./assets/fonts/BrandSerif.ttf'),
    // 'BodySans': require('./assets/fonts/BodySans.ttf'),
  });

  useEffect(() => {
    const bootstrapAsync = async () => {
      let token: string | null = null;   // <-- Explicitly typed
      try {
        token = await SecureStore.getItemAsync('userToken');
      } catch (e) {
        console.error('Failed to restore token', e);
      }
      setUserToken(token ?? null);       // <-- Fallback to null if undefined
      setIsLoading(false);
    };
    bootstrapAsync();
  }, []);

  useEffect(() => {
    if (fontsLoaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded || isLoading) {
    return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  }

  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {userToken == null ? (
            // Auth Flow
            <>
              <Stack.Screen name="Signup" component={SignupScreen} />
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} onLogin={async () => {
                  // await SecureStore.setItemAsync('userToken', 'dummy-token');
                  setUserToken('dummy-token');
                }} />}
              </Stack.Screen>
              <Stack.Screen name="AuthPending" component={AuthPendingScreen} />
            </>
          ) : (
            // Main App
            <>
              <Stack.Screen name="MainApp">
                {() => <MainTabs onLogout={() => {
                  SecureStore.deleteItemAsync('userToken');
                  setUserToken(null);
                }} />}
              </Stack.Screen>
              <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} />
              <Stack.Screen name="SurveyIntro" component={SurveyIntroScreen} />
              <Stack.Screen name="SurveyQuestions" component={SurveyQuestionsScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}