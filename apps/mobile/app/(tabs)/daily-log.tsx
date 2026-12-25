import React, { useState, useEffect } from 'react';
import {
    StyleSheet, View, Text, ScrollView, TouchableOpacity,
    TextInput, ActivityIndicator, Alert, Image, Platform,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { Baby, Utensils, Moon, ShieldCheck, Send, Heart, Camera, X, Video, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import api from '@/lib/api';

const MAX_MEDIA = 3;

const EVENT_TYPES = [
    { id: 'FOOD',   label: 'Comida',         icon: Utensils,    color: '#f59e0b' },
    { id: 'NAP',    label: 'Siesta',          icon: Moon,        color: '#8b5cf6' },
    { id: 'DIAPER', label: 'Higiene/Pañal',   icon: ShieldCheck, color: '#06b6d4' },
    { id: 'MOOD',   label: 'Ánimo',           icon: Baby,        color: '#ec4899' },
    { id: 'HEALTH', label: 'Salud',           icon: Heart,       color: '#ef4444' },
];

interface MediaItem {
    uri: string;
    type: 'image' | 'video';
    name: string;
    mimeType: string;
    uploadedUrl?: string;
}

export default function DailyLogScreen() {
    const { tenant } = useAuth();
    const [students, setStudents] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [selectedType, setSelectedType] = useState('FOOD');
    const [note, setNote] = useState('');
    const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await api.get('/students');
            setStudents(res.data);
            if (res.data.length > 0) setSelectedStudents([res.data[0].id]);
        } catch (error) {
            console.error(error);
        } finally {
            setFetching(false);
        }
    };

    const toggleSelectStudent = (id: string) => {
        setSelectedStudents(prev => {
            if (prev.includes(id)) {
                return prev.filter(sId => sId !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    const handleSelectAll = () => {
        if (selectedStudents.length === students.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(students.map(s => s.id));
        }
    };

    // ─── Selector de media ────────────────────────────────────────────────────
    const handlePickMedia = async () => {
        if (mediaItems.length >= MAX_MEDIA) {
            Alert.alert('Límite alcanzado', `Puedes adjuntar máximo ${MAX_MEDIA} archivos.`);
            return;
        }

        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería para adjuntar fotos y videos.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsMultipleSelection: false, // Web no soporta múltiple aún; subimos de a 1
            quality: 0.85,
            videoMaxDuration: 60,
        });

        if (result.canceled || !result.assets || result.assets.length === 0) return;

        const asset = result.assets[0];
        const isVideo = asset.type === 'video';
        let ext = 'jpg';
        if (asset.mimeType) {
            ext = asset.mimeType.split('/').pop() || (isVideo ? 'mp4' : 'jpg');
        } else {
            const parts = asset.uri.split('.');
            if (parts.length > 1) {
                ext = parts.pop() || (isVideo ? 'mp4' : 'jpg');
            } else {
                ext = isVideo ? 'mp4' : 'jpg';
            }
        }
        if (ext === 'jpeg') ext = 'jpg';
        const mimeType = asset.mimeType || (isVideo ? `video/${ext}` : `image/${ext}`);

        const newItem: MediaItem = {
            uri: asset.uri,
            type: isVideo ? 'video' : 'image',
            name: `media_${Date.now()}.${ext}`,
            mimeType,
        };

        setMediaItems(prev => [...prev, newItem]);
    };

    const removeMedia = (index: number) => {
        setMediaItems(prev => prev.filter((_, i) => i !== index));
    };

    // ─── Upload individual de cada archivo ────────────────────────────────────
    const uploadMediaItem = async (item: MediaItem): Promise<string> => {
        const formData = new FormData();

        if (Platform.OS === 'web') {
            // En web, convertir URI a blob
            const response = await fetch(item.uri);
            const blob = await response.blob();
            formData.append('file', blob, item.name);
        } else {
            // En nativo
            (formData as any).append('file', {
                uri: item.uri,
                name: item.name,
                type: item.mimeType,
            });
        }

        const headers: any = {};
        if (Platform.OS === 'web') {
            headers['Content-Type'] = undefined;
        } else {
            headers['Content-Type'] = 'multipart/form-data';
        }

        const res = await api.post('/daily-logs/upload', formData, {
            headers,
            transformRequest: (data) => data,
        });

        return res.data.url as string;
    };

    // ─── Guardar registro ─────────────────────────────────────────────────────
    const handleSave = async () => {
        if (selectedStudents.length === 0 || !note.trim()) {
            Alert.alert('Campos requeridos', 'Selecciona al menos un alumno y escribe una nota.');
            return;
        }
        setLoading(true);

        try {
            // 1. Subir cada archivo y obtener URLs (hacemos esto una sola vez!)
            const mediaUrls: string[] = [];
            for (const item of mediaItems) {
                const url = await uploadMediaItem(item);
                mediaUrls.push(url);
            }

            // 2. Crear el registro con details como objeto JSON para cada alumno
            const savePromises = selectedStudents.map(studentId => 
                api.post('/daily-logs', {
                    studentId,
                    type: selectedType,
                    details: { note: note.trim(), mediaUrls },
                    date: new Date().toISOString(),
                })
            );

            await Promise.all(savePromises);

            Alert.alert('✅ Enviado', 'La bitácora fue enviada a los padres correctamente.');
            setNote('');
            setMediaItems([]);
            if (students.length > 0) setSelectedStudents([students[0].id]);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'No se pudo guardar el registro. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#ec4899" />
            </View>
        );
    }

    const canAddMore = mediaItems.length < MAX_MEDIA;

    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
            {/* Header */}
            <LinearGradient colors={['#ec4899', '#f472b6']} style={styles.header}>
                <Text style={styles.headerTitle}>Registro Diario</Text>
                <Text style={styles.headerSub}>Informa a los papitos sobre el día</Text>
            </LinearGradient>

            <View style={styles.content}>
                {/* Selector de alumno */}
                <View style={styles.studentHeader}>
                    <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>Seleccionar Alumno</Text>
                    <TouchableOpacity onPress={handleSelectAll} style={styles.selectAllBtn}>
                        <Text style={styles.selectAllText}>
                            {selectedStudents.length === students.length ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                        </Text>
                    </TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.studentList}>
                    {students.map(s => {
                        const isSelected = selectedStudents.includes(s.id);
                        return (
                            <TouchableOpacity
                                key={s.id}
                                style={[styles.studentCard, isSelected && styles.studentCardActive]}
                                onPress={() => toggleSelectStudent(s.id)}
                            >
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>{s.firstName[0]}</Text>
                                </View>
                                <Text style={styles.studentName}>{s.firstName}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Tipo de evento */}
                <Text style={styles.label}>Tipo de Evento</Text>
                <View style={styles.grid}>
                    {EVENT_TYPES.map(t => (
                        <TouchableOpacity
                            key={t.id}
                            style={[styles.typeCard, selectedType === t.id && { borderColor: t.color, backgroundColor: t.color + '10' }]}
                            onPress={() => setSelectedType(t.id)}
                        >
                            <t.icon size={24} color={selectedType === t.id ? t.color : '#94a3b8'} />
                            <Text style={[styles.typeLabel, selectedType === t.id && { color: t.color }]}>{t.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Nota / Observaciones */}
                <Text style={styles.label}>Detalles / Observaciones</Text>
                <TextInput
                    style={styles.textArea}
                    multiline
                    numberOfLines={4}
                    placeholder="Ej: Comió toda su papilla de frutas, estuvo muy contento..."
                    placeholderTextColor="#94a3b8"
                    value={note}
                    onChangeText={setNote}
                />

                {/* ─── Sección de Media ──────────────────────────────── */}
                <View style={styles.mediaHeader}>
                    <Text style={styles.label}>Fotos / Videos</Text>
                    <Text style={styles.mediaCount}>{mediaItems.length}/{MAX_MEDIA}</Text>
                </View>

                {/* Previews */}
                {mediaItems.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewRow}>
                        {mediaItems.map((item, index) => (
                            <View key={index} style={styles.previewContainer}>
                                <Image source={{ uri: item.uri }} style={styles.previewImage} />
                                {item.type === 'video' && (
                                    <View style={styles.videoOverlay}>
                                        <Video size={20} color="white" />
                                    </View>
                                )}
                                <TouchableOpacity
                                    style={styles.removeBtn}
                                    onPress={() => removeMedia(index)}
                                >
                                    <X size={14} color="white" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {/* Botón agregar más (si no llegó al límite) */}
                        {canAddMore && (
                            <TouchableOpacity style={styles.addMoreBtn} onPress={handlePickMedia}>
                                <Plus size={28} color="#ec4899" />
                                <Text style={styles.addMoreText}>Añadir</Text>
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                )}

                {/* Botón principal de agregar media (cuando no hay ninguna) */}
                {mediaItems.length === 0 && (
                    <TouchableOpacity style={styles.mediaPickerBtn} onPress={handlePickMedia}>
                        <Camera size={22} color="#ec4899" />
                        <Text style={styles.mediaPickerText}>Adjuntar foto o video</Text>
                        <Text style={styles.mediaPickerHint}>hasta {MAX_MEDIA} archivos</Text>
                    </TouchableOpacity>
                )}

                {/* Botón enviar */}
                <TouchableOpacity
                    style={[styles.saveBtn, (selectedStudents.length === 0 || !note.trim() || loading) && styles.disabledBtn]}
                    onPress={handleSave}
                    disabled={selectedStudents.length === 0 || !note.trim() || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <>
                            <Text style={styles.saveBtnText}>
                                {mediaItems.length > 0
                                    ? `Enviar con ${mediaItems.length} archivo${mediaItems.length > 1 ? 's' : ''}`
                                    : 'Enviar a los Padres'}
                            </Text>
                            <Send size={20} color="white" />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fdfcfe' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Header
    header: { padding: 40, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: 'white' },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

    // Content
    content: { padding: 24 },
    label: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12, marginTop: 16 },
    studentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 12,
    },
    selectAllBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 100,
        backgroundColor: '#ec489915',
    },
    selectAllText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#ec4899',
    },

    // Alumnos
    studentList: { marginBottom: 8 },
    studentCard: { alignItems: 'center', marginRight: 16, padding: 10, borderRadius: 20, borderWidth: 2, borderColor: '#f1f5f9' },
    studentCardActive: { borderColor: '#ec4899', backgroundColor: '#ec489910' },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    avatarText: { fontSize: 18, fontWeight: 'bold', color: '#64748b' },
    studentName: { fontSize: 13, fontWeight: '600', color: '#1e293b' },

    // Tipo de evento
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
    typeCard: { width: '48%', padding: 18, borderRadius: 20, borderWidth: 2, borderColor: '#f1f5f9', alignItems: 'center', gap: 10, backgroundColor: 'white' },
    typeLabel: { fontSize: 14, fontWeight: '700', color: '#64748b' },

    // Texto
    textArea: { backgroundColor: 'white', borderRadius: 20, padding: 20, fontSize: 16, textAlignVertical: 'top', borderWidth: 2, borderColor: '#f1f5f9', marginBottom: 8, minHeight: 100 },

    // Media header
    mediaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    mediaCount: { fontSize: 13, fontWeight: '700', color: '#94a3b8' },

    // Media picker vacío
    mediaPickerBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        borderWidth: 2, borderColor: '#f9a8d4', borderStyle: 'dashed',
        borderRadius: 20, padding: 20, backgroundColor: '#fdf2f8',
        marginBottom: 24, justifyContent: 'center',
    },
    mediaPickerText: { fontSize: 15, fontWeight: '700', color: '#ec4899' },
    mediaPickerHint: { fontSize: 12, color: '#f9a8d4', fontWeight: '600' },

    // Previews
    previewRow: { marginBottom: 24 },
    previewContainer: { position: 'relative', marginRight: 12 },
    previewImage: { width: 100, height: 100, borderRadius: 16, backgroundColor: '#f1f5f9' },
    videoOverlay: {
        position: 'absolute', bottom: 6, left: 6,
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: 4,
    },
    removeBtn: {
        position: 'absolute', top: -6, right: -6,
        backgroundColor: '#ef4444', borderRadius: 12, width: 22, height: 22,
        justifyContent: 'center', alignItems: 'center',
    },
    addMoreBtn: {
        width: 100, height: 100, borderRadius: 16,
        borderWidth: 2, borderColor: '#f9a8d4', borderStyle: 'dashed',
        backgroundColor: '#fdf2f8', justifyContent: 'center', alignItems: 'center', gap: 4,
    },
    addMoreText: { fontSize: 12, color: '#ec4899', fontWeight: '700' },

    // Botón guardar
    saveBtn: {
        backgroundColor: '#ec4899', flexDirection: 'row', padding: 20,
        borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 12,
        marginTop: 8,
        shadowColor: '#ec4899', shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25, shadowRadius: 16, elevation: 6,
    },
    disabledBtn: { backgroundColor: '#f9a8d4', elevation: 0, shadowOpacity: 0 },
    saveBtnText: { color: 'white', fontSize: 16, fontWeight: '800' },
});
