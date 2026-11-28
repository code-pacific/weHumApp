import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EditProfileScreen, ProfileNotificationsScreen, ProfileScreen, ProfileSettingsScreen } from '../screens/Profile';

const Stack = createNativeStackNavigator();

export function ProfileStack({ onLogout }: { onLogout: () => void }) {
  return <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileHome">
      {props => <ProfileScreen {...props} onLogout={onLogout} />}
    </Stack.Screen>
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
    <Stack.Screen name="ProfileNotifications" component={ProfileNotificationsScreen} />
  </Stack.Navigator>;
}
