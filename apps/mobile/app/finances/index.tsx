import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react-native';
import api from '../../lib/api';
import { useAuth } from '@/context/AuthContext';

export default function FinancesScreen() {
    const { user, role } = useAuth();
    const router = useRouter();
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Assuming parent/student is linked to a studentId. 
    // In a real app, a parent might have multiple students. We'll fetch for the first one found or via context.
    // For now, let's assume the backend handles "my-invoices" or we pass a student ID.
    // Simplifying: Fetch invoices for the current user's linked student(s).

    // BUT, the API I made requires studentId: `students/:studentId/invoices`.
    // I need a way to get the student ID.
    // Let's assume the auth context or a separate endpoint provides it.
    // For this prototype, I'll fetch "my-students" first or use a hardcoded flow if needed.
    // Better: Add an endpoint `finance/my-invoices` in the controller that infers student from user.
    // Or just list all students for the guardian and pick one.

    // Let's go with: List invoices for the first student of the guardian for now.

    const [studentId, setStudentId] = useState<string | null>(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            // Reuse the logic from Home or similar to get linked students
            // This is a placeholder as I don't have a direct "get my students" endpoint ready in this session, 
            // but I know `api.get('/students')` returns students for the tenant/user context usually.
            const res = await api.get('/students');
            if (res.data && res.data.length > 0) {
                setStudentId(res.data[0].id);
                fetchInvoices(res.data[0].id);
            } else {
                setLoading(false);
            }
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    }

    const fetchInvoices = async (sId: string) => {
        try {
            const res = await api.get(`/finance/students/${sId}/invoices`);
            setInvoices(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        if (studentId) {
            setRefreshing(true);
            fetchInvoices(studentId);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PAID': return '#16a34a'; // Green
            case 'PENDING': return '#d97706'; // Amber
            case 'OVERDUE': return '#dc2626'; // Red
            default: return '#64748b';
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.concept}>{item.concept}</Text>
                    <Text style={styles.date}>Vence: {new Date(item.dueDate).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.badgeText, { color: getStatusColor(item.status) }]}>
                        {item.status === 'PAID' ? 'PAGADO' : item.status === 'OVERDUE' ? 'VENCIDO' : 'PENDIENTE'}
                    </Text>
                </View>
            </View>

            <View style={styles.cardBody}>
                <Text style={styles.amount}>${parseFloat(item.amount).toFixed(2)}</Text>
                {item.status !== 'PAID' && (
                    <TouchableOpacity
                        style={styles.payBtn}
                        onPress={() => router.push({ pathname: '/finances/pay', params: { id: item.id, amount: item.amount, concept: item.concept } })}
                    >
                        <Text style={styles.payText}>Pagar</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Mis Pagos</Text>
            </View>

            {loading ? (
                <View style={styles.center}><Text>Cargando información...</Text></View>
            ) : (
                <FlatList
                    data={invoices}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
                    ListEmptyComponent={<Text style={styles.empty}>No tienes pagos pendientes.</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    header: { padding: 24, paddingTop: 60, backgroundColor: 'white' },
    title: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
    list: { padding: 16 },
    card: { backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    concept: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
    date: { fontSize: 13, color: '#64748b', marginTop: 4 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontSize: 11, fontWeight: '700' },
    cardBody: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
    amount: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
    payBtn: { backgroundColor: '#2563eb', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
    payText: { color: 'white', fontWeight: '600' },
    empty: { textAlign: 'center', marginTop: 40, color: '#94a3b8' }
});
