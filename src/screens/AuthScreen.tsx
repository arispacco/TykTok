import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useSupabase } from '../hooks/useSupabase';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { PrimaryButton } from '../components/ui/PrimaryButton';

export function AuthScreen() {
  const { isAuthLoading, signInWithPassword, signUpWithPassword } =
    useSupabase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || password.length < 6) {
      setMessage('Entrez un email et un mot de passe de 6 caracteres minimum.');
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = isSignUp
        ? await signUpWithPassword(normalizedEmail, password)
        : await signInWithPassword(normalizedEmail, password);

      if (response.error) {
        setMessage(response.error.message);
        return;
      }

      if (isSignUp) {
        setMessage('Compte cree. Verifiez votre email si Supabase le demande.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [
    email,
    isSignUp,
    password,
    signInWithPassword,
    signUpWithPassword,
  ]);

  if (isAuthLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <View style={styles.panel}>
        <Text style={styles.title}>TykTok</Text>
        <Text style={styles.subtitle}>
          Connecte-toi pour acceder au wallet, au marche flash et aux videos
          Supabase.
        </Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Mot de passe"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        {message ? <Text style={styles.message}>{message}</Text> : null}

        <PrimaryButton
          title={isSignUp ? 'Creer mon compte' : 'Se connecter'}
          onPress={handleSubmit}
          loading={isSubmitting}
          style={styles.submit}
        />

        <Pressable
          onPress={() => {
            setIsSignUp(prev => !prev);
            setMessage(null);
          }}
          style={styles.switchMode}>
          <Text style={styles.switchText}>
            {isSignUp
              ? 'Jai deja un compte'
              : 'Creer un compte vendeur ou acheteur'}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  panel: {
    gap: 14,
  },
  title: {
    ...typography.heroNumber,
    marginBottom: 4,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginBottom: 12,
  },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    paddingHorizontal: 14,
    color: colors.text,
  },
  message: {
    ...typography.caption,
    color: colors.primary,
  },
  submit: {
    marginTop: 4,
  },
  switchMode: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  switchText: {
    ...typography.label,
    color: colors.primary,
    fontWeight: '700',
  },
});
