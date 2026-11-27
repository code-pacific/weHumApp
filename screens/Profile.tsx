import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScreenWrapper, Header, PrimaryButton } from '../components/UI';

export const ProfileScreen = ({ onLogout }: { onLogout: () => void }) => {
  return (
    <ScreenWrapper>
      <Header title="Profile" />
      <View style={{ alignItems: 'center', marginTop: 30 }}>
        <View style={{ width: 100, height: 100, borderRadius: 50, backgroundColor: '#ddd', marginBottom: 15 }} />
        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Username</Text>
        <Text style={{ color: '#888', marginTop: 5 }}>user@example.com</Text>
      </View>

      <View style={{ marginTop: 40 }}>
        <TouchableOpacity style={styles.menuItem}>
          <Text>Edit Profile</Text>
          <Text>{'>'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Text>Settings</Text>
          <Text>{'>'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <Text>Notifications</Text>
          <Text>{'>'}</Text>
        </TouchableOpacity>
      </View>

      <PrimaryButton 
        title="Log Out" 
        style={{ marginTop: 'auto', marginBottom: 20, backgroundColor: '#ff4d4d' }} 
        onPress={onLogout} 
      />
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }
});