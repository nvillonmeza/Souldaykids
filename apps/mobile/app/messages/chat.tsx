import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Send, ArrowLeft } from 'lucide-react-native';
import api from '../../lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ChatScreen() {
    const { id, name } = useLocalSearchParams();
    const { user } = useAuth();
    const router = useRouter();
    const [messages, setMessages] = useState<any[]>([]);
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(true);
    const listRef = useRef<FlatList>(null);

    useEffect(() => {
        if (id) {
            fetchMessages();
            const interval = setInterval(fetchMessages, 5000);
            return () => clearInterval(interval);
        }
    }, [id]);

    const fetchMessages = async () => {
        try {
            const res = await api.get(`/messaging/conversations/${id}/messages`);
            setMessages(res.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSend = async () => {
        if (!text.trim()) return;

        const content = text;
        setText('');

        // Optimistic update
        const tempMsg = {
            id: Date.now().toString(),
            content,
            senderId: user?.id,
            createdAt: new Date().toISOString(),
            pending: true
        };

        setMessages(prev => [...prev, tempMsg]);
        setTimeout(() => listRef.current?.scrollToEnd(), 100);

        try {
            await api.post('/messaging/messages', {
                conversationId: id,
                content
            });
            fetchMessages(); // Refresh to get real ID
        } catch (error) {
            console.error('Failed to send', error);
        }
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMe = item.senderId === user?.id;
        return (
            <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}>
                <Text style={[styles.msgText, isMe ? styles.myText : styles.otherText]}>{item.content}</Text>
                <Text style={[styles.time, isMe ? styles.myTime : styles.otherTime]}>
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {item.pending && ' (Env...)'}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.title}>{name}</Text>
            </View>

            {loading ? (
                <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color="#2563eb" />
                </View>
            ) : (
                <FlatList
                    ref={listRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    onContentSizeChange={() => listRef.current?.scrollToEnd()}
                />
            )}

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
            >
                <View style={styles.inputArea}>
                    <TextInput
                        style={styles.input}
                        placeholder="Escribe un mensaje..."
                        value={text}
                        onChangeText={setText}
                        placeholderTextColor="#94a3b8"
                    />
                    <TouchableOpacity onPress={handleSend} disabled={!text.trim()} style={[styles.sendBtn, !text.trim() && styles.disabledBtn]}>
                        <Send size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fdfcfc' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    backBtn: { marginRight: 16 },
    title: { fontSize: 18, fontWeight: '700', color: '#1e293b' },
    list: { padding: 16, paddingBottom: 20 },
    bubble: { maxWidth: '80%', padding: 12, borderRadius: 16, marginBottom: 8 },
    myBubble: { alignSelf: 'flex-end', backgroundColor: '#2563eb', borderBottomRightRadius: 4 },
    otherBubble: { alignSelf: 'flex-start', backgroundColor: '#f1f5f9', borderBottomLeftRadius: 4 },
    msgText: { fontSize: 15, lineHeight: 22 },
    myText: { color: 'white' },
    otherText: { color: '#1e293b' },
    time: { fontSize: 10, marginTop: 4, textAlign: 'right' },
    myTime: { color: 'rgba(255,255,255,0.7)' },
    otherTime: { color: '#94a3b8' },
    inputArea: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9', backgroundColor: 'white', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 30 : 16 },
    input: { flex: 1, backgroundColor: '#f8fafc', borderRadius: 24, paddingHorizontal: 16, fontSize: 16, marginRight: 12, height: 48, color: '#0f172a' },
    sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563eb', alignItems: 'center', justifyContent: 'center' },
    disabledBtn: { backgroundColor: '#cbd5e1' },
});
