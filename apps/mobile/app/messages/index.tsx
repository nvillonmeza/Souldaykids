import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { User, MessageSquare } from 'lucide-react-native';
import api from '../../lib/api';
import { useAuth } from '@/context/AuthContext';

export default function MessagesScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [conversations, setConversations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/messaging/conversations');
            setConversations(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => {
        // Find other participant
        const other = item.participants.find((p: any) => p.user.id !== user?.id)?.user;
        const lastMsg = item.messages[0];

        return (
            <TouchableOpacity
                style={styles.chatCard}
                onPress={() => router.push({ pathname: '/messages/chat', params: { id: item.id, name: other?.fullName || 'Chat' } })}
            >
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{other?.fullName[0] || '?'}</Text>
                </View>
                <View style={styles.chatInfo}>
                    <View style={styles.row}>
                        <Text style={styles.name}>{other?.fullName || 'Usuario Desconocido'}</Text>
                        <Text style={styles.time}>{lastMsg ? new Date(lastMsg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</Text>
                    </View>
                    <Text style={styles.lastMsg} numberOfLines={1}>
                        {lastMsg ? lastMsg.content : 'Iniciar conversación...'}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View>;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Mensajes</Text>
            </View>

            <FlatList
                data={conversations}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <MessageSquare size={48} color="#cbd5e1" />
                        <Text style={styles.emptyText}>No tienes mensajes aún</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { padding: 20, paddingTop: 60, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
    title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
    list: { padding: 16 },
    chatCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 16, borderRadius: 16, marginBottom: 12 },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    avatarText: { fontSize: 18, fontWeight: '700', color: '#2563eb' },
    chatInfo: { flex: 1 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    name: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
    time: { fontSize: 12, color: '#94a3b8' },
    lastMsg: { fontSize: 14, color: '#64748b' },
    empty: { alignItems: 'center', marginTop: 100 },
    emptyText: { marginTop: 16, color: '#94a3b8', fontSize: 16 },
});
