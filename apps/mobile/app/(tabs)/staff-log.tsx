import React, { useState, useEffect, useMemo } from 'react';
import {
    StyleSheet, View, Text, ScrollView, TouchableOpacity,
    TextInput, ActivityIndicator, Alert, Modal, Platform, RefreshControl,
    Image, Linking,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import {
    Lock, AlertTriangle, FileText, Plus, X, User,
    Trash2, Pin, CheckCircle2, ChevronDown, Filter, ShieldAlert,
    Camera, Video, Download, Search, Check, Users, Info,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import api from '@/lib/api';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const MAX_MEDIA = 3;

interface Student {
    id: string;
    firstName: string;
    lastName: string;
}

interface MediaItem {
    uri: string;
    type: 'image' | 'video';
    name: string;
    mimeType: string;
}

interface InternalLog {
    id: string;
    title: string;
    description: string;
    type: 'NOVEDAD' | 'INCIDENTE' | 'INDICACION';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    date: string;
    studentId?: string | null;
    studentIds?: string[];
    student?: Student | null;
    students?: Student[];
    reportedBy?: string;
    authorName?: string;
    authorEmail?: string;
    authorRole?: string;
    actionTaken?: string | null;
    privateNotes?: string | null;
    mediaUrls?: string[];
}

function buildMediaUrl(url: string): string {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
}

function isVideoUrl(url: string): boolean {
    return /\.(mp4|mov|avi|webm|mkv)$/i.test(url);
}

export default function StaffLogScreen() {
    const { user, role, tenant } = useAuth();
    const isAdmin = role === 'ADMIN' || role === 'OWNER';
    const isTeacher = role === 'TEACHER';

    const [logs, setLogs] = useState<InternalLog[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filtros
    const [selectedTypeFilter, setSelectedTypeFilter] = useState<'ALL' | 'NOVEDAD' | 'INCIDENTE' | 'INDICACION'>('ALL');

    // Modal de creación
    const [modalVisible, setModalVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formType, setFormType] = useState<'NOVEDAD' | 'INCIDENTE' | 'INDICACION'>('NOVEDAD');
    const [formSeverity, setFormSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
    
    // Selección múltiple de estudiantes
    const [formStudentIds, setFormStudentIds] = useState<string[]>([]);
    
    const [formTitle, setFormTitle] = useState('');
    const [formDescription, setFormDescription] = useState('');
    const [formActionTaken, setFormActionTaken] = useState('');
    const [formPrivateNotes, setFormPrivateNotes] = useState('');
    const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);

    // Selector de estudiante con buscador (Sub-modal 100% sólido sin transparencia)
    const [studentPickerVisible, setStudentPickerVisible] = useState(false);
    const [studentSearchText, setStudentSearchText] = useState('');

    // Modal de confirmación de eliminación (para evitar bloqueos de window.confirm en web/PWA)
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: string; title: string } | null>(null);
    const [deleting, setDeleting] = useState(false);

    const isPreschool = tenant?.educationLevel === 'PRESCHOOL';
    const primaryColor = isPreschool ? '#ec4899' : '#2563eb';

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [logsRes, studentsRes] = await Promise.all([
                api.get('/internal-logs').catch(() => ({ data: [] })),
                api.get('/students').catch(() => ({ data: [] })),
            ]);
            setLogs(Array.isArray(logsRes.data) ? logsRes.data : []);
            setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
        } catch (error) {
            console.error('Error cargando bitácora privada:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    // Estudiantes filtrados en el buscador
    const searchedStudents = useMemo(() => {
        const query = studentSearchText.trim().toLowerCase();
        if (!query) return students;
        return students.filter((s) =>
            `${s.firstName} ${s.lastName}`.toLowerCase().includes(query)
        );
    }, [students, studentSearchText]);

    // Filtro reactivo de entradas
    const filteredLogs = useMemo(() => {
        return logs.filter((item) => {
            if (selectedTypeFilter !== 'ALL' && item.type !== selectedTypeFilter) {
                return false;
            }
            return true;
        });
    }, [logs, selectedTypeFilter]);

    // Métricas rápidas
    const metrics = useMemo(() => {
        const novedades = logs.filter((l) => l.type === 'NOVEDAD').length;
        const incidentes = logs.filter((l) => l.type === 'INCIDENTE').length;
        const indicaciones = logs.filter((l) => l.type === 'INDICACION').length;
        return { novedades, incidentes, indicaciones, total: logs.length };
    }, [logs]);

    // Resumen de estudiantes seleccionados
    const selectedStudentsList = useMemo(() => {
        return students.filter((s) => formStudentIds.includes(s.id));
    }, [students, formStudentIds]);

    // Apertura del modal
    const handleOpenCreateModal = (preselectedStudentId?: string, defaultType?: 'NOVEDAD' | 'INCIDENTE' | 'INDICACION') => {
        setFormType(defaultType || (isAdmin ? 'INDICACION' : 'NOVEDAD'));
        setFormSeverity('LOW');
        setFormStudentIds(preselectedStudentId ? [preselectedStudentId] : []);
        setFormTitle('');
        setFormDescription('');
        setFormActionTaken('');
        setFormPrivateNotes('');
        setMediaItems([]);
        setStudentSearchText('');
        setStudentPickerVisible(false);
        setModalVisible(true);
    };

    // Alternar selección de un estudiante
    const toggleStudentSelection = (studentId: string) => {
        setFormStudentIds((prev) => {
            if (prev.includes(studentId)) {
                return prev.filter((id) => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    const selectAllStudents = () => {
        setFormStudentIds(students.map((s) => s.id));
    };

    const clearStudentSelection = () => {
        setFormStudentIds([]);
    };

    // ─── Selector de Fotografías / Videos ─────────────────────────────────────
    const handlePickMedia = async () => {
        if (mediaItems.length >= MAX_MEDIA) {
            showAlert('Límite alcanzado', `Puedes adjuntar máximo ${MAX_MEDIA} fotos o videos.`);
            return;
        }

        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            showAlert('Permiso requerido', 'Se requiere acceso a la galería para adjuntar fotos y videos.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsMultipleSelection: false,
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
            name: `staff_media_${Date.now()}.${ext}`,
            mimeType,
        };

        setMediaItems((prev) => [...prev, newItem]);
    };

    const removeMediaItem = (index: number) => {
        setMediaItems((prev) => prev.filter((_, i) => i !== index));
    };

    // ─── Subida individual de archivo ─────────────────────────────────────────
    const uploadMediaItem = async (item: MediaItem): Promise<string> => {
        const formData = new FormData();

        if (Platform.OS === 'web') {
            const response = await fetch(item.uri);
            const blob = await response.blob();
            formData.append('file', blob, item.name);
        } else {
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

    // ─── Guardar Entrada en Bitácora Privada ───────────────────────────────────
    const handleSaveLog = async () => {
        if (!formTitle.trim()) {
            showAlert('Campo requerido', 'Por favor ingresa un título o asunto.');
            return;
        }
        if (!formDescription.trim()) {
            showAlert('Campo requerido', 'Por favor describe la novedad, incidente o indicación.');
            return;
        }

        setSaving(true);
        try {
            // 1. Subir fotos/videos si existen
            const uploadedUrls: string[] = [];
            for (const m of mediaItems) {
                const url = await uploadMediaItem(m);
                uploadedUrls.push(url);
            }

            // 2. Crear el registro en el backend
            const payload = {
                title: formTitle.trim(),
                description: formDescription.trim(),
                type: formType,
                severity: formSeverity,
                studentId: formStudentIds.length > 0 ? formStudentIds[0] : null,
                studentIds: formStudentIds,
                actionTaken: formActionTaken.trim() || undefined,
                privateNotes: isAdmin && formPrivateNotes.trim() ? formPrivateNotes.trim() : undefined,
                mediaUrls: uploadedUrls,
            };

            const res = await api.post('/internal-logs', payload);
            setLogs((prev) => [res.data, ...prev]);
            setModalVisible(false);
            showAlert('Guardado', 'El registro y sus evidencias han sido guardados en la bitácora privada.');
        } catch (error: any) {
            console.error('Error guardando registro:', error);
            const msg = error?.response?.data?.message || 'No se pudo guardar el registro en la bitácora privada.';
            showAlert('Error', typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setSaving(false);
        }
    };

    // Descarga / visualización de multimedia
    const handleDownloadOrOpen = async (url: string) => {
        if (Platform.OS === 'web') {
            try {
                const response = await fetch(url);
                const blob = await response.blob();
                const blobUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                const filename = url.split('/').pop() || 'archivo';
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(blobUrl);
            } catch (e) {
                Linking.openURL(url);
            }
        } else {
            Linking.openURL(url);
        }
    };

    // ─── Modal de Confirmación de Eliminación ─────────────────────────────────
    const promptDeleteLog = (id: string, title: string) => {
        setItemToDelete({ id, title });
        setDeleteModalVisible(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;
        setDeleting(true);
        try {
            await api.delete(`/internal-logs/${itemToDelete.id}`);
            setLogs((prev) => prev.filter((item) => item.id !== itemToDelete.id));
            setDeleteModalVisible(false);
            setItemToDelete(null);
            showAlert('Eliminado', 'El registro fue retirado de la bitácora privada con éxito.');
        } catch (error: any) {
            console.error('Error al eliminar registro:', error);
            const msg = error?.response?.data?.message || 'No se pudo eliminar el registro.';
            showAlert('Error', typeof msg === 'string' ? msg : JSON.stringify(msg));
        } finally {
            setDeleting(false);
        }
    };

    const showAlert = (title: string, message: string) => {
        if (Platform.OS === 'web') {
            alert(`${title}: ${message}`);
        } else {
            Alert.alert(title, message);
        }
    };

    const formatDate = (isoString: string) => {
        try {
            const d = new Date(isoString);
            const dateStr = d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
            const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `${dateStr} • ${timeStr}`;
        } catch {
            return isoString;
        }
    };

    if (!isAdmin && !isTeacher) {
        return (
            <View style={styles.centerContainer}>
                <Lock size={48} color="#94a3b8" />
                <Text style={styles.emptyTitle}>Acceso Exclusivo</Text>
                <Text style={styles.emptySubtitle}>Esta sección es privada para el equipo docente y directivo.</Text>
            </View>
        );
    }

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={primaryColor} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Cabecera */}
            <LinearGradient colors={[primaryColor, isPreschool ? '#f472b6' : '#3b82f6']} style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={{ flex: 1 }}>
                        <View style={styles.badgePrivado}>
                            <Lock size={12} color="#ffffff" />
                            <Text style={styles.badgePrivadoText}>USO INTERNO EXCLUSIVO</Text>
                        </View>
                        <Text style={styles.headerTitle}>Bitácora Privada</Text>
                        <Text style={styles.headerSubtitle}>
                            {isAdmin ? 'Dirección & Coordinación General' : 'Reportes & Novedades de Aula'}
                        </Text>
                    </View>

                    <TouchableOpacity style={styles.newBtn} onPress={() => handleOpenCreateModal()}>
                        <Plus size={18} color={primaryColor} />
                        <Text style={[styles.newBtnText, { color: primaryColor }]}>Nuevo</Text>
                    </TouchableOpacity>
                </View>

                {/* Métricas rápidas */}
                <View style={styles.metricsRow}>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricNumber}>{metrics.novedades}</Text>
                        <Text style={styles.metricLabel}>Novedades</Text>
                    </View>
                    <View style={styles.metricCard}>
                        <Text style={[styles.metricNumber, { color: '#ef4444' }]}>{metrics.incidentes}</Text>
                        <Text style={styles.metricLabel}>Incidentes</Text>
                    </View>
                    <View style={styles.metricCard}>
                        <Text style={[styles.metricNumber, { color: '#8b5cf6' }]}>{metrics.indicaciones}</Text>
                        <Text style={styles.metricLabel}>Indicaciones</Text>
                    </View>
                </View>
            </LinearGradient>

            {/* Barra de Filtros */}
            <View style={styles.filterBar}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    <TouchableOpacity
                        style={[styles.pill, selectedTypeFilter === 'ALL' && styles.pillActive]}
                        onPress={() => setSelectedTypeFilter('ALL')}
                    >
                        <Text style={[styles.pillText, selectedTypeFilter === 'ALL' && styles.pillTextActive]}>
                            Todos ({metrics.total})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.pill, selectedTypeFilter === 'NOVEDAD' && styles.pillActive]}
                        onPress={() => setSelectedTypeFilter('NOVEDAD')}
                    >
                        <FileText size={14} color={selectedTypeFilter === 'NOVEDAD' ? '#fff' : '#0284c7'} />
                        <Text style={[styles.pillText, selectedTypeFilter === 'NOVEDAD' && styles.pillTextActive]}>
                            Novedades ({metrics.novedades})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.pill, selectedTypeFilter === 'INCIDENTE' && styles.pillActive]}
                        onPress={() => setSelectedTypeFilter('INCIDENTE')}
                    >
                        <AlertTriangle size={14} color={selectedTypeFilter === 'INCIDENTE' ? '#fff' : '#ef4444'} />
                        <Text style={[styles.pillText, selectedTypeFilter === 'INCIDENTE' && styles.pillTextActive]}>
                            Incidentes ({metrics.incidentes})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.pill, selectedTypeFilter === 'INDICACION' && styles.pillActive]}
                        onPress={() => setSelectedTypeFilter('INDICACION')}
                    >
                        <Pin size={14} color={selectedTypeFilter === 'INDICACION' ? '#fff' : '#8b5cf6'} />
                        <Text style={[styles.pillText, selectedTypeFilter === 'INDICACION' && styles.pillTextActive]}>
                            Indicaciones ({metrics.indicaciones})
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Feed de Entradas */}
            <ScrollView
                style={styles.feedScroll}
                contentContainerStyle={styles.feedContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[primaryColor]} />}
            >
                {filteredLogs.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <ShieldAlert size={48} color="#cbd5e1" />
                        <Text style={styles.emptyTitle}>Sin registros en esta vista</Text>
                        <Text style={styles.emptySubtitle}>
                            {selectedTypeFilter === 'ALL'
                                ? 'No se han registrado novedades, incidentes ni indicaciones aún.'
                                : `No hay registros categorizados como ${selectedTypeFilter.toLowerCase()}.`}
                        </Text>
                    </View>
                ) : (
                    filteredLogs.map((log) => {
                        const isIndicacion = log.type === 'INDICACION';
                        const isIncidente = log.type === 'INCIDENTE';
                        const canDelete = isAdmin || (user?.id && log.reportedBy === user.id);

                        const cardBorderColor = isIndicacion ? '#c4b5fd' : isIncidente ? '#fca5a5' : '#e2e8f0';
                        const typeBadgeBg = isIndicacion ? '#f5f3ff' : isIncidente ? '#fee2e2' : '#f0f9ff';
                        const typeBadgeText = isIndicacion ? '#7c3aed' : isIncidente ? '#dc2626' : '#0369a1';

                        const associatedStudents = log.students && log.students.length > 0
                            ? log.students
                            : log.student
                            ? [log.student]
                            : [];

                        return (
                            <View key={log.id} style={[styles.card, { borderColor: cardBorderColor }]}>
                                {/* Header de la Card */}
                                <View style={styles.cardHeader}>
                                    <View style={[styles.typeBadge, { backgroundColor: typeBadgeBg }]}>
                                        {isIndicacion ? (
                                            <Pin size={12} color={typeBadgeText} style={{ marginRight: 4 }} />
                                        ) : isIncidente ? (
                                            <AlertTriangle size={12} color={typeBadgeText} style={{ marginRight: 4 }} />
                                        ) : (
                                            <FileText size={12} color={typeBadgeText} style={{ marginRight: 4 }} />
                                        )}
                                        <Text style={[styles.typeBadgeText, { color: typeBadgeText }]}>
                                            {isIndicacion ? 'DIRECCIÓN' : isIncidente ? 'INCIDENTE' : 'NOVEDAD'}
                                        </Text>
                                    </View>

                                    <View style={styles.cardHeaderRight}>
                                        {log.severity === 'HIGH' || log.severity === 'CRITICAL' ? (
                                            <View style={styles.urgencyBadge}>
                                                <Text style={styles.urgencyText}>URGENTE</Text>
                                            </View>
                                        ) : log.severity === 'MEDIUM' ? (
                                            <View style={[styles.urgencyBadge, { backgroundColor: '#fef3c7' }]}>
                                                <Text style={[styles.urgencyText, { color: '#b45309' }]}>MODERADO</Text>
                                            </View>
                                        ) : null}

                                        {/* Botón de Eliminar destacado para Admin o Autor */}
                                        {canDelete && (
                                            <TouchableOpacity
                                                onPress={() => promptDeleteLog(log.id, log.title)}
                                                style={styles.deleteBadgeBtn}
                                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                            >
                                                <Trash2 size={13} color="#ef4444" />
                                                <Text style={styles.deleteBadgeBtnText}>Eliminar</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>

                                {/* Alumnos Involucrados */}
                                {associatedStudents.length > 0 ? (
                                    <View style={styles.studentsInvolvedBox}>
                                        <View style={styles.studentsInvolvedHeader}>
                                            <Users size={14} color="#64748b" />
                                            <Text style={styles.studentsInvolvedTitle}>
                                                {associatedStudents.length === 1 ? 'Alumno involucrado:' : `Alumnos involucrados (${associatedStudents.length}):`}
                                            </Text>
                                            <Text style={styles.timestampText}>{formatDate(log.date)}</Text>
                                        </View>
                                        <View style={styles.studentsChipsRow}>
                                            {associatedStudents.map((stu) => (
                                                <View key={stu.id} style={styles.studentChip}>
                                                    <View style={[styles.chipAvatar, { backgroundColor: isPreschool ? '#fce7f3' : '#dbeafe' }]}>
                                                        <Text style={[styles.chipAvatarText, { color: primaryColor }]}>
                                                            {stu.firstName?.[0] || ''}{stu.lastName?.[0] || ''}
                                                        </Text>
                                                    </View>
                                                    <Text style={styles.chipStudentName}>
                                                        {stu.firstName} {stu.lastName}
                                                    </Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                ) : (
                                    <View style={styles.studentRow}>
                                        <View style={[styles.studentAvatar, { backgroundColor: '#f5f3ff' }]}>
                                            <Pin size={18} color="#7c3aed" />
                                        </View>
                                        <View>
                                            <Text style={[styles.studentName, { color: '#6d28d9' }]}>
                                                {isIndicacion ? 'Indicación General' : 'Nota Institucional / General'}
                                            </Text>
                                            <Text style={styles.timestampText}>{formatDate(log.date)}</Text>
                                        </View>
                                    </View>
                                )}

                                {/* Título y Descripción */}
                                <Text style={styles.logTitle}>{log.title}</Text>
                                <Text style={styles.logDescription}>{log.description}</Text>

                                {/* ─── Galería de Fotos / Videos Adjuntos ──────────── */}
                                {log.mediaUrls && log.mediaUrls.length > 0 && (
                                    <View style={styles.mediaContainer}>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mediaScroll}>
                                            {log.mediaUrls.map((mUrl, mIdx) => {
                                                const fullUrl = buildMediaUrl(mUrl);
                                                const isVideo = isVideoUrl(mUrl);

                                                return (
                                                    <TouchableOpacity
                                                        key={mIdx}
                                                        style={styles.mediaThumbWrapper}
                                                        onPress={() => handleDownloadOrOpen(fullUrl)}
                                                        activeOpacity={0.8}
                                                    >
                                                        {isVideo ? (
                                                            <View style={[styles.mediaThumb, styles.videoThumb]}>
                                                                <Video size={28} color="#ffffff" />
                                                                <Text style={styles.videoLabel}>Video</Text>
                                                            </View>
                                                        ) : (
                                                            <Image
                                                                source={{ uri: fullUrl }}
                                                                style={styles.mediaThumb}
                                                                resizeMode="cover"
                                                            />
                                                        )}
                                                        <View style={styles.downloadPill}>
                                                            <Download size={12} color="#ffffff" />
                                                        </View>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </ScrollView>
                                    </View>
                                )}

                                {/* Acción Tomada */}
                                {log.actionTaken && (
                                    <View style={styles.actionTakenBox}>
                                        <CheckCircle2 size={16} color="#16a34a" style={{ marginTop: 2, marginRight: 8 }} />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.actionTakenTitle}>Acción o Medida:</Text>
                                            <Text style={styles.actionTakenText}>{log.actionTaken}</Text>
                                        </View>
                                    </View>
                                )}

                                {/* Nota Confidencial de Administración */}
                                {isAdmin && log.privateNotes && (
                                    <View style={styles.privateNotesBox}>
                                        <Lock size={14} color="#d97706" style={{ marginTop: 2, marginRight: 8 }} />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.privateNotesTitle}>Nota Privada de Dirección:</Text>
                                            <Text style={styles.privateNotesText}>{log.privateNotes}</Text>
                                        </View>
                                    </View>
                                )}

                                {/* Footer con Autor */}
                                <View style={styles.cardFooter}>
                                    <View style={styles.authorBadge}>
                                        <User size={13} color="#94a3b8" />
                                        <Text style={styles.authorText}>
                                            Reportado por:{' '}
                                            <Text style={{ fontWeight: '700', color: '#475569' }}>
                                                {log.authorName || 'Personal'}
                                            </Text>{' '}
                                            ({log.authorRole === 'OWNER' ? 'Dirección' : log.authorRole === 'ADMIN' ? 'Administración' : 'Docente'})
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>

            {/* ═══════════════════════════════════════════════════════════════════════
                MODAL DE CREACIÓN DE REPORTE
            ═══════════════════════════════════════════════════════════════════════ */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    {/* Header del Modal */}
                    <LinearGradient colors={[primaryColor, isPreschool ? '#f472b6' : '#3b82f6']} style={styles.modalHeader}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.modalHeaderTitle}>Nuevo Registro en Bitácora</Text>
                            <Text style={styles.modalHeaderSubtitle}>Solo visible para profesoras y directivos</Text>
                        </View>
                        <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                            <X size={24} color="#ffffff" />
                        </TouchableOpacity>
                    </LinearGradient>

                    <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                        {/* Tipo de Registro */}
                        <Text style={styles.fieldLabel}>Tipo de Entrada</Text>
                        <View style={styles.typeSelectorRow}>
                            <TouchableOpacity
                                style={[styles.typeOption, formType === 'NOVEDAD' && styles.typeOptionActive]}
                                onPress={() => setFormType('NOVEDAD')}
                            >
                                <Text style={[styles.typeOptionText, formType === 'NOVEDAD' && styles.typeOptionTextActive]}>
                                    Novedad
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.typeOption, formType === 'INCIDENTE' && styles.typeOptionActive]}
                                onPress={() => setFormType('INCIDENTE')}
                            >
                                <Text style={[styles.typeOptionText, formType === 'INCIDENTE' && styles.typeOptionTextActive]}>
                                    Incidente
                                </Text>
                            </TouchableOpacity>

                            {isAdmin && (
                                <TouchableOpacity
                                    style={[styles.typeOption, formType === 'INDICACION' && styles.typeOptionActiveIndicacion]}
                                    onPress={() => setFormType('INDICACION')}
                                >
                                    <Text style={[styles.typeOptionText, formType === 'INDICACION' && styles.typeOptionTextActiveIndicacion]}>
                                        Indicación Dirección
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Nivel de Urgencia */}
                        <Text style={styles.fieldLabel}>Severidad / Prioridad</Text>
                        <View style={styles.severitySelectorRow}>
                            {(['LOW', 'MEDIUM', 'HIGH'] as const).map((sev) => {
                                const active = formSeverity === sev;
                                const label = sev === 'LOW' ? 'Leve / Normal' : sev === 'MEDIUM' ? 'Moderado' : 'Urgente / Crítico';
                                const activeStyle = sev === 'LOW' ? styles.severityOptionActiveLow : sev === 'MEDIUM' ? styles.severityOptionActiveMed : styles.severityOptionActiveHigh;
                                return (
                                    <TouchableOpacity
                                        key={sev}
                                        style={[styles.severityOption, active && activeStyle]}
                                        onPress={() => setFormSeverity(sev)}
                                    >
                                        <Text style={[styles.severityOptionText, active && { fontWeight: '700', color: '#0f172a' }]}>
                                            {label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* ─── SELECTOR MULTIPLE DE ALUMNOS (TRIGGER) ────────── */}
                        <View style={styles.studentFieldHeader}>
                            <Text style={styles.fieldLabel}>Alumnos Involucrados</Text>
                            <Text style={styles.studentFieldHint}>Puedes escoger uno o varios</Text>
                        </View>

                        <TouchableOpacity
                            style={styles.pickerTrigger}
                            onPress={() => {
                                setStudentSearchText('');
                                setStudentPickerVisible(true);
                            }}
                            activeOpacity={0.8}
                        >
                            <View style={{ flex: 1 }}>
                                {formStudentIds.length === 0 ? (
                                    <View style={styles.pickerTriggerContent}>
                                        <Pin size={16} color="#7c3aed" style={{ marginRight: 8 }} />
                                        <Text style={styles.pickerTriggerTextGeneral}>
                                            General (Sin alumno específico / Todo el centro)
                                        </Text>
                                    </View>
                                ) : (
                                    <View>
                                        <View style={styles.pickerTriggerContent}>
                                            <Users size={16} color={primaryColor} style={{ marginRight: 8 }} />
                                            <Text style={[styles.pickerTriggerTextSelected, { color: primaryColor }]}>
                                                {formStudentIds.length === 1
                                                    ? `${selectedStudentsList[0]?.firstName || ''} ${selectedStudentsList[0]?.lastName || ''}`
                                                    : `${formStudentIds.length} alumnos seleccionados`}
                                            </Text>
                                        </View>
                                        {formStudentIds.length > 1 && (
                                            <View style={styles.triggerChipsRow}>
                                                {selectedStudentsList.map((stu) => (
                                                    <View key={stu.id} style={styles.triggerChip}>
                                                        <Text style={styles.triggerChipText}>
                                                            {stu.firstName} {stu.lastName?.[0]}.
                                                        </Text>
                                                    </View>
                                                ))}
                                            </View>
                                        )}
                                    </View>
                                )}
                            </View>
                            <ChevronDown size={18} color="#64748b" />
                        </TouchableOpacity>

                        {/* Título */}
                        <Text style={styles.fieldLabel}>Título o Asunto *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej: Raspón leve en patio de juegos / Reposo hoy"
                            placeholderTextColor="#94a3b8"
                            value={formTitle}
                            onChangeText={setFormTitle}
                            maxLength={150}
                        />

                        {/* Descripción */}
                        <Text style={styles.fieldLabel}>Descripción Detallada *</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe qué ocurrió, la hora, cómo se encuentran los párvulos o las indicaciones a seguir..."
                            placeholderTextColor="#94a3b8"
                            value={formDescription}
                            onChangeText={setFormDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />

                        {/* ─── SECCIÓN FOTOS Y VIDEOS ADJUNTOS ───────────────── */}
                        <View style={styles.mediaSectionHeader}>
                            <Text style={styles.fieldLabel}>Fotografías o Videos (Máx. {MAX_MEDIA})</Text>
                            <TouchableOpacity
                                style={styles.attachBtn}
                                onPress={handlePickMedia}
                                disabled={mediaItems.length >= MAX_MEDIA}
                            >
                                <Camera size={16} color={primaryColor} />
                                <Text style={[styles.attachBtnText, { color: primaryColor }]}>
                                    Adjuntar ({mediaItems.length}/{MAX_MEDIA})
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {mediaItems.length > 0 && (
                            <View style={styles.mediaPreviewRow}>
                                {mediaItems.map((item, idx) => (
                                    <View key={idx} style={styles.previewThumbContainer}>
                                        {item.type === 'video' ? (
                                            <View style={[styles.previewThumb, styles.videoPreviewThumb]}>
                                                <Video size={24} color="white" />
                                                <Text style={styles.videoPreviewLabel}>Video</Text>
                                            </View>
                                        ) : (
                                            <Image source={{ uri: item.uri }} style={styles.previewThumb} resizeMode="cover" />
                                        )}
                                        <TouchableOpacity
                                            style={styles.removeMediaBtn}
                                            onPress={() => removeMediaItem(idx)}
                                        >
                                            <X size={12} color="white" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}

                        {/* Acción Tomada / Instrucciones */}
                        <Text style={styles.fieldLabel}>Acción Tomada / Indicación a Seguir</Text>
                        <TextInput
                            style={[styles.input, { height: 75 }]}
                            placeholder="Ej: Se limpió con suero y se aplicó árnica. Avisar al momento del retiro."
                            placeholderTextColor="#94a3b8"
                            value={formActionTaken}
                            onChangeText={setFormActionTaken}
                            multiline
                            textAlignVertical="top"
                        />

                        {/* Notas Confidenciales de Admin */}
                        {isAdmin && (
                            <>
                                <Text style={styles.fieldLabel}>Nota Administrativa Confidencial (Solo Dirección)</Text>
                                <TextInput
                                    style={[styles.input, { height: 60 }]}
                                    placeholder="Detalles legales o financieros internos..."
                                    placeholderTextColor="#94a3b8"
                                    value={formPrivateNotes}
                                    onChangeText={setFormPrivateNotes}
                                    multiline
                                    textAlignVertical="top"
                                />
                            </>
                        )}

                        <View style={{ height: 30 }} />
                    </ScrollView>

                    {/* Footer de Acciones del Modal */}
                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => setModalVisible(false)}
                            disabled={saving}
                        >
                            <Text style={styles.cancelBtnText}>Cancelar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.saveBtn, { backgroundColor: primaryColor }, saving && { opacity: 0.7 }]}
                            onPress={handleSaveLog}
                            disabled={saving}
                        >
                            {saving ? (
                                <ActivityIndicator size="small" color="#fff" />
                            ) : (
                                <Text style={styles.saveBtnText}>Guardar en Bitácora</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ─── SUB-MODAL: SELECTOR MÚLTIPLE DE ALUMNOS CON BUSCADOR SÓLIDO ─── */}
                <Modal
                    visible={studentPickerVisible}
                    animationType="fade"
                    transparent={true}
                    onRequestClose={() => setStudentPickerVisible(false)}
                >
                    <View style={styles.subModalOverlay}>
                        <View style={styles.subModalCard}>
                            {/* Cabecera del Buscador */}
                            <View style={styles.subModalHeader}>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.subModalTitle}>Seleccionar Alumnos</Text>
                                    <Text style={styles.subModalSubtitle}>Marca uno o varios párvulos involucrados</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => setStudentPickerVisible(false)}
                                    style={styles.subModalCloseBtn}
                                >
                                    <X size={20} color="#334155" />
                                </TouchableOpacity>
                            </View>

                            {/* Barra de Búsqueda */}
                            <View style={styles.searchBarBox}>
                                <Search size={18} color="#64748b" style={{ marginRight: 8 }} />
                                <TextInput
                                    style={styles.searchBarInput}
                                    placeholder="Escribe para filtrar por nombre..."
                                    placeholderTextColor="#94a3b8"
                                    value={studentSearchText}
                                    onChangeText={setStudentSearchText}
                                    autoCorrect={false}
                                />
                                {studentSearchText.length > 0 && (
                                    <TouchableOpacity onPress={() => setStudentSearchText('')}>
                                        <X size={16} color="#94a3b8" />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Barra de Acciones Rápidas (Marcar / Desmarcar todos) */}
                            <View style={styles.quickSelectBar}>
                                <Text style={styles.quickSelectCount}>
                                    {formStudentIds.length === 0
                                        ? 'Modo: General (sin alumno)'
                                        : `${formStudentIds.length} marcado(s)`}
                                </Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    {formStudentIds.length > 0 && (
                                        <TouchableOpacity onPress={clearStudentSelection}>
                                            <Text style={styles.quickActionText}>Limpiar</Text>
                                        </TouchableOpacity>
                                    )}
                                    <TouchableOpacity onPress={selectAllStudents}>
                                        <Text style={[styles.quickActionText, { color: primaryColor }]}>Marcar todos</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Chips de Seleccionados si existen */}
                            {selectedStudentsList.length > 0 && (
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectedChipsScroll}>
                                    {selectedStudentsList.map((stu) => (
                                        <TouchableOpacity
                                            key={stu.id}
                                            style={styles.selectedActiveChip}
                                            onPress={() => toggleStudentSelection(stu.id)}
                                        >
                                            <Text style={styles.selectedActiveChipText}>
                                                {stu.firstName} {stu.lastName?.[0]}.
                                            </Text>
                                            <X size={12} color="#1e293b" style={{ marginLeft: 4 }} />
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}

                            {/* Lista de Alumnos */}
                            <ScrollView style={styles.studentListScroll} showsVerticalScrollIndicator={true}>
                                {/* Opción General */}
                                <TouchableOpacity
                                    style={[styles.studentListItem, formStudentIds.length === 0 && styles.studentListItemSelected]}
                                    onPress={clearStudentSelection}
                                >
                                    <View style={[styles.listAvatar, { backgroundColor: '#f1f5f9' }]}>
                                        <Pin size={16} color="#7c3aed" />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={[styles.studentListTitle, formStudentIds.length === 0 && { color: primaryColor, fontWeight: '800' }]}>
                                            General (Sin estudiante específico)
                                        </Text>
                                        <Text style={styles.studentListSub}>Aplica a todo el centro o indicación global</Text>
                                    </View>
                                    <View style={[styles.checkboxCircle, formStudentIds.length === 0 && { backgroundColor: primaryColor, borderColor: primaryColor }]}>
                                        {formStudentIds.length === 0 && <Check size={14} color="#ffffff" />}
                                    </View>
                                </TouchableOpacity>

                                {searchedStudents.map((stu) => {
                                    const isSelected = formStudentIds.includes(stu.id);
                                    return (
                                        <TouchableOpacity
                                            key={stu.id}
                                            style={[styles.studentListItem, isSelected && styles.studentListItemSelected]}
                                            onPress={() => toggleStudentSelection(stu.id)}
                                        >
                                            <View style={[styles.listAvatar, { backgroundColor: '#fce7f3' }]}>
                                                <Text style={[styles.listAvatarText, { color: primaryColor }]}>
                                                    {stu.firstName[0]}{stu.lastName[0]}
                                                </Text>
                                            </View>
                                            <View style={{ flex: 1, marginLeft: 12 }}>
                                                <Text style={[styles.studentListTitle, isSelected && { color: primaryColor, fontWeight: '800' }]}>
                                                    {stu.firstName} {stu.lastName}
                                                </Text>
                                                <Text style={styles.studentListSub}>Párvulo registrado</Text>
                                            </View>
                                            <View style={[styles.checkboxCircle, isSelected && { backgroundColor: primaryColor, borderColor: primaryColor }]}>
                                                {isSelected && <Check size={14} color="#ffffff" />}
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })}

                                {searchedStudents.length === 0 && (
                                    <View style={{ padding: 30, alignItems: 'center' }}>
                                        <Text style={{ color: '#94a3b8', fontSize: 14 }}>
                                            No se encontraron alumnos con ese nombre.
                                        </Text>
                                    </View>
                                )}
                            </ScrollView>

                            {/* Botón de Confirmación del Sub-modal */}
                            <TouchableOpacity
                                style={[styles.subModalConfirmBtn, { backgroundColor: primaryColor }]}
                                onPress={() => setStudentPickerVisible(false)}
                            >
                                <Text style={styles.subModalConfirmBtnText}>
                                    {formStudentIds.length === 0
                                        ? 'Listo (Modo General)'
                                        : `Confirmar Selección (${formStudentIds.length} ${formStudentIds.length === 1 ? 'alumno' : 'alumnos'})`}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </Modal>

            {/* ═══════════════════════════════════════════════════════════════════════
                MODAL DE CONFIRMACIÓN DE ELIMINACIÓN (VISIBLE, SIN BLOQUEOS DE NAVEGADOR)
            ═══════════════════════════════════════════════════════════════════════ */}
            <Modal
                visible={deleteModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setDeleteModalVisible(false)}
            >
                <View style={styles.subModalOverlay}>
                    <View style={styles.deleteConfirmCard}>
                        <View style={styles.deleteAlertIconBox}>
                            <AlertTriangle size={32} color="#dc2626" />
                        </View>
                        <Text style={styles.deleteConfirmTitle}>¿Eliminar este registro?</Text>
                        <Text style={styles.deleteConfirmText}>
                            Se eliminará permanentemente{' '}
                            <Text style={{ fontWeight: '700', color: '#0f172a' }}>"{itemToDelete?.title}"</Text>{' '}
                            de la bitácora privada junto con todas sus fotos o videos asociados.
                        </Text>

                        <View style={styles.deleteActionsRow}>
                            <TouchableOpacity
                                style={styles.deleteCancelBtn}
                                onPress={() => setDeleteModalVisible(false)}
                                disabled={deleting}
                            >
                                <Text style={styles.deleteCancelBtnText}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.deleteDoBtn, deleting && { opacity: 0.7 }]}
                                onPress={handleConfirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? (
                                    <ActivityIndicator size="small" color="#ffffff" />
                                ) : (
                                    <Text style={styles.deleteDoBtnText}>Eliminar Definitivamente</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
        backgroundColor: '#f8fafc',
    },
    header: {
        paddingTop: 54,
        paddingHorizontal: 20,
        paddingBottom: 20,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badgePrivado: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.22)',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 6,
    },
    badgePrivadoText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
        marginLeft: 5,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#ffffff',
    },
    headerSubtitle: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 2,
    },
    newBtn: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 100,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        marginLeft: 12,
    },
    newBtnText: {
        fontWeight: '700',
        fontSize: 14,
        marginLeft: 4,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 18,
    },
    metricCard: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderRadius: 16,
        paddingVertical: 10,
        paddingHorizontal: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    metricNumber: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0f172a',
    },
    metricLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748b',
        marginTop: 2,
    },
    filterBar: {
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
        paddingVertical: 10,
    },
    filterScroll: {
        paddingHorizontal: 16,
        gap: 8,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 100,
        backgroundColor: '#f1f5f9',
    },
    pillActive: {
        backgroundColor: '#0f172a',
    },
    pillText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    pillTextActive: {
        color: '#ffffff',
    },
    feedScroll: {
        flex: 1,
    },
    feedContent: {
        padding: 16,
        paddingBottom: 100,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 30,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#334155',
        marginTop: 12,
    },
    emptySubtitle: {
        fontSize: 13,
        color: '#94a3b8',
        textAlign: 'center',
        marginTop: 6,
        lineHeight: 18,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    typeBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    cardHeaderRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    urgencyBadge: {
        backgroundColor: '#fee2e2',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    urgencyText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#dc2626',
    },
    deleteBadgeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fecaca',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    deleteBadgeBtnText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#ef4444',
    },
    studentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    studentAvatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    studentAvatarText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#334155',
    },
    studentName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0f172a',
    },
    timestampText: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 1,
    },

    // ─── Renderizado de múltiples alumnos involucrados ─
    studentsInvolvedBox: {
        backgroundColor: '#f8fafc',
        borderRadius: 14,
        padding: 10,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    studentsInvolvedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    studentsInvolvedTitle: {
        flex: 1,
        fontSize: 12,
        fontWeight: '700',
        color: '#475569',
        marginLeft: 6,
    },
    studentsChipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    studentChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 100,
        paddingVertical: 3,
        paddingHorizontal: 8,
    },
    chipAvatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 6,
    },
    chipAvatarText: {
        fontSize: 9,
        fontWeight: '800',
    },
    chipStudentName: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1e293b',
    },

    logTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 6,
    },
    logDescription: {
        fontSize: 13,
        color: '#475569',
        lineHeight: 19,
        marginBottom: 10,
    },

    // ─── Galería de Fotos / Videos en la Card ────────────
    mediaContainer: {
        marginBottom: 12,
    },
    mediaScroll: {
        flexDirection: 'row',
    },
    mediaThumbWrapper: {
        position: 'relative',
        marginRight: 10,
        borderRadius: 14,
        overflow: 'hidden',
    },
    mediaThumb: {
        width: 110,
        height: 90,
        borderRadius: 14,
        backgroundColor: '#e2e8f0',
    },
    videoThumb: {
        backgroundColor: '#1e293b',
        alignItems: 'center',
        justifyContent: 'center',
    },
    videoLabel: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '700',
        marginTop: 4,
    },
    downloadPill: {
        position: 'absolute',
        bottom: 6,
        right: 6,
        backgroundColor: 'rgba(0,0,0,0.6)',
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },

    actionTakenBox: {
        flexDirection: 'row',
        backgroundColor: '#f0fdf4',
        borderWidth: 1,
        borderColor: '#bbf7d0',
        borderRadius: 12,
        padding: 10,
        marginBottom: 8,
    },
    actionTakenTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#166534',
    },
    actionTakenText: {
        fontSize: 12,
        color: '#15803d',
        marginTop: 2,
    },
    privateNotesBox: {
        flexDirection: 'row',
        backgroundColor: '#fffbeb',
        borderWidth: 1,
        borderColor: '#fde68a',
        borderRadius: 12,
        padding: 10,
        marginBottom: 8,
    },
    privateNotesTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#92400e',
    },
    privateNotesText: {
        fontSize: 12,
        color: '#b45309',
        marginTop: 2,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#f8fafc',
    },
    authorBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    authorText: {
        fontSize: 12,
        color: '#64748b',
    },

    // ─── Modal Styles ──────────────────────────────────
    modalContainer: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 16,
    },
    modalHeaderTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#ffffff',
    },
    modalHeaderSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.85)',
        marginTop: 2,
    },
    closeBtn: {
        padding: 6,
    },
    modalBody: {
        flex: 1,
        padding: 20,
        backgroundColor: '#ffffff',
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 6,
        marginTop: 14,
    },
    studentFieldHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginTop: 14,
        marginBottom: 6,
    },
    studentFieldHint: {
        fontSize: 11,
        color: '#64748b',
        fontWeight: '500',
    },
    typeSelectorRow: {
        flexDirection: 'row',
        gap: 8,
    },
    typeOption: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#e2e8f0',
    },
    typeOptionActive: {
        backgroundColor: '#eff6ff',
        borderColor: '#3b82f6',
    },
    typeOptionActiveIndicacion: {
        backgroundColor: '#f5f3ff',
        borderColor: '#8b5cf6',
    },
    typeOptionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
    },
    typeOptionTextActive: {
        color: '#1d4ed8',
        fontWeight: '700',
    },
    typeOptionTextActiveIndicacion: {
        color: '#6d28d9',
        fontWeight: '700',
    },
    severitySelectorRow: {
        flexDirection: 'row',
        gap: 8,
    },
    severityOption: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 10,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    severityOptionActiveLow: {
        backgroundColor: '#e0f2fe',
        borderColor: '#38bdf8',
    },
    severityOptionActiveMed: {
        backgroundColor: '#fef3c7',
        borderColor: '#f59e0b',
    },
    severityOptionActiveHigh: {
        backgroundColor: '#fee2e2',
        borderColor: '#ef4444',
    },
    severityOptionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
    },
    pickerTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    pickerTriggerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pickerTriggerTextGeneral: {
        fontSize: 13,
        color: '#64748b',
        fontWeight: '600',
    },
    pickerTriggerTextSelected: {
        fontSize: 14,
        fontWeight: '700',
    },
    triggerChipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginTop: 6,
    },
    triggerChip: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    triggerChipText: {
        fontSize: 11,
        color: '#334155',
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#ffffff',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 14,
        color: '#0f172a',
    },
    textArea: {
        height: 90,
    },

    // ─── Adjuntos en Modal ──────────────────────────────
    mediaSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 14,
        marginBottom: 6,
    },
    attachBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 100,
        backgroundColor: '#fdf2f8',
        borderWidth: 1,
        borderColor: '#fbcfe8',
    },
    attachBtnText: {
        fontSize: 12,
        fontWeight: '700',
    },
    mediaPreviewRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    previewThumbContainer: {
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
    },
    previewThumb: {
        width: 80,
        height: 80,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
    },
    videoPreviewThumb: {
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
    },
    videoPreviewLabel: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '700',
        marginTop: 2,
    },
    removeMediaBtn: {
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: '#ef4444',
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },

    modalFooter: {
        flexDirection: 'row',
        gap: 12,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
        backgroundColor: '#ffffff',
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
    },
    cancelBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    saveBtn: {
        flex: 2,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
    },

    // ─── Sub-Modal Sólido de Selección Múltiple ─────────
    subModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
    },
    subModalCard: {
        width: '100%',
        maxWidth: 500,
        maxHeight: '85%',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    subModalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    subModalTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0f172a',
    },
    subModalSubtitle: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    subModalCloseBtn: {
        padding: 6,
        backgroundColor: '#f1f5f9',
        borderRadius: 100,
    },
    searchBarBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 10,
    },
    searchBarInput: {
        flex: 1,
        fontSize: 14,
        color: '#0f172a',
    },
    quickSelectBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 4,
        marginBottom: 8,
    },
    quickSelectCount: {
        fontSize: 12,
        fontWeight: '700',
        color: '#475569',
    },
    quickActionText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748b',
    },
    selectedChipsScroll: {
        maxHeight: 36,
        marginBottom: 8,
    },
    selectedActiveChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        borderRadius: 100,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginRight: 6,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    selectedActiveChipText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#0f172a',
    },
    studentListScroll: {
        maxHeight: 300,
    },
    studentListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 14,
        marginBottom: 6,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    studentListItemSelected: {
        backgroundColor: '#fdf2f8',
        borderColor: '#fbcfe8',
    },
    listAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    listAvatarText: {
        fontSize: 13,
        fontWeight: '800',
    },
    studentListTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1e293b',
    },
    studentListSub: {
        fontSize: 11,
        color: '#94a3b8',
        marginTop: 1,
    },
    checkboxCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    subModalConfirmBtn: {
        marginTop: 14,
        paddingVertical: 13,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    subModalConfirmBtnText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#ffffff',
    },

    // ─── Modal de Confirmación de Eliminación ────────────
    deleteConfirmCard: {
        width: '100%',
        maxWidth: 420,
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    deleteAlertIconBox: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#fee2e2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    deleteConfirmTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 8,
        textAlign: 'center',
    },
    deleteConfirmText: {
        fontSize: 13,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 20,
    },
    deleteActionsRow: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    deleteCancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
    },
    deleteCancelBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    deleteDoBtn: {
        flex: 1.4,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#dc2626',
        alignItems: 'center',
    },
    deleteDoBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
    },
});
