import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { ScreenWrapper, Header, PrimaryButton } from '../components/UI';
import { Icon } from '../components/Icons';
import { Toast } from '../components/Toast';
import { ApiCommunity, getCommunity, getInbox, requestToJoin, searchCommunities } from '../services/api';

export const ExploreScreen = ({ navigation }: any) => {
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [query, setQuery] = useState('');
  const [communities, setCommunities] = useState<ApiCommunity[]>([]);
  const [joinedIds, setJoinedIds] = useState<Record<string, 'joined' | 'requested'>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const load = async (search = '') => {
    setLoading(true); setError('');
    try {
      const [found, inbox] = await Promise.all([searchCommunities(search), getInbox()]);
      setCommunities(found);
      const statuses: Record<string, 'joined' | 'requested'> = {};
      inbox.joined.forEach(item => { statuses[item.communityId] = 'joined'; });
      inbox.requests.forEach(item => { statuses[item.communityId] = 'requested'; });
      setJoinedIds(statuses);
    }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to load communities.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); return () => { if (searchTimer.current) clearTimeout(searchTimer.current); }; }, []);
  const handleJoin = async (community: ApiCommunity) => {
    try {
      await requestToJoin(community._id);
      setToastMsg(community.type === 'private' ? 'Join request sent.' : 'Joined successfully!');
      setJoinedIds(prev => ({ ...prev, [community._id]: community.type === 'private' ? 'requested' : 'joined' }));
      setShowToast(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not join this community.'); }
  };
  return <ScreenWrapper>
    <Header title="Explore Your Communities" />
    <Text style={styles.subtitle}>See communities from across the world!</Text>
    <View style={styles.searchBar}><Icon name="search" size={20} /><TextInput placeholder="Search Communities" value={query} onChangeText={value => { setQuery(value); if (searchTimer.current) clearTimeout(searchTimer.current); searchTimer.current = setTimeout(() => load(value), 300); }} style={{ flex: 1, marginLeft: 10 }} /></View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 15 }}><Text style={{ fontWeight: 'bold' }}>Explore Communities</Text><TouchableOpacity onPress={() => load()}><Text style={{ color: '#888' }}>See All</Text></TouchableOpacity></View>
    {loading ? <ActivityIndicator /> : null}
    {error ? <Text style={{ color: '#b00020' }}>{error}</Text> : null}
    <FlatList data={communities} keyExtractor={item => item._id} ListEmptyComponent={!loading ? <Text style={{ color: '#888', paddingVertical: 20 }}>No communities found.</Text> : undefined} renderItem={({ item }) => <TouchableOpacity style={styles.listItem} onPress={() => navigation.navigate('CommunityDetail', { communityId: item._id })}>
      <View style={{ flex: 1 }}><Text>{item.title}</Text><Text style={{ color: '#888', fontSize: 12 }}>{item.membersCount ?? 0} members · {item.type ?? 'public'}</Text></View>
      <TouchableOpacity disabled={Boolean(joinedIds[item._id])} style={[styles.smallButton, (item.type === 'private' || joinedIds[item._id]) && { backgroundColor: '#777' }]} onPress={() => handleJoin(item)}><Text style={styles.smallButtonText}>{joinedIds[item._id] === 'joined' ? 'Joined' : joinedIds[item._id] === 'requested' ? 'Requested' : item.type === 'private' ? 'Request' : 'Join'}</Text></TouchableOpacity>
    </TouchableOpacity>} />
    <Toast visible={showToast} message={toastMsg} onHide={() => setShowToast(false)} />
  </ScreenWrapper>;
};

export const CommunityDetailScreen = ({ navigation, route }: any) => {
  const [community, setCommunity] = useState<ApiCommunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const id = route.params?.communityId;
    if (!id) { setError('Community not specified.'); setLoading(false); return; }
    getCommunity(id).then(setCommunity).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, [route.params?.communityId]);
  return <ScreenWrapper>
    <Header title={community?.title ?? 'Community'} showBack onBack={() => navigation.goBack()} />
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}><View style={styles.pill}><Text>{community?.type ?? '—'}</Text></View><View style={styles.pill}><Text>{loading ? 'Loading' : 'Active'}</Text></View></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}><View style={styles.avatarPlaceholder} /><View style={{ marginLeft: 15, flex: 1 }}>
      <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>{community?.description ?? (error || 'Loading community…')}</Text>
      {community?.createdAt ? <Text style={{ color: '#888', fontSize: 12 }}>Created {new Date(community.createdAt).toLocaleDateString()}</Text> : null}
      <Text style={{ color: '#888', fontSize: 12 }}>{community?.membersCount ?? 0} Members</Text>
    </View></View>
    <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 10 }}>Surveys</Text>
    <Text style={{ color: '#888', marginBottom: 15 }}>Open the community workspace to browse surveys, updates, and member tools.</Text>
    <PrimaryButton title="Open community workspace" onPress={() => navigation.navigate('MainApp', { screen: 'Build', params: { screen: 'CommunityWorkspace', params: { communityId: community?._id, communityTitle: community?.title } } })} />
  </ScreenWrapper>;
};

const styles = StyleSheet.create({ subtitle: { color: '#888', marginBottom: 20 }, searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F5F5', padding: 12, borderRadius: 25, marginBottom: 15 }, listItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }, smallButton: { backgroundColor: '#000', paddingHorizontal: 15, paddingVertical: 6, borderRadius: 15 }, smallButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }, pill: { backgroundColor: '#E0E0E0', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 }, avatarPlaceholder: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#ddd' } });
