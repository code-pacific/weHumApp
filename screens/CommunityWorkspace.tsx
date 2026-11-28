import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenWrapper, Header } from '../components/UI';
import { Icon } from '../components/Icons';
import { ApiCommunity, CommunityUpdate, getCommunity, getCommunityInvitations, getCommunitySurveys, getCommunityUpdates, getInbox, getStoredUser, likeCommunityUpdate, requestToJoin, respondCommunityInvitation, sendCommunityUpdate, SurveyMaster } from '../services/api';

export function CommunityUpdatesScreen({ navigation, route }: any) {
  const { communityId, communityTitle } = route.params ?? {};
  const [community, setCommunity] = useState<ApiCommunity | null>(null);
  const [messages, setMessages] = useState<CommunityUpdate[]>([]);
  const [userId, setUserId] = useState('');
  const [canPost, setCanPost] = useState(false);
  const [joinStatus, setJoinStatus] = useState<'none' | 'requested' | 'invited' | 'joined'>('none');
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const load = useCallback(async (initial = false) => {
    if (!communityId) { setError('Community not specified.'); setLoading(false); return; }
    if (initial) setLoading(true);
    try {
      if (initial) {
        const [group, user] = await Promise.all([getCommunity(communityId), getStoredUser()]);
        if (!group) throw new Error('Community not found.');
        const id = String(user?._id ?? '');
        const localOwner = String(group.createdBy?.id ?? '') === id || Boolean(user?.email && group.createdBy?.email?.toLowerCase() === user.email.toLowerCase());
        const owner = group.permissions?.isOwner ?? localOwner;
        const permissionToPost = group.permissions?.canPost ?? owner;
        setCommunity(group); setUserId(id); setCanPost(permissionToPost); setJoinStatus(permissionToPost ? 'joined' : 'none');

        const [updatesResult, inboxResult] = await Promise.allSettled([getCommunityUpdates(communityId), getInbox()]);
        if (updatesResult.status === 'rejected') throw updatesResult.reason;
        setMessages(updatesResult.value);
        if (!permissionToPost && inboxResult.status === 'fulfilled') {
          const inbox = inboxResult.value;
          const member = inbox.joined.some(item => String(item.communityId) === String(communityId));
          const requested = inbox.requests.some(item => String(item.communityId) === String(communityId));
          const invited = inbox.invites.some(item => String(item.communityId) === String(communityId));
          setCanPost(member); setJoinStatus(member ? 'joined' : requested ? 'requested' : invited ? 'invited' : 'none');
        }
      } else {
        setMessages(await getCommunityUpdates(communityId));
      }
      setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load updates.'); }
    finally { if (initial) setLoading(false); }
  }, [communityId]);
  useFocusEffect(useCallback(() => { load(true); const timer = setInterval(() => { load(false); }, 15000); return () => clearInterval(timer); }, [load]));
  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true); setError('');
    try { const sent = await sendCommunityUpdate(communityId, text); setMessages(prev => [...prev, sent]); setDraft(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not send your update.'); }
    finally { setSending(false); }
  };
  const join = async () => {
    try { setError(''); await requestToJoin(communityId); await load(true); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not join this community.'); }
  };
  const toggleLike = async (item: CommunityUpdate) => {
    try { const updated = await likeCommunityUpdate(item._id); setMessages(prev => prev.map(message => message._id === updated._id ? updated : message)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not react to this update.'); }
  };
  return <ScreenWrapper style={styles.updatesScreen}>
    <View style={styles.crumb}><TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.back}>‹</Text></TouchableOpacity><Text style={styles.crumbText}>Build / {communityTitle ?? community?.title ?? 'Community'}</Text></View>
    <Header title="Updates" />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={88}>
      {loading ? <ActivityIndicator style={{ marginTop: 24 }} /> : null}
      {error ? <TouchableOpacity accessibilityRole="button" onPress={() => load(true)}><Text style={styles.error}>{error}  ·  Tap to retry</Text></TouchableOpacity> : null}
      <ScrollView contentContainerStyle={styles.messageList} keyboardShouldPersistTaps="handled" onContentSizeChange={(_, height) => { if (height > 0) scrollRef.current?.scrollToEnd({ animated: true }); }} ref={scrollRef}>
        {!loading && messages.length === 0 ? <Text style={styles.empty}>No updates yet. Start the conversation.</Text> : null}
        {messages.map(item => {
          const mine = item.senderId === userId;
          const liked = (item.likes ?? []).includes(userId);
          return <View key={item._id} style={[styles.messageGroup, mine && styles.myMessageGroup]}>
            {!mine ? <Text style={styles.sender}>{item.senderName}</Text> : null}
            <View style={[styles.bubble, mine && styles.myBubble]}><Text style={styles.messageText}>{item.text}</Text></View>
            <View style={[styles.messageMeta, mine && { justifyContent: 'flex-end' }]}><Text style={styles.time}>{new Date(item.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel={liked ? 'Unlike update' : 'Like update'} style={styles.likeButton} onPress={() => toggleLike(item)}><Icon name="heart" size={16} color={liked ? '#e33' : '#777'} /><Text style={{ color: liked ? '#e33' : '#777', marginLeft: 4 }}>{item.likes?.length ?? 0}</Text></TouchableOpacity></View>
          </View>;
        })}
      </ScrollView>
      {canPost ? <View style={styles.composer}><TextInput value={draft} onChangeText={setDraft} placeholder="Please type your message here..." multiline maxLength={5000} style={styles.input} onSubmitEditing={send} /><TouchableOpacity accessibilityRole="button" accessibilityLabel="Send update" disabled={!draft.trim() || sending} onPress={send} style={styles.sendButton}><Icon name="send" size={22} color={draft.trim() ? '#000' : '#aaa'} /></TouchableOpacity></View> : <View style={styles.joinNotice}>{joinStatus === 'requested' ? <Text style={styles.joinNoticeText}>Your request to join is waiting for approval.</Text> : joinStatus === 'invited' ? <Text style={styles.joinNoticeText}>Accept your community invitation to post updates.</Text> : <><Text style={styles.joinNoticeText}>Join this community to post updates.</Text><TouchableOpacity style={styles.joinButton} onPress={join}><Text style={styles.joinButtonText}>Join community</Text></TouchableOpacity></>}</View>}
    </KeyboardAvoidingView>
  </ScreenWrapper>;
}

export function CommunitySurveysScreen({ navigation, route }: any) {
  const { communityId, communityTitle } = route.params ?? {};
  const [surveys, setSurveys] = useState<SurveyMaster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => { setLoading(true); getCommunitySurveys(communityId).then(setSurveys).catch(e => setError(e.message)).finally(() => setLoading(false)); }, [communityId]));
  return <ScreenWrapper><Header title="Surveys" showBack onBack={() => navigation.goBack()} /><Text style={styles.listSubtitle}>{communityTitle}</Text>{loading ? <ActivityIndicator /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}<ScrollView>{surveys.map(survey => <TouchableOpacity key={survey.surveyId} style={styles.surveyCard} onPress={() => navigation.navigate('SurveyIntro', { survey })}><Text style={styles.surveyName}>{survey.surveyName}</Text><Text style={styles.surveyDescription}>{survey.description || 'Open survey'}</Text><Text style={styles.openSurvey}>View survey ›</Text></TouchableOpacity>)}{!loading && !surveys.length && !error ? <Text style={styles.empty}>No surveys have been published to this community.</Text> : null}</ScrollView></ScreenWrapper>;
}

export function CommunityInvitationsScreen({ navigation, route }: any) {
  const { communityId, communityTitle } = route.params ?? {};
  const [invites, setInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(() => { setLoading(true); getCommunityInvitations(communityId).then(setInvites).catch(e => setError(e.message)).finally(() => setLoading(false)); }, [communityId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const act = async (invite: any, action: 'Accepted' | 'Rejected') => { try { await respondCommunityInvitation(communityId, invite._id, action); load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update invitation.'); } };
  return <ScreenWrapper><Header title="Invitations" showBack onBack={() => navigation.goBack()} /><Text style={styles.listSubtitle}>{communityTitle}</Text>{loading ? <ActivityIndicator /> : null}{error ? <Text style={styles.error}>{error}</Text> : null}<ScrollView>{invites.map(invite => <View key={invite._id} style={styles.inviteCard}><Text style={styles.surveyName}>{invite.memberEmail}</Text><Text style={styles.surveyDescription}>{invite.status === 'Requested' ? 'Request to join' : 'Invitation sent'} · {invite.status}</Text>{invite.status === 'Requested' ? <View style={styles.inviteActions}><TouchableOpacity onPress={() => act(invite, 'Rejected')}><Text style={{ color: '#777' }}>Decline</Text></TouchableOpacity><TouchableOpacity style={styles.acceptButton} onPress={() => act(invite, 'Accepted')}><Text style={{ color: '#fff', fontWeight: '600' }}>Accept</Text></TouchableOpacity></View> : null}</View>)}{!loading && !invites.length ? <Text style={styles.empty}>No pending invitations or join requests.</Text> : null}</ScrollView></ScreenWrapper>;
}

const styles = StyleSheet.create({
  updatesScreen: { backgroundColor: '#f3f3f3' }, crumb: { height: 34, flexDirection: 'row', alignItems: 'center', gap: 10 }, back: { color: '#777', fontSize: 30, lineHeight: 32 }, crumbText: { color: '#777', fontWeight: '600', fontSize: 12 },
  messageList: { paddingVertical: 18, gap: 18 }, messageGroup: { maxWidth: '90%', alignSelf: 'flex-start' }, myMessageGroup: { alignSelf: 'flex-end' }, sender: { color: '#777', fontSize: 12, marginLeft: 12, marginBottom: 4 }, bubble: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 16, borderRadius: 18, borderBottomLeftRadius: 4 }, myBubble: { backgroundColor: '#e8e8e8', borderBottomLeftRadius: 18, borderBottomRightRadius: 4 }, messageText: { color: '#222', fontSize: 15, lineHeight: 22 }, messageMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, paddingHorizontal: 4 }, time: { color: '#999', fontSize: 10 }, likeButton: { backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 8, paddingVertical: 3, flexDirection: 'row', alignItems: 'center' }, composer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderColor: '#e5e5e5', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, marginTop: 'auto', marginBottom: 8 }, input: { flex: 1, maxHeight: 100, paddingVertical: 11, fontSize: 13 }, sendButton: { paddingHorizontal: 8, paddingVertical: 5 }, joinNotice: { backgroundColor: '#fff', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 'auto', marginBottom: 8 }, joinNoticeText: { color: '#666', textAlign: 'center' }, joinButton: { marginTop: 10, backgroundColor: '#111', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 }, joinButtonText: { color: '#fff', fontWeight: '600' }, error: { color: '#a22', padding: 8, fontSize: 12 }, empty: { color: '#888', textAlign: 'center', marginTop: 40, paddingHorizontal: 24 },
  listSubtitle: { color: '#888', marginBottom: 18 }, surveyCard: { borderWidth: 1, borderColor: '#eee', padding: 16, borderRadius: 12, marginBottom: 12 }, surveyName: { fontWeight: '700', fontSize: 15, color: '#222' }, surveyDescription: { color: '#777', fontSize: 13, marginTop: 6 }, openSurvey: { marginTop: 12, fontWeight: '600' }, inviteCard: { borderWidth: 1, borderColor: '#eee', padding: 16, borderRadius: 12, marginBottom: 12 }, inviteActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 22, marginTop: 16 }, acceptButton: { backgroundColor: '#111', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 9 },
});
