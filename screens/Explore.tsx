import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { ScreenWrapper, Header } from '../components/UI';
import { Icon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { Toast } from '../components/Toast';

export const ExploreScreen = ({ navigation }: any) => {
  const { communities, joinCommunity } = useApp();
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handleJoin = (id: string, isJoined: boolean) => {
    joinCommunity(id);
    setToastMsg(isJoined ? 'Left community' : 'Joined successfully!');
    setShowToast(true);
  };

  return (
    <ScreenWrapper>
      <Header title="Explore Your Communities" />
      <Text style={styles.subtitle}>See communities from across the world!</Text>
      
      <View style={styles.searchBar}>
        <Icon name="search" size={20} />
        <Text style={{ color: '#999', marginLeft: 10 }}>Search Communities</Text>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 15 }}>
        <Text style={{ fontWeight: 'bold' }}>Explore Communities</Text>
        <Text style={{ color: '#888' }}>See All</Text>
      </View>

      <FlatList
        data={communities}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.listItem} onPress={() => navigation.navigate('CommunityDetail')}>
            <Text style={{ flex: 1 }}>{item.name}</Text>
            <TouchableOpacity 
              style={[styles.smallButton, item.isJoined && { backgroundColor: '#ccc' }]}
              onPress={() => handleJoin(item.id, item.isJoined)}
            >
              <Text style={styles.smallButtonText}>{item.isJoined ? 'Joined' : 'Join'}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      <Toast visible={showToast} message={toastMsg} onHide={() => setShowToast(false)} />
    </ScreenWrapper>
  );
};

export const CommunityDetailScreen = ({ navigation }: any) => {
  return (
    <ScreenWrapper>
      <Header title="AMU Alumni Connect" showBack onBack={() => navigation.goBack()} />
      
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
        <View style={styles.pill}><Text>Public</Text></View>
        <View style={styles.pill}><Text>Active</Text></View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
        <View style={styles.avatarPlaceholder} />
        <View style={{ marginLeft: 15, flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>A community for Aligarh Muslim University alumni members.</Text>
          <Text style={{ color: '#888', fontSize: 12 }}>Created on 24 October 2026</Text>
          <Text style={{ color: '#888', fontSize: 12 }}>👥 6,789 Members</Text>
        </View>
      </View>

      <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Surveys</Text>
      <Text style={{ color: '#888', marginBottom: 15 }}>Share your thoughts & feedback</Text>
      
      <View style={styles.searchBar}>
        <Text style={{ color: '#999', flex: 1 }}>Search Survey Title</Text>
        <Icon name="search" size={20} />
      </View>

      {[1, 2, 3].map((_, i) => (
        <TouchableOpacity key={i} style={styles.surveyCard} onPress={() => navigation.navigate('SurveyIntro')}>
          <Text style={{ fontSize: 14 }}>AMU Alumni Engagement Survey</Text>
          <Text style={{ color: '#999' }}>{'>'}</Text>
        </TouchableOpacity>
      ))}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  subtitle: { color: '#888', marginBottom: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 12, borderRadius: 25, marginBottom: 15 },
  listItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  smallButton: { backgroundColor: '#000', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 15 },
  smallButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  pill: { backgroundColor: '#E0E0E0', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 },
  avatarPlaceholder: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#ddd' },
  surveyCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F9F9F9', padding: 20, borderRadius: 10, marginBottom: 10 }
});