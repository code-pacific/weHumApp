import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScreenWrapper, PrimaryButton, CustomInput } from '../components/UI';
import { Icon } from '../components/Icons';

export const SignupScreen = ({ navigation }: any) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignup = () => {
    if (!username || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    navigation.navigate('AuthPending');
  };

  return (
    <ScreenWrapper>
      <View style={styles.center}>
        <Icon name="logo" size={100} />
        <Text style={styles.subtitle}>Let's build together</Text>
      </View>
      <View style={{ marginTop: 40 }}>
        <CustomInput placeholder="Username" value={username} onChangeText={setUsername} />
        <CustomInput placeholder="Email ID" value={email} onChangeText={setEmail} />
        <CustomInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} icon={<Icon name="eye" />} />
        {error ? <Text style={{ color: 'red', marginBottom: 10 }}>{error}</Text> : null}
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkContainer}>
          <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Login</Text></Text>
        </TouchableOpacity>
        <PrimaryButton title="Sign Up" onPress={handleSignup} style={{ marginTop: 30 }} />
      </View>
    </ScreenWrapper>
  );
};

export const LoginScreen = ({ navigation, onLogin }: any) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  return (
    <ScreenWrapper>
      <View style={styles.center}>
        <Icon name="logo" size={100} />
        <Text style={styles.subtitle}>Let's build together</Text>
      </View>
      <View style={{ marginTop: 40 }}>
        <CustomInput placeholder="Username" value={username} onChangeText={setUsername} />
        <CustomInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} icon={<Icon name="eye" />} />
        <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={styles.linkContainer}>
          <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Create Account</Text></Text>
        </TouchableOpacity>
        <PrimaryButton title="Login" onPress={onLogin} style={{ marginTop: 30 }} />
      </View>
    </ScreenWrapper>
  );
};

export const AuthPendingScreen = () => (
  <ScreenWrapper>
    <View style={styles.center}>
      <View style={{ marginBottom: 20 }}>
        <Icon name="bee_heart" size={150} />
      </View>
      <Text style={styles.pendingText}>
        Please check your email for the authentication link and follow the instructions to continue.
      </Text>
    </View>
  </ScreenWrapper>
);

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  subtitle: { color: '#888', marginTop: 5, fontSize: 12 },
  linkContainer: { alignItems: 'center', marginTop: 10 },
  linkText: { color: '#666', fontSize: 12 },
  linkBold: { fontWeight: 'bold', color: '#000' },
  pendingText: { textAlign: 'center', color: '#666', fontSize: 14, paddingHorizontal: 20, lineHeight: 22 }
});