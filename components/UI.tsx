import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const PrimaryButton = ({ title, onPress, style }: { title: string, onPress?: () => void, style?: any }) => (
  <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
    <Text style={styles.buttonText}>{title}</Text>
  </TouchableOpacity>
);

export const CustomInput = ({ placeholder, secureTextEntry, value, onChangeText, icon, onIconPress, accessibilityLabel }: any) => (
  <View style={styles.inputContainer}>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#999"
      secureTextEntry={secureTextEntry}
      accessibilityLabel={accessibilityLabel ?? placeholder}
      value={value}
      onChangeText={onChangeText}
    />
    {icon && (onIconPress ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Toggle password visibility" onPress={onIconPress} style={styles.inputIcon}>{icon}</TouchableOpacity> : <View style={styles.inputIcon}>{icon}</View>)}
  </View>
);

export const ScreenWrapper = ({ children, style }: any) => (
  <SafeAreaView style={[styles.safeArea, style]}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
      <View style={styles.container}>{children}</View>
    </KeyboardAvoidingView>
  </SafeAreaView>
);

export const Header = ({ title, showBack, rightIcon, onBack }: any) => (
  <View style={styles.header}>
    {showBack && (
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{'<'}</Text>
      </TouchableOpacity>
    )}
    <Text style={styles.headerTitle}>{title}</Text>
    {rightIcon && <View style={styles.headerRight}>{rightIcon}</View>}
  </View>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, paddingHorizontal: 20 },
  button: { backgroundColor: '#000', paddingVertical: 14, borderRadius: 25, alignItems: 'center', marginVertical: 10 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E0E0E0', marginBottom: 20, paddingBottom: 8 },
  input: { flex: 1, fontSize: 16, color: '#000' },
  inputIcon: { paddingLeft: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, marginBottom: 10 },
  backButton: { position: 'absolute', left: 0, padding: 10 },
  headerTitle: { fontSize: 16, fontWeight: 'bold' },
  headerRight: { position: 'absolute', right: 0 }
});
