import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { Header, PrimaryButton, ScreenWrapper } from '../components/UI';
import { ApiUser, getInbox, getStoredUser, Invitation, respondInvitation, updateProfile } from '../services/api';

export const ProfileScreen = ({ navigation, onLogout }: { navigation: any; onLogout: () => void }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  useFocusEffect(useCallback(() => { let active = true; getStoredUser().then(value => { if (active) setUser(value); }); return () => { active = false; }; }, []));
  const username = user?.username || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'WeHum member';
  return <ScreenWrapper>
    <Header title="Profile" />
    <ScrollView contentContainerStyle={styles.profileContent}>
      <View style={styles.profileHero}>
        {user?.avatar ? <Image source={{ uri: user.avatar }} style={styles.avatar} /> : <View style={styles.avatar}><Text style={styles.avatarLetter}>{username[0]?.toUpperCase() ?? 'W'}</Text></View>}
        <Text style={styles.name}>{username}</Text><Text style={styles.email}>{user?.email ?? ''}</Text>
      </View>
      <Text style={styles.sectionLabel}>ACCOUNT</Text>
      <ProfileLink title="Edit profile" detail="Name, username and bio" onPress={() => navigation.navigate('EditProfile')} />
      <ProfileLink title="Settings" detail="App preferences and privacy" onPress={() => navigation.navigate('ProfileSettings')} />
      <ProfileLink title="Notifications" detail="Invitations and community activity" onPress={() => navigation.navigate('ProfileNotifications')} />
      <PrimaryButton title="Log out" style={styles.logout} onPress={onLogout} />
    </ScrollView>
  </ScreenWrapper>;
};

function ProfileLink({ title, detail, onPress }: { title: string; detail: string; onPress: () => void }) {
  return <TouchableOpacity accessibilityRole="button" style={styles.link} onPress={onPress}><View style={{ flex: 1 }}><Text style={styles.linkTitle}>{title}</Text><Text style={styles.linkDetail}>{detail}</Text></View><Text style={styles.chevron}>›</Text></TouchableOpacity>;
}

export function EditProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [username, setUsername] = useState(''); const [firstName, setFirstName] = useState(''); const [lastName, setLastName] = useState(''); const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useFocusEffect(useCallback(() => { let active = true; getStoredUser().then(value => { if (!active || !value) return; setUser(value); setUsername(value.username ?? ''); setFirstName(value.firstName ?? ''); setLastName(value.lastName ?? ''); setBio(value.bio ?? ''); }); return () => { active = false; }; }, []));
  const save = async () => {
    setBusy(true); setError('');
    try { const updated = await updateProfile({ username: username.trim(), firstName: firstName.trim(), lastName: lastName.trim(), bio: bio.trim() }); setUser(updated); Alert.alert('Profile saved', 'Your profile has been updated.'); navigation.goBack(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save your profile.'); }
    finally { setBusy(false); }
  };
  return <ScreenWrapper><Header title="Edit profile" showBack onBack={() => navigation.goBack()} /><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
    <Text style={styles.fieldLabel}>Email</Text><Text style={styles.readOnly}>{user?.email ?? 'Loading account…'}</Text>
    <Text style={styles.fieldLabel}>Username</Text><TextInput value={username} onChangeText={setUsername} autoCapitalize="none" maxLength={30} style={styles.input} placeholder="Username" />
    <Text style={styles.fieldLabel}>First name</Text><TextInput value={firstName} onChangeText={setFirstName} maxLength={60} style={styles.input} placeholder="First name" />
    <Text style={styles.fieldLabel}>Last name</Text><TextInput value={lastName} onChangeText={setLastName} maxLength={60} style={styles.input} placeholder="Last name" />
    <Text style={styles.fieldLabel}>Bio</Text><TextInput value={bio} onChangeText={setBio} maxLength={280} multiline style={[styles.input, styles.bioInput]} placeholder="Tell your communities a little about yourself" />
    <Text style={styles.counter}>{bio.length}/280</Text>{error ? <Text style={styles.error}>{error}</Text> : null}
    <PrimaryButton title={busy ? 'Saving…' : 'Save profile'} onPress={save} />
  </ScrollView></ScreenWrapper>;
}

const settingKeys = ['wehum:settings:community-updates', 'wehum:settings:invitations', 'wehum:settings:product-news'];
export function ProfileSettingsScreen({ navigation }: any) {
  const [values, setValues] = useState([true, true, false]); const [loaded, setLoaded] = useState(false);
  useFocusEffect(useCallback(() => { let active = true; Promise.all(settingKeys.map(async key => (await SecureStore.getItemAsync(key)) !== 'false')).then(next => { if (active) { setValues(next); setLoaded(true); } }); return () => { active = false; }; }, []));
  const toggle = async (index: number, value: boolean) => { const next = values.map((current, i) => i === index ? value : current); setValues(next); await SecureStore.setItemAsync(settingKeys[index], String(value)); };
  return <ScreenWrapper><Header title="Settings" showBack onBack={() => navigation.goBack()} /><ScrollView contentContainerStyle={styles.form}>
    <Text style={styles.sectionLabel}>ACTIVITY PREFERENCES</Text>
    <Text style={styles.helper}>Choose which community activity you want highlighted in your notifications list.</Text>
    {['Community updates', 'Community invitations', 'WeHum news'].map((label, index) => <View key={label} style={styles.settingRow}><View style={{ flex: 1 }}><Text style={styles.linkTitle}>{label}</Text><Text style={styles.linkDetail}>{index === 0 ? 'Posts and conversations from your communities' : index === 1 ? 'Invitations and requests to join' : 'Occasional product announcements'}</Text></View><Switch value={values[index]} onValueChange={value => toggle(index, value)} disabled={!loaded} trackColor={{ false: '#ddd', true: '#222' }} /></View>)}
    <Text style={styles.sectionLabel}>ACCOUNT</Text><ProfileLink title="Edit profile" detail="Update your public profile information" onPress={() => navigation.navigate('EditProfile')} />
  </ScrollView></ScreenWrapper>;
}

export function ProfileNotificationsScreen({ navigation }: any) {
  const [invites, setInvites] = useState<Invitation[]>([]); const [requests, setRequests] = useState<Invitation[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const inbox = await getInbox(); setInvites(inbox.invites); setRequests(inbox.requests); } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load notifications.'); } finally { setLoading(false); } }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const respond = async (item: Invitation, action: 'Accepted' | 'Rejected') => { try { await respondInvitation(item._id, item.communityId, action); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update invitation.'); } };
  return <ScreenWrapper><Header title="Notifications" showBack onBack={() => navigation.goBack()} />
    {loading ? <ActivityIndicator style={{ marginTop: 28 }} /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}
    <ScrollView contentContainerStyle={styles.notificationList}>
      <Text style={styles.sectionLabel}>INVITATIONS</Text>
      {invites.map(item => <View key={item._id} style={styles.notificationCard}><Text style={styles.linkTitle}>You’re invited to {item.communityTitle}</Text><Text style={styles.linkDetail}>Join this community to see its updates and meet its members.</Text><View style={styles.actions}><TouchableOpacity onPress={() => respond(item, 'Rejected')}><Text style={styles.decline}>Decline</Text></TouchableOpacity><TouchableOpacity style={styles.accept} onPress={() => respond(item, 'Accepted')}><Text style={styles.acceptText}>Accept invitation</Text></TouchableOpacity></View></View>)}
      {!loading && !invites.length ? <Text style={styles.empty}>You’re all caught up on invitations.</Text> : null}
      {requests.length ? <><Text style={styles.sectionLabel}>JOIN REQUESTS</Text>{requests.map(item => <View key={item._id} style={styles.notificationCard}><Text style={styles.linkTitle}>Request pending</Text><Text style={styles.linkDetail}>Your request to join {item.communityTitle} is waiting for approval.</Text></View>)}</> : null}
      <TouchableOpacity style={styles.link} onPress={() => navigation.navigate('ProfileSettings')}><Text style={styles.linkTitle}>Notification preferences</Text><Text style={styles.chevron}>›</Text></TouchableOpacity>
    </ScrollView>
  </ScreenWrapper>;
}

const styles = StyleSheet.create({
  profileContent: { paddingBottom: 24 }, profileHero: { alignItems: 'center', paddingVertical: 28, marginBottom: 18 }, avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#ededed', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }, avatarLetter: { fontSize: 34, fontWeight: '700', color: '#555' }, name: { fontSize: 21, fontWeight: '700', color: '#111' }, email: { color: '#888', marginTop: 5 }, sectionLabel: { color: '#888', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginTop: 16, marginBottom: 8 }, link: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }, linkTitle: { fontSize: 15, color: '#222', fontWeight: '600' }, linkDetail: { fontSize: 12, color: '#888', marginTop: 5 }, chevron: { fontSize: 25, color: '#aaa', marginLeft: 12 }, logout: { marginTop: 28, backgroundColor: '#222' }, form: { paddingBottom: 24 }, fieldLabel: { fontSize: 13, color: '#555', fontWeight: '600', marginTop: 16, marginBottom: 7 }, readOnly: { paddingVertical: 12, color: '#888', borderBottomWidth: 1, borderBottomColor: '#eee' }, input: { borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 12, color: '#222', backgroundColor: '#fff' }, bioInput: { minHeight: 100, textAlignVertical: 'top' }, counter: { textAlign: 'right', color: '#999', fontSize: 11, marginTop: 5 }, error: { color: '#b00020', marginVertical: 10 }, helper: { color: '#777', lineHeight: 20, marginBottom: 8 }, settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', gap: 16 }, notificationList: { paddingBottom: 24 }, notificationCard: { padding: 16, borderWidth: 1, borderColor: '#eee', borderRadius: 12, marginVertical: 7 }, actions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 20, marginTop: 16 }, decline: { color: '#777' }, accept: { backgroundColor: '#111', paddingHorizontal: 15, paddingVertical: 9, borderRadius: 18 }, acceptText: { color: '#fff', fontWeight: '600', fontSize: 12 }, empty: { color: '#888', marginVertical: 20 },
});
