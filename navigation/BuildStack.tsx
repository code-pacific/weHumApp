import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ManageCommunitiesScreen, InviteMembersScreen, CreateCommunityScreen, CommunityWorkspaceScreen, CommunityManageScreen } from '../screens/Build';
import { CommunityUpdatesScreen, CommunitySurveysScreen, CommunityInvitationsScreen } from '../screens/CommunityWorkspace';

const Stack = createNativeStackNavigator();

export const BuildStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ManageCommunities" component={ManageCommunitiesScreen} />
    <Stack.Screen name="CommunityWorkspace" component={CommunityWorkspaceScreen} />
    <Stack.Screen name="CommunityUpdates" component={CommunityUpdatesScreen} />
    <Stack.Screen name="CommunitySurveys" component={CommunitySurveysScreen} />
    <Stack.Screen name="CommunityManage" component={CommunityManageScreen} />
    <Stack.Screen name="CommunityInvitations" component={CommunityInvitationsScreen} />
    <Stack.Screen name="InviteMembers" component={InviteMembersScreen} />
    <Stack.Screen name="CreateCommunity" component={CreateCommunityScreen} />
  </Stack.Navigator>
);
