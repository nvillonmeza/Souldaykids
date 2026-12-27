import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Image, Modal, ActivityIndicator, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { User, Phone, Shield, AlertTriangle, X, Search, ShieldAlert, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '@/lib/api';

export default function StudentsScreen() {
    const router = useRouter();
    const { tenant, role } = useAuth();
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [pickups, setPickups] = useState<any[]>([]);
    const [medical, setMedical] = useState<any>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await api.get('/students');
            setStudents(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleStudentPress = async (student: any) => {
        setSelectedStudent(student);
        setDetailLoading(true);
        try {
            const [pickRes, medRes] = await Promise.all([
                api.get(`/students/${student.id}/safety/pickups`),
                api.get(`/students/${student.id}/safety/medical`)
            ]);
            setPickups(pickRes.data);
            setMedical(medRes.data || {});
        } catch (error) {
            console.error(error);
        } finally {
            setDetailLoading(false);
        }
    };

    const closeModal = () => {
        setSelectedStudent(null);
        setPickups([]);
        setMedical(null);
    };

    const isPreschool = tenant?.educationLevel === 'PRESCHOOL';
    const primaryColor = isPreschool ? '#ec4899' : '#2563eb';

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={primaryColor} /></View>;

    return (
        <View style={styles.container}>
            <LinearGradient colors={[primaryColor, isPreschool ? '#f472b6' : '#60a5fa']} style={styles.header}>
                <Text style={styles.headerTitle}>Mis Alumnos</Text>
                <Text style={styles.headerSub}>Gestión y Contactos</Text>
            </LinearGradient>

            <ScrollView style={styles.content}>
                {students.map((stu) => (
                    <TouchableOpacity key={stu.id} style={styles.card} onPress={() => handleStudentPress(stu)}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{stu.firstName[0]}{stu.lastName[0]}</Text>
                        </View>
                        <View style={styles.cardInfo}>
                            <Text style={styles.name}>{stu.firstName} {stu.lastName}</Text>
                            <Text style={styles.subtext}>CI: {stu.identification}</Text>
                        </View>
                        <User size={20} color="#cbd5e1" />
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <Modal visible={!!selectedStudent} animationType="slide" presentationStyle="pageSheet">
                {selectedStudent && (
                    <View style={styles.modalContainer}>
                        <View style={[styles.modalHeader, { backgroundColor: primaryColor }]}>
                            <TouchableOpacity onPress={closeModal} style={styles.closeBtn}>
                                <X size={24} color="white" />
                            </TouchableOpacity>
                            <Text style={styles.modalTitle}>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                        </View>

                        {detailLoading ? (
                            <View style={styles.center}><ActivityIndicator size="large" color={primaryColor} /></View>
                        ) : (
                            <ScrollView style={styles.modalContent}>
                                {/* SECCIÓN DE SEGURIDAD (RETIROS) */}
                                <View style={styles.section}>
                                    <View style={styles.sectionHeader}>
                                        <Shield size={20} color={primaryColor} />
                                        <Text style={styles.sectionTitle}>Autorizados para Retirar</Text>
                                    </View>
                                    {pickups.length === 0 ? (
                                        <Text style={styles.emptyText}>No hay personas autorizadas registradas.</Text>
                                    ) : (
                                        pickups.map(p => (
                                            <View key={p.id} style={styles.pickupCard}>
                                                <View>
                                                    <Text style={styles.pickupName}>{p.firstName} {p.lastName}</Text>
                                                    <Text style={styles.pickupRel}>{p.relationship} • {p.identification}</Text>
                                                </View>
                                                <TouchableOpacity onPress={() => Linking.openURL(`tel:${p.phone}`)}>
                                                    <View style={[styles.callBtn, { backgroundColor: primaryColor + '20' }]}>
                                                        <Phone size={18} color={primaryColor} />
                                                    </View>
                                                </TouchableOpacity>
                                            </View>
                                        ))
                                    )}
                                </View>

                                {/* SECCIÓN MÉDICA */}
                                <View style={styles.section}>
                                    <View style={styles.sectionHeader}>
                                        <AlertTriangle size={20} color="#e11d48" />
                                        <Text style={styles.sectionTitle}>Alertas Médicas</Text>
                                    </View>
                                    <View style={styles.medicalCard}>
                                        <Text style={styles.label}>Alergias:</Text>
                                        <Text style={styles.value}>{medical?.allergies || "Ninguna registrada"}</Text>

                                        <Text style={[styles.label, { marginTop: 10 }]}>Restricciones Alimenticias:</Text>
                                        <Text style={styles.value}>{medical?.dietaryRestrictions || "Ninguna"}</Text>

                                        <Text style={[styles.label, { marginTop: 10 }]}>Pediatra:</Text>
                                        <Text style={styles.value}>{medical?.pediatricianName || "No registrado"} {medical?.pediatricianPhone ? `(${medical.pediatricianPhone})` : ""}</Text>
                                    </View>
                                </View>

                                {/* ACCESO DIRECTO A BITÁCORA PRIVADA */}
                                {(role === 'ADMIN' || role === 'OWNER' || role === 'TEACHER') && (
                                    <View style={[styles.section, { marginBottom: 40 }]}>
                                        <TouchableOpacity
                                            style={styles.privateLogActionBtn}
                                            onPress={() => {
                                                closeModal();
                                                router.push('/(tabs)/staff-log' as any);
                                            }}
                                        >
                                            <View style={styles.privateLogIconBox}>
                                                <ShieldAlert size={20} color="#db2777" />
                                            </View>
                                            <View style={{ flex: 1, marginLeft: 12 }}>
                                                <Text style={styles.privateLogTitle}>Bitácora Privada & Novedades</Text>
                                                <Text style={styles.privateLogSub}>Reportar o ver novedades internas de este alumno</Text>
                                            </View>
                                            <ChevronRight size={18} color="#94a3b8" />
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </ScrollView>
                        )}
                    </View>
                )}
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fdfcfe' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { padding: 30, paddingTop: 60, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: 'white' },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
    content: { padding: 20 },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#f1f5f9' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    avatarText: { fontSize: 16, fontWeight: '700', color: '#64748b' },
    cardInfo: { flex: 1 },
    name: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
    subtext: { fontSize: 13, color: '#94a3b8' },

    // Modal
    modalContainer: { flex: 1, backgroundColor: '#fdfcfe' },
    modalHeader: { padding: 20, paddingTop: 50, flexDirection: 'row', alignItems: 'center', gap: 16 },
    closeBtn: { padding: 4 },
    modalTitle: { fontSize: 20, fontWeight: '700', color: 'white' },
    modalContent: { padding: 20 },

    section: { marginBottom: 30 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1e293b' },
    emptyText: { fontStyle: 'italic', color: '#94a3b8' },

    pickupCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#f1f5f9' },
    pickupName: { fontSize: 15, fontWeight: '600', color: '#334155' },
    pickupRel: { fontSize: 13, color: '#64748b' },
    callBtn: { padding: 10, borderRadius: 20 },
    privateLogActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fdf2f8',
        borderWidth: 1.5,
        borderColor: '#fbcfe8',
        borderRadius: 16,
        padding: 14,
    },
    privateLogIconBox: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: '#fce7f3',
        alignItems: 'center',
        justifyContent: 'center',
    },
    privateLogTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#9d174d',
    },
    privateLogSub: {
        fontSize: 12,
        color: '#be185d',
        marginTop: 2,
    },

    medicalCard: { backgroundColor: '#fff1f2', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#fecdd3' },
    label: { fontSize: 12, fontWeight: '700', color: '#be123c', textTransform: 'uppercase' },
    value: { fontSize: 15, color: '#881337', marginTop: 2 },
});
