import React, { useState, useRef } from 'react';
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { Text, TextInput, Chip, ActivityIndicator } from 'react-native-paper';
import { useTheme } from '../context/ThemeContext';

export default function AIAssistantScreen() {
  const { theme } = useTheme();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Welcome to SwasthyaSathi AI (Beta).\n\nI am currently in "Simulation Mode". Describe symptoms or ask clinical questions.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef();

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    if (Platform.OS !== 'web') Keyboard.dismiss();

    setTimeout(() => {
      const mockResponse = `[BETA PREVIEW]\n\nAnalysis for: "${input}"\n\n1. Differential Diagnosis: Simulation only.\n2. Drug Interactions: Check v2.0.\n3. Recommendation: Verify with senior staff.`;
      setMessages(prev => [...prev, { role: 'assistant', content: mockResponse }]);
      setLoading(false);
    }, 1500);
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>🤖 Swasthya AI</Text>
        <Chip style={{ backgroundColor: '#fef3c7' }}>BETA</Chip>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        style={styles.messagesContainer}
      >
        {messages.map((msg, idx) => (
          <View
            key={idx}
            style={[
              styles.messageBubble,
              msg.role === 'user' 
                ? [styles.userMessage, { backgroundColor: theme.colors.primary }] 
                : [styles.assistantMessage, { backgroundColor: theme.colors.card }],
            ]}
          >
            <Text style={{ color: msg.role === 'user' ? 'white' : theme.colors.text }}>
              {msg.content}
            </Text>
          </View>
        ))}
        {loading && (
          <View style={styles.loadingBubble}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={{ marginLeft: 10, color: theme.colors.textSecondary, fontStyle: 'italic' }}>Thinking...</Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
        <TextInput
          mode="outlined"
          placeholder="Type query..."
          value={input}
          onChangeText={setInput}
          style={{ flex: 1, backgroundColor: theme.colors.inputBg }}
          textColor={theme.colors.text}
          right={<TextInput.Icon icon="send" onPress={sendMessage} disabled={loading || !input.trim()} />}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  messagesContainer: { flex: 1, padding: 16 },
  messageBubble: { maxWidth: '85%', padding: 12, borderRadius: 16, marginBottom: 12 },
  userMessage: { alignSelf: 'flex-end' },
  assistantMessage: { alignSelf: 'flex-start' },
  loadingBubble: { flexDirection: 'row', alignItems: 'center', padding: 10 },
  inputContainer: { padding: 16, borderTopWidth: 1, flexDirection: 'row' },
});