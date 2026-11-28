import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ScreenWrapper, Header, PrimaryButton } from '../components/UI';
import { Icon } from '../components/Icons';
import { getInbox, Invitation, respondInvitation, SurveyMaster, getMySurveys, getSurvey, SurveyQuestion } from '../services/api';

export const EngageScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('Communities');
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [joined, setJoined] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => { setLoading(true); try { const data = await getInbox(); setInvites(data.invites); setJoined(data.joined); setError(''); } catch (e) { setError(e instanceof Error ? e.message : 'Could not load memberships.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const act = async (invite: Invitation, action: 'Accepted' | 'Rejected') => { try { await respondInvitation(invite._id, invite.communityId, action); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not update invitation.'); } };
  return <ScreenWrapper><Header title="Your Communities" /><Text style={styles.subtitle}>Engage with your communities on WeHum</Text>
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}><TouchableOpacity onPress={() => setActiveTab('Communities')} style={[styles.tabBtn, activeTab === 'Communities' && styles.tabActive]}><Text style={[styles.tabText, activeTab === 'Communities' && styles.tabTextActive]}>Communities</Text></TouchableOpacity><TouchableOpacity onPress={() => setActiveTab('Invitations')} style={[styles.tabBtn, activeTab === 'Invitations' && styles.tabActive]}><Text style={[styles.tabText, activeTab === 'Invitations' && styles.tabTextActive]}>Invitations</Text></TouchableOpacity></View>
    {error ? <Text style={{ color: '#b00020' }}>{error}</Text> : null}{loading ? <ActivityIndicator /> : null}
    {activeTab === 'Communities' ? <ScrollView showsVerticalScrollIndicator={false}><Text style={styles.sectionTitle}>Communities Joined</Text>{joined.map(item => <TouchableOpacity key={item._id} style={styles.communityRow} onPress={() => navigation.navigate('CommunityDetail', { communityId: item.communityId })}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#ddd', marginRight: 10 }} /><Text style={{ flex: 1 }}>{item.communityTitle}</Text><Text style={{ color: '#888', fontSize: 12 }}>Open {'>'}</Text></TouchableOpacity>)}{!loading && !joined.length ? <Text style={{ color: '#888' }}>You haven’t joined any communities yet.</Text> : null}</ScrollView> : <ScrollView showsVerticalScrollIndicator={false}><Text style={styles.sectionTitle}>Pending Invitations</Text>{invites.map(invite => <View key={invite._id} style={styles.inviteRow}><Text style={{ flex: 1 }}>{invite.communityTitle}</Text><TouchableOpacity style={styles.acceptBtn} onPress={() => act(invite, 'Accepted')}><Text style={{ fontSize: 12 }}>Accept</Text></TouchableOpacity><TouchableOpacity style={{ marginLeft: 10 }} onPress={() => act(invite, 'Rejected')}><Text>×</Text></TouchableOpacity></View>)}{!loading && !invites.length ? <Text style={{ color: '#888' }}>No pending invitations.</Text> : null}</ScrollView>}
  </ScreenWrapper>;
};

export const SurveyIntroScreen = ({ navigation, route }: any) => {
  const survey: SurveyMaster | undefined = route.params?.survey;
  return <ScreenWrapper><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><Icon name="graduation_cap" size={80} /><Text style={styles.surveyTitle}>{survey?.surveyName ?? 'Survey'}</Text><Text style={styles.surveyDesc}>{survey?.description ?? 'Survey information from WeHum.'}</Text><PrimaryButton title="View Questions" onPress={() => navigation.navigate('SurveyQuestions', { survey })} style={{ width: '100%', marginTop: 30 }} /></View></ScreenWrapper>;
};

export const SurveyQuestionsScreen = ({ navigation, route }: any) => {
  const survey: SurveyMaster | undefined = route.params?.survey;
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { if (!survey?.surveyId) { setError('No survey selected.'); setLoading(false); return; } getSurvey(survey.surveyId).then(rows => { const byId = new Map(rows.map(q => [q.quesId, q])); const ordered = (survey.indexes ?? []).map(id => byId.get(id)).filter((q): q is SurveyQuestion => Boolean(q)); setQuestions(ordered.length ? ordered : rows); }).catch(e => setError(e.message)).finally(() => setLoading(false)); }, [survey?.surveyId]);
  const question = questions[index];
  return <ScreenWrapper><View style={{ alignItems: 'center', marginTop: 30 }}><Icon name="graduation_cap" size={60} /><Text style={styles.surveyTitle}>{survey?.surveyName ?? 'Survey'}</Text></View>{loading ? <ActivityIndicator /> : error ? <Text style={{ color: '#b00020', marginTop: 20 }}>{error}</Text> : !question ? <Text style={{ textAlign: 'center', marginTop: 30 }}>This survey has no questions.</Text> : <><Text style={{ fontWeight: 'bold', marginVertical: 20 }}>{question.title}</Text>{(question.options?.row ?? []).map(opt => <View key={opt.optid} style={styles.optionBtn}><Text>{opt.text}</Text></View>)}<Text style={{ color: '#888' }}>Response submission is not currently supported by the backend.</Text></>}
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 'auto', marginBottom: 20 }}><TouchableOpacity style={styles.navBtn} onPress={() => index > 0 ? setIndex(index - 1) : navigation.goBack()}><Text>{'<'}</Text></TouchableOpacity><TouchableOpacity style={[styles.navBtn, { backgroundColor: '#000', flex: 1, marginLeft: 10 }]} onPress={() => index < questions.length - 1 ? setIndex(index + 1) : navigation.goBack()}><Text style={{ color: '#fff', textAlign: 'center' }}>{index >= questions.length - 1 ? 'Close' : 'Next'}</Text></TouchableOpacity></View>
  </ScreenWrapper>;
};

const styles = StyleSheet.create({ subtitle: { color: '#888', marginBottom: 20 }, tabBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#F0F0F0' }, tabActive: { backgroundColor: '#000' }, tabText: { color: '#000', fontSize: 14 }, tabTextActive: { color: '#fff', fontWeight: 'bold' }, sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 }, inviteRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', padding: 15, borderRadius: 10, marginBottom: 10 }, acceptBtn: { backgroundColor: '#E0E0E0', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 }, communityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }, surveyTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginTop: 15, paddingHorizontal: 20 }, surveyDesc: { textAlign: 'center', color: '#888', marginTop: 15, paddingHorizontal: 30, lineHeight: 22 }, optionBtn: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 12, padding: 15, marginBottom: 12 }, navBtn: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' } });
