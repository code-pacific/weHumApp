import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Image, Alert, TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ScreenWrapper, PrimaryButton, CustomInput, Header } from '../components/UI';
import { Icon } from '../components/Icons';
import { useApp } from '../context/AppContext';
import { ApiCommunity, getOwnedCommunities, inviteMember, updateCommunity } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export const CreateCommunityScreen = ({ navigation }: any) => {
  const [title, setTitle] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [location, setLocation] = useState('');
  const [tagText, setTagText] = useState('');
  const [busy, setBusy] = useState(false);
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

  const handleCreate = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Required fields', 'Enter a community title and description.');
      return;
    }
    setBusy(true);
    try {
      const tags = tagText.trim() ? tagText.split(',').map(name => ({ id: name.trim().toLowerCase().replace(/\s+/g, '-'), name: name.trim() })).filter(tag => tag.name).slice(0, 5) : [];
      await createCommunity({ title: title.trim(), description: description.trim(), type: isPrivate ? 'private' : 'public', location: location.trim(), tags, imageUri: image ?? undefined });
      Alert.alert('Success', 'Community created.');
      setTitle(''); setDescription(''); setImage(null); setTagText('');
      const routeNames = navigation.getState?.().routeNames ?? [];
      if (routeNames.includes('ManageCommunities')) navigation.navigate('ManageCommunities');
      else navigation.navigate('Build', { screen: 'ManageCommunities' });
    } catch (error) { Alert.alert('Could not create community', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <ScreenWrapper>
      <Header title="Create Your Community" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <CustomInput placeholder="Title" value={title} onChangeText={setTitle} />
        <CustomInput placeholder="Add Description" value={description} onChangeText={setDescription} />
        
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
          <Switch value={isPrivate} onValueChange={setIsPrivate} />
        </View>

        <Text style={styles.label}>Add community members location</Text>
        <View style={styles.locRow}><Text>Everywhere</Text></View>
        
        <CustomInput placeholder="Choose Locations" value={location} onChangeText={setLocation} />
        <CustomInput placeholder="Add tags (comma separated, up to 5)" value={tagText} onChangeText={setTagText} />

        <Text style={styles.label}>You can add maximum 5 tags</Text>
        <View style={styles.tagsRow}>
          {['Social Cause', 'Philosophy', 'Mental Health'].map(tag => (
            <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
          ))}
        </View>

        <PrimaryButton title={busy ? 'Creating…' : 'Create'} onPress={handleCreate} style={{ marginTop: 20, marginBottom: 40, opacity: busy ? 0.7 : 1 }} />
      </ScrollView>
    </ScreenWrapper>
  );
};

export const ManageCommunitiesScreen = ({ navigation }: any) => {
  const { refreshCommunities, loadingCommunities } = useApp();
  const [error, setError] = useState('');
  const [owned, setOwned] = useState<import('../services/api').ApiCommunity[]>([]);
  useFocusEffect(React.useCallback(() => {
    let active = true;
    refreshCommunities().catch(err => { if (active) setError(err.message); });
    getOwnedCommunities().then(rows => { if (active) { setOwned(rows); setError(''); } }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [refreshCommunities]));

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

      {error ? <Text style={{ color: '#b00020' }}>{error}</Text> : null}
      {loadingCommunities ? <Text>Loading your communities…</Text> : null}
      {owned.map((item) => (
        <View key={item._id} style={styles.tableRow}>
          <TouchableOpacity style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }} onPress={() => navigation.navigate('CommunityWorkspace', { communityId: item._id, communityTitle: item.title })}>
            <Text style={{ flex: 2, color: '#222' }}>{item.title}</Text>
            <Text style={{ flex: 1, color: '#666' }}>{item.membersCount ?? 0}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('InviteMembers', { communityId: item._id, communityTitle: item.title })}>
            <Icon name="share" size={18} />
          </TouchableOpacity>
        </View>
      ))}
      {!loadingCommunities && !owned.length && !error ? <Text style={{ color: '#888' }}>You haven’t created any communities yet.</Text> : null}

      <PrimaryButton title="Create Community" style={{ marginTop: 'auto', marginBottom: 20 }} onPress={() => navigation.navigate('CreateCommunity')} />
    </ScreenWrapper>
  );
};

export const CommunityWorkspaceScreen = ({ navigation, route }: any) => {
  const { communityId, communityTitle } = route.params ?? {};
  const entries = [
    { title: 'Surveys', subtitle: 'Browse this community’s surveys', screen: 'CommunitySurveys', icon: '▤' },
    { title: 'Updates', subtitle: 'Community posts and conversation', screen: 'CommunityUpdates', icon: '✎' },
    { title: 'Manage', subtitle: 'Community details and member tools', screen: 'CommunityManage', icon: '⚙' },
    { title: 'Invitations', subtitle: 'Review invitations for this community', screen: 'CommunityInvitations', icon: '♧' },
  ];
  return <ScreenWrapper>
    <Header title={communityTitle ?? 'Community'} showBack onBack={() => navigation.goBack()} />
    <Text style={styles.subtitle}>Your community workspace</Text>
    {entries.map(item => <TouchableOpacity key={item.screen} style={styles.workspaceCard} onPress={() => navigation.navigate(item.screen, { communityId, communityTitle })}>
      <Text style={styles.workspaceIcon}>{item.icon}</Text><View style={{ flex: 1 }}><Text style={styles.workspaceTitle}>{item.title}</Text><Text style={styles.workspaceSubtitle}>{item.subtitle}</Text></View><Text style={{ color: '#999', fontSize: 22 }}>›</Text>
    </TouchableOpacity>)}
  </ScreenWrapper>;
};

export const CommunityManageScreen = ({ navigation, route }: any) => {
  const { communityId, communityTitle } = route.params ?? {};
  const [community, setCommunity] = useState<ApiCommunity | null>(null);
  const [title, setTitle] = useState(communityTitle ?? '');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useFocusEffect(React.useCallback(() => {
    let active = true;
    import('../services/api').then(({ getCommunity }) => getCommunity(communityId)).then(row => {
      if (!active || !row) return;
      setCommunity(row); setTitle(row.title); setDescription(row.description ?? ''); setLocation(row.location ?? '');
    }).catch(e => { if (active) setError(e instanceof Error ? e.message : 'Could not load community.'); });
    return () => { active = false; };
  }, [communityId]));
  const save = async () => {
    setBusy(true); setError('');
    try {
      const updated = await updateCommunity(communityId, { title: title.trim(), description: description.trim(), location: location.trim(), tags: community?.tags ?? [] });
      setCommunity(updated); Alert.alert('Community updated', 'Your community details have been saved.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save community details.'); }
    finally { setBusy(false); }
  };
  return <ScreenWrapper>
    <Header title="Manage Community" showBack onBack={() => navigation.goBack()} />
    <View style={{ marginTop: 16, padding: 18, backgroundColor: '#f5f5f5', borderRadius: 14 }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12 }}>Community details</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="Community name" style={styles.manageInput} />
      <TextInput value={description} onChangeText={setDescription} placeholder="Description" multiline style={[styles.manageInput, { minHeight: 90 }]} />
      <TextInput value={location} onChangeText={setLocation} placeholder="Location" style={styles.manageInput} />
    </View>
    {error ? <Text style={{ color: '#b00020', marginTop: 10 }}>{error}</Text> : null}
    <PrimaryButton title={busy ? 'Saving…' : 'Save details'} onPress={save} style={{ marginTop: 16 }} />
    <PrimaryButton title="Invite a member" onPress={() => navigation.navigate('InviteMembers', { communityId, communityTitle: title })} style={{ marginTop: 10 }} />
    <PrimaryButton title="View updates" onPress={() => navigation.navigate('CommunityUpdates', { communityId, communityTitle })} style={{ marginTop: 8, backgroundColor: '#555' }} />
  </ScreenWrapper>;
};

export const InviteMembersScreen = ({ navigation, route }: any) => {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const communityId = route.params?.communityId;
    if (!communityId || !email.includes('@')) { Alert.alert('Enter a valid email', 'Please enter the member’s email address.'); return; }
    setBusy(true);
    try {
      const result = await inviteMember(communityId, route.params.communityTitle, email.trim());
      Alert.alert(result.emailSent ? 'Invitation sent' : 'Invitation saved', result.message);
      setEmail('');
    }
    catch (error) { Alert.alert('Invitation failed', error instanceof Error ? error.message : 'Please try again.'); }
    finally { setBusy(false); }
  };
  return (
  <ScreenWrapper>
    <Header title="Invite Members" showBack onBack={() => navigation.goBack()} />
    <View style={{ marginTop: 20 }}>
      <CustomInput placeholder="Enter email id" value={email} onChangeText={setEmail} />
    </View>
    
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Icon name="bee_hive" size={200} />
    </View>

    <PrimaryButton title={busy ? 'Sending…' : 'Send Invite'} style={{ marginBottom: 20 }} onPress={send} />
  </ScreenWrapper>
  );
};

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
  workspaceCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#eee', borderRadius: 14, backgroundColor: '#fff' },
  manageInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10, backgroundColor: '#fff', color: '#222' },
  workspaceIcon: { width: 36, textAlign: 'center', fontSize: 22, color: '#333' },
  workspaceTitle: { fontWeight: '700', fontSize: 16 },
  workspaceSubtitle: { color: '#888', marginTop: 4, fontSize: 12 },
});
