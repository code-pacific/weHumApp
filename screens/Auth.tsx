import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ScreenWrapper, PrimaryButton, CustomInput } from '../components/UI';
import { Icon } from '../components/Icons';
import { signup } from '../services/api';

export const SignupScreen = ({ navigation, onLogin }: any) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    if (!username || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const result = await signup({ username: username.trim(), email: email.trim(), password });
      if (result.accessToken) onLogin?.(result.accessToken);
      else navigation.navigate('AuthPending');
    }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to create account.'); }
    finally { setSubmitting(false); }
  };

  return (
    <ScreenWrapper>
      <View style={styles.center}>
        <Icon name="logo" size={160} />
        {/* <Text style={styles.subtitle}>Let's build together</Text> */}
      </View>
      <View style={{ marginTop: 40 }}>
        <CustomInput placeholder="Username" value={username} onChangeText={setUsername} />
        <CustomInput placeholder="Email ID" value={email} onChangeText={setEmail} />
        <CustomInput placeholder="Password" secureTextEntry={!showPassword} value={password} onChangeText={setPassword} onIconPress={() => setShowPassword(value => !value)} icon={<Icon name={showPassword ? 'eye_off' : 'eye'} />} />
        {error ? <Text style={{ color: 'red', marginBottom: 10 }}>{error}</Text> : null}
        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkContainer}>
          <Text style={styles.linkText}>Already have an account? <Text style={styles.linkBold}>Login</Text></Text>
        </TouchableOpacity>
        <PrimaryButton title={submitting ? 'Creating account…' : 'Sign Up'} onPress={handleSignup} style={{ marginTop: 30, opacity: submitting ? 0.7 : 1 }} />
      </View>
    </ScreenWrapper>
  );
};

export const LoginScreen = ({ navigation, onLogin }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onLogin(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.center}>
        <Icon name="logo" size={160} />
        {/* <Text style={styles.subtitle}>Let's build together</Text> */}
      </View>
      <View style={{ marginTop: 40 }}>
        <CustomInput placeholder="Email ID" value={email} onChangeText={setEmail} />
        <CustomInput placeholder="Password" secureTextEntry={!showPassword} value={password} onChangeText={setPassword} onIconPress={() => setShowPassword(value => !value)} icon={<Icon name={showPassword ? 'eye_off' : 'eye'} />} />
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={styles.linkContainer}>
          <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Create Account</Text></Text>
        </TouchableOpacity>
        <PrimaryButton title={submitting ? 'Logging in…' : 'Login'} onPress={submit} style={{ marginTop: 30, opacity: submitting ? 0.7 : 1 }} />
        {submitting ? <ActivityIndicator accessibilityLabel="Logging in" /> : null}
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
  pendingText: { textAlign: 'center', color: '#666', fontSize: 14, paddingHorizontal: 20, lineHeight: 22 },
  error: { color: '#b00020', marginBottom: 10, textAlign: 'center' },
});
