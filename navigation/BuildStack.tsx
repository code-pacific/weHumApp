import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ManageCommunitiesScreen, InviteMembersScreen, CreateCommunityScreen } from '../screens/Build';

const Stack = createNativeStackNavigator();

export const BuildStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ManageCommunities" component={ManageCommunitiesScreen} />
    <Stack.Screen name="InviteMembers" component={InviteMembersScreen} />
    <Stack.Screen name="CreateCommunity" component={CreateCommunityScreen} />
  </Stack.Navigator>
);