import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, ActivityIndicator, DeviceEventEmitter } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';

// Screens & Components
import { SignupScreen, LoginScreen, AuthPendingScreen } from './screens/Auth';
import { HomeScreen } from './screens/Home';
import { CreateCommunityScreen } from './screens/Build';
import { BuildStack } from './navigation/BuildStack';
import { ExploreScreen, CommunityDetailScreen } from './screens/Explore';
import { EngageScreen, SurveyIntroScreen, SurveyQuestionsScreen } from './screens/Engage';
import { ProfileStack } from './navigation/ProfileStack';
import { Icon } from './components/Icons';
import { AppProvider } from './context/AppContext';
import { getStoredToken, login, logout, validateToken } from './services/api';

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
        {() => <ProfileStack onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('wehum:session-expired', () => setUserToken(null));
    return () => subscription.remove();
  }, []);

  const [fontsLoaded] = useFonts({
    // 'BrandSerif': require('./assets/fonts/BrandSerif.ttf'),
    // 'BodySans': require('./assets/fonts/BodySans.ttf'),
  });

  useEffect(() => {
    const bootstrapAsync = async () => {
      let token: string | null = null;
      try {
        token = await getStoredToken();
        if (token) {
          try {
            const valid = await validateToken(token);
            if (!valid) {
              token = null;
              await logout();
            }
          } catch {
            // Network failures retain the stored session for the next attempt.
          }
        }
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
            <>
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} onLogin={async (email: string, password: string) => {
                  const session = await login(email, password);
                  setUserToken(session.token);
                }} />}
              </Stack.Screen>
              <Stack.Screen name="Signup">
                {(props) => <SignupScreen {...props} onLogin={(token: string) => setUserToken(token)} />}
              </Stack.Screen>
              <Stack.Screen name="AuthPending" component={AuthPendingScreen} />
            </>
          ) : (
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="MainApp">
                {() => <MainTabs onLogout={async () => {
                  await logout();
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
