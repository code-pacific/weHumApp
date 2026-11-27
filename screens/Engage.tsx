import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ScreenWrapper, Header, PrimaryButton } from '../components/UI';
import { Icon } from '../components/Icons';
import { amuSurvey } from '../data/surveys';

export const EngageScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState('Communities');

  return (
    <ScreenWrapper>
      <Header title="Your Communities" />
      <Text style={styles.subtitle}>Engage with your communities on WeHum</Text>
      
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
        <TouchableOpacity onPress={() => setActiveTab('Communities')} style={[styles.tabBtn, activeTab === 'Communities' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'Communities' && styles.tabTextActive]}>Communities</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('Invitations')} style={[styles.tabBtn, activeTab === 'Invitations' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'Invitations' && styles.tabTextActive]}>Invitations</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'Communities' ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Invitations</Text>
          {['Reader\'s Hub', 'Himalayan Explorers'].map((item, i) => (
            <View key={i} style={styles.inviteRow}>
              <Text style={{ flex: 1 }}>{item}</Text>
              <TouchableOpacity style={styles.acceptBtn}><Text style={{ fontSize: 12 }}>Accept</Text></TouchableOpacity>
              <TouchableOpacity style={{ marginLeft: 10 }}><Text>✕</Text></TouchableOpacity>
            </View>
          ))}

          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Communities Joined</Text>
          {['AMU Alumni Connect', 'Travel & Eat', 'Saja Community'].map((item, i) => (
            <TouchableOpacity key={i} style={styles.communityRow} onPress={() => navigation.navigate('CommunityDetail')}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#ddd', marginRight: 10 }} />
              <Text style={{ flex: 1 }}>{item}</Text>
              <Text style={{ color: '#888', fontSize: 12 }}>Updates {'>'}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <Text style={{ textAlign: 'center', marginTop: 50, color: '#888' }}>No pending invitations.</Text>
      )}
    </ScreenWrapper>
  );
};

export const SurveyIntroScreen = ({ navigation }: any) => (
  <ScreenWrapper>
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Icon name="graduation_cap" size={80} />
      <Text style={styles.surveyTitle}>{amuSurvey.title}</Text>
      <Text style={styles.surveyDesc}>{amuSurvey.description}</Text>
      <PrimaryButton title="Start" onPress={() => navigation.navigate('SurveyQuestions')} style={{ width: '100%', marginTop: 30 }} />
    </View>
  </ScreenWrapper>
);

export const SurveyQuestionsScreen = ({ navigation }: any) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});

  const question = amuSurvey.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === amuSurvey.questions.length - 1;

  const handleSelect = (option: string) => {
    setAnswers({ ...answers, [question.id]: option });
  };

  const handleNext = () => {
    if (isLastQuestion) {
      console.log('Survey Submitted:', answers);
      navigation.goBack(); // Or navigate to a success screen
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  return (
    <ScreenWrapper>
      <View style={{ alignItems: 'center', marginTop: 40 }}>
        <Icon name="graduation_cap" size={60} />
        <Text style={styles.surveyTitle}>{amuSurvey.title}</Text>
      </View>
      
      <Text style={{ fontSize: 14, fontWeight: 'bold', marginVertical: 20 }}>{question.text}</Text>
      
      {question.options.map((opt, i) => (
        <TouchableOpacity 
          key={i} 
          style={[styles.optionBtn, answers[question.id] === opt && styles.optionSelected]} 
          onPress={() => handleSelect(opt)}
        >
          <Text style={{ textAlign: 'center', color: answers[question.id] === opt ? '#fff' : '#000' }}>{opt}</Text>
        </TouchableOpacity>
      ))}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 'auto', marginBottom: 20 }}>
        <TouchableOpacity 
          style={styles.navBtn} 
          onPress={() => currentQuestionIndex > 0 ? setCurrentQuestionIndex(prev => prev - 1) : navigation.goBack()}
        >
          <Text>{'<'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navBtn, { backgroundColor: '#000', flex: 1, marginLeft: 10 }]} 
          onPress={handleNext}
        >
          <Text style={{ color: '#fff', textAlign: 'center' }}>{isLastQuestion ? 'Submit' : 'Next'}</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  subtitle: { color: '#888', marginBottom: 20 },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#F0F0F0' },
  tabActive: { backgroundColor: '#000' },
  tabText: { color: '#000', fontSize: 14 },
  tabTextActive: { color: '#fff', fontWeight: 'bold' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  inviteRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9F9F9', padding: 15, borderRadius: 10, marginBottom: 10 },
  acceptBtn: { backgroundColor: '#E0E0E0', paddingHorizontal: 15, paddingVertical: 5, borderRadius: 15 },
  communityRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  surveyTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginTop: 15, paddingHorizontal: 20 },
  surveyDesc: { textAlign: 'center', color: '#888', marginTop: 15, paddingHorizontal: 30, lineHeight: 22 },
  optionBtn: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 25, paddingVertical: 15, marginBottom: 15, paddingHorizontal: 10 },
  optionSelected: { backgroundColor: '#000', borderColor: '#000' },
  navBtn: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' }
});