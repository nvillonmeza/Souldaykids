import React, { useState, useEffect } from 'react';
import {
    StyleSheet, View, Text, ScrollView, ActivityIndicator,
    RefreshControl, Image, TouchableOpacity, Linking, Platform, Alert,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { Utensils, Moon, ShieldCheck, Baby, Clock, Heart, Image as ImageIcon, Video, Trash2, Download } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '@/lib/api';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://souldaykids.com/api-backoffice';

const ICONS: Record<string, { icon: any; color: string; label: string }> = {
    FOOD:   { icon: Utensils,    color: '#f59e0b', label: 'Alimentación' },
    NAP:    { icon: Moon,        color: '#8b5cf6', label: 'Sueño' },
    DIAPER: { icon: ShieldCheck, color: '#06b6d4', label: 'Higiene' },
    MOOD:   { icon: Baby,        color: '#ec4899', label: 'Estado de Ánimo' },
    HEALTH: { icon: Heart,       color: '#ef4444', label: 'Salud' },
};

// Parsea el campo details (puede ser string o JSON)
function parseDetails(raw: any): { note: string; mediaUrls: string[] } {
    if (typeof raw === 'object' && raw !== null) {
        return {
            note: raw.note ?? '',
            mediaUrls: Array.isArray(raw.mediaUrls) 
                ? raw.mediaUrls 
                : (raw.photoUrl ? [raw.photoUrl] : []),
        };
    }
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            return {
                note: parsed.note ?? raw,
                mediaUrls: Array.isArray(parsed.mediaUrls) 
                    ? parsed.mediaUrls 
                    : (parsed.photoUrl ? [parsed.photoUrl] : []),
            };
        } catch {
            return { note: raw, mediaUrls: [] };
        }
    }
    return { note: '', mediaUrls: [] };
}

// Construye la URL pública completa de un media
function buildMediaUrl(url: string): string {
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
}

function isVideoUrl(url: string): boolean {
    return /\.(mp4|mov|avi|webm|mkv)$/i.test(url);
}

export default function TimelineScreen() {
    const { user, role } = useAuth();
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const handleDownload = async (url: string) => {
        if (Platform.OS === 'web') {
            try {
                const response = await fetch(url);
                const blob = await response.blob();
                const blobUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                const filename = url.split('/').pop() || 'imagen.jpg';
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(blobUrl);
            } catch (e) {
                console.error(e);
                Linking.openURL(url);
            }
        } else {
            Linking.openURL(url);
        }
    };

    const handleDelete = async (id: string) => {
        const performDelete = async () => {
            try {
                await api.delete(`/daily-logs/${id}`);
                fetchTimeline();
            } catch (error) {
                console.error(error);
                if (Platform.OS === 'web') {
                    alert('No se pudo eliminar la bitácora.');
                } else {
                    Alert.alert('Error', 'No se pudo eliminar la bitácora.');
                }
            }
        };

        if (Platform.OS === 'web') {
            if (confirm('¿Estás seguro de que deseas eliminar esta bitácora? Esta acción no se puede deshacer.')) {
                await performDelete();
            }
        } else {
            Alert.alert(
                'Confirmar eliminación',
                '¿Estás seguro de que deseas eliminar esta bitácora? Esta acción no se puede deshacer.',
                [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Eliminar', style: 'destructive', onPress: performDelete }
                ]
            );
        }
    };

    const fetchTimeline = async () => {
        try {
            const res = await api.get('/daily-logs');
            setEvents(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchTimeline(); }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchTimeline();
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#f97316" />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f97316" />}
        >
            {/* Header */}
            <LinearGradient colors={['#f97316', '#fb923c']} style={styles.header}>
                <Text style={styles.headerTitle}>Bitácora de Mi Peque</Text>
                <Text style={styles.headerSub}>Actualizaciones en tiempo real</Text>
            </LinearGradient>

            <View style={styles.content}>
                {events.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Clock size={48} color="#94a3b8" />
                        <Text style={styles.emptyText}>Sin novedades hoy</Text>
                        <Text style={styles.emptySubText}>Jala hacia abajo para actualizar</Text>
                    </View>
                ) : (
                    events.map((event, index) => {
                        const config = ICONS[event.type] || ICONS.FOOD;
                        const date = new Date(event.date);
                        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const { note, mediaUrls } = parseDetails(event.details);
                        const studentName = event.student
                            ? `${event.student.firstName} ${event.student.lastName}`
                            : '';

                        return (
                            <View key={event.id} style={styles.timelineItem}>
                                {/* Línea vertical */}
                                <View style={styles.leftCol}>
                                    <View style={[styles.dot, { backgroundColor: config.color }]} />
                                    {index < events.length - 1 && <View style={styles.line} />}
                                </View>

                                {/* Card */}
                                <View style={styles.card}>
                                    {/* Tipo + hora */}
                                    <View style={styles.cardHeader}>
                                        <View style={[styles.iconBox, { backgroundColor: config.color + '18' }]}>
                                            <config.icon size={20} color={config.color} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.eventType}>{config.label}</Text>
                                            <Text style={styles.time}>{time}</Text>
                                        </View>
                                        {(role === 'ADMIN' || role === 'OWNER') && (
                                            <TouchableOpacity
                                                onPress={() => handleDelete(event.id)}
                                                style={styles.deleteBtn}
                                            >
                                                <Trash2 size={16} color="#ef4444" />
                                            </TouchableOpacity>
                                        )}
                                    </View>

                                    {/* Nombre del alumno */}
                                    {studentName !== '' && (
                                        <View style={styles.studentBadge}>
                                            <Baby size={12} color="#ea580c" />
                                            <Text style={styles.studentBadgeText}>{studentName}</Text>
                                        </View>
                                    )}

                                    {/* Nota */}
                                    {note !== '' && (
                                        <Text style={styles.details}>{note}</Text>
                                    )}

                                    {/* ─── Galería de media ─────────────────── */}
                                    {mediaUrls.length > 0 && (
                                        <ScrollView
                                            horizontal
                                            showsHorizontalScrollIndicator={false}
                                            style={styles.mediaScroll}
                                        >
                                            {mediaUrls.map((url, mIdx) => {
                                                const fullUrl = buildMediaUrl(url);
                                                const isVideo = isVideoUrl(url);

                                                return (
                                                    <View key={mIdx} style={styles.mediaThumbnailWrapper}>
                                                        <TouchableOpacity
                                                            onPress={() => Linking.openURL(fullUrl)}
                                                        >
                                                            {isVideo ? (
                                                                <View style={[styles.mediaThumbnail, styles.videoThumbnail]}>
                                                                    <Video size={32} color="white" />
                                                                    <Text style={styles.videoLabel}>Video</Text>
                                                                </View>
                                                            ) : (
                                                                <Image
                                                                    source={{ uri: fullUrl }}
                                                                    style={styles.mediaThumbnail}
                                                                    resizeMode="cover"
                                                                />
                                                            )}
                                                        </TouchableOpacity>
                                                        {!isVideo && (
                                                            <TouchableOpacity
                                                                style={styles.downloadBtnOverlay}
                                                                onPress={() => handleDownload(fullUrl)}
                                                            >
                                                                <Download size={14} color="white" />
                                                            </TouchableOpacity>
                                                        )}
                                                    </View>
                                                );
                                            })}
                                        </ScrollView>
                                    )}

                                    {/* Indicador de archivos adjuntos */}
                                    {mediaUrls.length > 0 && (
                                        <View style={styles.mediaCountBadge}>
                                            <ImageIcon size={12} color="#94a3b8" />
                                            <Text style={styles.mediaCountText}>
                                                {mediaUrls.length} archivo{mediaUrls.length > 1 ? 's' : ''} adjunto{mediaUrls.length > 1 ? 's' : ''}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        );
                    })
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fdfbf7' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Header
    header: { padding: 40, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: 'white' },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

    // Content
    content: { padding: 24 },

    // Empty state
    emptyState: { alignItems: 'center', marginTop: 80, gap: 12 },
    emptyText: { fontSize: 18, color: '#94a3b8', fontWeight: '700' },
    emptySubText: { fontSize: 13, color: '#cbd5e1', fontWeight: '500' },

    // Timeline
    timelineItem: { flexDirection: 'row', gap: 16, marginBottom: 10 },
    leftCol: { alignItems: 'center', width: 20, paddingTop: 4 },
    dot: { width: 12, height: 12, borderRadius: 6, marginTop: 20, zIndex: 1 },
    line: { width: 2, flex: 1, backgroundColor: '#f1f5f9', marginTop: 4 },

    // Card
    card: {
        flex: 1, backgroundColor: 'white', padding: 18, borderRadius: 24,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05, shadowRadius: 10, elevation: 3,
        marginBottom: 16, borderWidth: 1, borderColor: '#f1f5f9',
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
    iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    eventType: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
    time: { fontSize: 12, color: '#94a3b8', marginTop: 1 },

    // Alumno badge
    studentBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: '#fff7ed', paddingHorizontal: 10, paddingVertical: 4,
        borderRadius: 100, alignSelf: 'flex-start', marginBottom: 10,
    },
    studentBadgeText: { fontSize: 12, fontWeight: '700', color: '#ec4899' },

    // Nota
    details: { fontSize: 14, color: '#475569', lineHeight: 22, marginBottom: 12 },

    // Media
    mediaScroll: { marginBottom: 10 },
    mediaThumbnailWrapper: { marginRight: 10, position: 'relative' },
    mediaThumbnail: {
        width: 110, height: 110, borderRadius: 16,
        backgroundColor: '#f1f5f9',
    },
    videoThumbnail: {
        backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center', gap: 6,
    },
    videoLabel: { fontSize: 12, color: 'white', fontWeight: '700' },
    downloadBtnOverlay: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        borderRadius: 14,
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 2,
    },
    deleteBtn: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#fee2e2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mediaCountBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        marginTop: 4,
    },
    mediaCountText: { fontSize: 11, color: '#94a3b8', fontWeight: '600' },
});
