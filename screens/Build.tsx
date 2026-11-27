import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ScreenWrapper, PrimaryButton, CustomInput, Header } from '../components/UI';
import { Icon } from '../components/Icons';
import { useApp } from '../context/AppContext';

export const CreateCommunityScreen = ({ navigation }: any) => {
  const [title, setTitle] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const { createCommunity } = useApp();

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleCreate = () => {
    if (!title) {
      Alert.alert('Error', 'Please enter a community title.');
      return;
    }
    createCommunity(title);
    Alert.alert('Success', 'Community created!');
    setTitle('');
    setImage(null);
    navigation.navigate('ManageCommunities');
  };

  return (
    <ScreenWrapper>
      <Header title="Create Your Community" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <CustomInput placeholder="Title" value={title} onChangeText={setTitle} />
        <CustomInput placeholder="Add Description" />
        
        <Text style={styles.label}>Add your community logo</Text>
        <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={{ width: 50, height: 50, borderRadius: 8 }} />
          ) : (
            <Text style={{ color: '#999' }}>Upload Image</Text>
          )}
          <Icon name="upload" size={20} />
        </TouchableOpacity>

        <View style={styles.switchRow}>
          <Text style={styles.label}>Private Community</Text>
          <Switch value={false} />
        </View>

        <Text style={styles.label}>Add community members location</Text>
        <View style={styles.locRow}><Text>Everywhere</Text></View>
        
        <CustomInput placeholder="Choose Locations" />
        <CustomInput placeholder="Add a Tag" />

        <Text style={styles.label}>You can add maximum 5 tags</Text>
        <View style={styles.tagsRow}>
          {['Social Cause', 'Philosophy', 'Mental Health'].map(tag => (
            <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
          ))}
        </View>

        <PrimaryButton title="Create" onPress={handleCreate} style={{ marginTop: 20, marginBottom: 40 }} />
      </ScrollView>
    </ScreenWrapper>
  );
};

export const ManageCommunitiesScreen = ({ navigation }: any) => {
  const { communities } = useApp();

  return (
    <ScreenWrapper>
      <Header title="Build Your Communities" />
      <Text style={styles.subtitle}>Manage your communities on WeHum</Text>
      
      <View style={styles.searchBar}>
        <Icon name="search" size={20} />
        <Text style={{ color: '#999', marginLeft: 10 }}>Search Communities</Text>
      </View>

      <View style={styles.tableHeader}>
        <Text style={{ flex: 2, fontWeight: 'bold' }}>Community</Text>
        <Text style={{ flex: 1, fontWeight: 'bold' }}>Members</Text>
        <Text style={{ flex: 1, fontWeight: 'bold', textAlign: 'right' }}>Actions</Text>
      </View>

      {communities.map((item) => (
        <View key={item.id} style={styles.tableRow}>
          <Text style={{ flex: 2, color: '#666' }}>{item.name}</Text>
          <Text style={{ flex: 1, color: '#666' }}>{item.members}</Text>
          <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 15 }}>
            <TouchableOpacity onPress={() => navigation.navigate('InviteMembers')}>
              <Icon name="share" size={18} />
            </TouchableOpacity>
            <Icon name="qr" size={18} />
          </View>
        </View>
      ))}

      <PrimaryButton title="Create Survey" style={{ marginTop: 'auto', marginBottom: 20 }} onPress={() => navigation.navigate('SurveyIntro')} />
    </ScreenWrapper>
  );
};

export const InviteMembersScreen = ({ navigation }: any) => (
  <ScreenWrapper>
    <Header title="Invite Members" showBack onBack={() => navigation.goBack()} />
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 20 }}>
      <View style={{ flex: 1, marginRight: 10 }}>
        <CustomInput placeholder="Enter email id or upload .xls" />
      </View>
      <TouchableOpacity style={styles.uploadIconBox}>
        <Icon name="upload" size={20} />
      </TouchableOpacity>
    </View>
    
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Icon name="bee_hive" size={200} />
    </View>

    <PrimaryButton title="Send Invite" style={{ marginBottom: 20 }} onPress={() => Alert.alert('Invite Sent', 'Invitations have been sent!')} />
  </ScreenWrapper>
);

const styles = StyleSheet.create({
  label: { fontSize: 14, color: '#666', marginBottom: 8, marginTop: 10 },
  uploadBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 15, marginBottom: 15 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15 },
  locRow: { paddingVertical: 10 },
  tagsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 10 },
  tag: { backgroundColor: '#F0F0F0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15 },
  tagText: { fontSize: 12, color: '#666' },
  subtitle: { color: '#888', marginBottom: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 12, borderRadius: 8, marginBottom: 20 },
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10, marginBottom: 10 },
  tableRow: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f9f9f9', alignItems: 'center' },
  uploadIconBox: { borderWidth: 1, borderColor: '#E0E0E0', padding: 12, borderRadius: 8 },
});