import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../components/UI';
import { Icon } from '../components/Icons';
import { Hexagon } from '../components/Hexagon';
import { ApiUser, getStoredUser } from '../services/api';

export const HomeScreen = ({ navigation }: any) => {
  const [activeHex, setActiveHex] = useState('Explore');
  const [user, setUser] = useState<ApiUser | null>(null);
  useEffect(() => { getStoredUser().then(setUser); }, []);
  const username = user?.firstName || user?.username || 'there';

  const openFeature = (feature: string) => {
    setActiveHex(feature);
    navigation.navigate('MainApp', { screen: feature });
  };

  return (
    <ScreenWrapper>
      <View style={styles.headerContainer}>
        <Icon name="logo" size={120} />
        <Text style={styles.helloText}>Hello, {username}!</Text>
        <Text style={styles.welcomeText}>Welcome to WeHum Communities :)</Text>
      </View>

      <View style={styles.hexagonContainer}>
        <View style={styles.row}>
          <Hexagon title="Create" iconName="create" isActive={activeHex === 'Create'} onPress={() => openFeature('Create')} />
          <Hexagon title="Explore" iconName="explore" isActive={activeHex === 'Explore'} onPress={() => openFeature('Explore')} />
          <Hexagon title="Build" iconName="build" isActive={activeHex === 'Build'} onPress={() => openFeature('Build')} />
        </View>
        <View style={[styles.row, { marginTop: -15 }]}>
          <Hexagon title="Engage" iconName="engage" isActive={activeHex === 'Engage'} onPress={() => openFeature('Engage')} />
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  headerContainer: { alignItems: 'center', marginTop: 40 },
  helloText: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  welcomeText: { color: '#888', marginTop: 5, fontSize: 14 },
  hexagonContainer: { alignItems: 'center', marginTop: 50 },
  row: { flexDirection: 'row', justifyContent: 'center' },
});
