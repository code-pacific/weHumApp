import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../components/UI';
import { Icon } from '../components/Icons';
import { Hexagon } from '../components/Hexagon';

export const HomeScreen = () => {
  const [activeHex, setActiveHex] = useState('Explore');

  return (
    <ScreenWrapper>
      <View style={styles.headerContainer}>
        <Icon name="logo" size={120} />
        <Text style={styles.helloText}>Hello, Username!</Text>
        <Text style={styles.welcomeText}>Welcome to WeHum Communities :)</Text>
      </View>

      <View style={styles.hexagonContainer}>
        <View style={styles.row}>
          <Hexagon title="Create" iconName="create" isActive={activeHex === 'Create'} onPress={() => setActiveHex('Create')} />
          <Hexagon title="Explore" iconName="explore" isActive={activeHex === 'Explore'} onPress={() => setActiveHex('Explore')} />
          <Hexagon title="Build" iconName="build" isActive={activeHex === 'Build'} onPress={() => setActiveHex('Build')} />
        </View>
        <View style={[styles.row, { marginTop: -15 }]}>
          <Hexagon title="Engage" iconName="engage" isActive={activeHex === 'Engage'} onPress={() => setActiveHex('Engage')} />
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