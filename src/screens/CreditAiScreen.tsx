import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing, typography } from '@/theme';

const BACKEND_HOST = '192.168.1.217';
const BACKEND_URL = `http://${BACKEND_HOST}:8000`;

export function CreditAiScreen() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askQuestion = async () => {
    if (!question.trim()) {
      setError('Please enter a question first.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const response = await fetch(`${BACKEND_URL}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.detail || 'Failed to reach AI backend.');
      }

      const { answer: aiAnswer } = await response.json();
      setAnswer(aiAnswer ?? 'No answer returned from the backend.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Credit AI</Text>
        <Text style={styles.subtitle}>Ask your local Python credit assistant a question.</Text>
      </View>

      <View style={styles.card}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.label}>Backend URL</Text>
          <Text style={styles.url}>{BACKEND_URL}</Text>
          <Text style={styles.description}>Your question and AI response will stay inside the app.</Text>

          <TextInput
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
            placeholder="What credit question do you have?"
            placeholderTextColor="rgba(255,255,255,0.35)"
            multiline
          />

          <Pressable style={styles.button} onPress={askQuestion} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={colors.bg} />
            ) : (
              <Text style={styles.buttonText}>Ask AI</Text>
            )}
          </Pressable>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {answer ? (
            <View style={styles.answerBox}>
              <Text style={styles.answerHeading}>AI Response</Text>
              <Text style={styles.answerText}>{answer}</Text>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.title.fontFamily,
    fontSize: typography.title.fontSize,
    fontWeight: typography.title.fontWeight,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  card: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: colors.bg,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  cardText: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
  url: {
    color: colors.textPrimary,
    fontFamily: typography.subheading.fontFamily,
    fontSize: typography.subheading.fontSize,
    marginTop: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  input: {
    minHeight: 100,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    padding: spacing.md,
    color: colors.textPrimary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    marginBottom: spacing.md,
    textAlignVertical: 'top',
  },
  button: {
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.syfYellow,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.bg,
    fontFamily: typography.subheading.fontFamily,
    fontSize: typography.subheading.fontSize,
    fontWeight: typography.subheading.fontWeight,
  },
  error: {
    color: '#FF5E5B',
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    marginTop: spacing.md,
  },
  answerBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  answerHeading: {
    color: colors.textPrimary,
    fontFamily: typography.heading.fontFamily,
    fontSize: typography.heading.fontSize,
    marginBottom: spacing.sm,
  },
  answerText: {
    color: colors.textSecondary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
});
