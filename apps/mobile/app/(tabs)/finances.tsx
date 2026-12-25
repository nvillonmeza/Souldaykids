import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { CreditCard, ArrowUpRight, DollarSign, Calendar, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../lib/api';

export default function FinancesScreen() {
    const [invoices, setInvoices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchFinances = async () => {
        try {
            const res = await api.get('/finance/invoices');
            setInvoices(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFinances();
    }, []);

    // Dynamically calculate pending total debt using real schema fields
    const totalDebt = invoices.reduce((acc, inv) => {
        const isPaid = inv.status === 'PAID';
        return acc + (isPaid ? 0 : Number(inv.amount || 0));
    }, 0);

    const pendingInvoice = invoices.find(inv => inv.status !== 'PAID');

    const handlePayPending = () => {
        if (pendingInvoice) {
            router.push({
                pathname: '/finances/pay',
                params: {
                    id: pendingInvoice.id,
                    amount: pendingInvoice.amount,
                    concept: pendingInvoice.concept
                }
            });
        } else {
            Alert.alert('Sin Deudas', 'No tienes pagos pendientes por realizar en este momento.');
        }
    };

    const renderItem = ({ item }: { item: any }) => {
        const isPaid = item.status === 'PAID';
        const balance = isPaid ? 0 : Number(item.amount || 0);

        return (
            <TouchableOpacity 
                style={styles.card}
                onPress={() => !isPaid && router.push({
                    pathname: '/finances/pay',
                    params: { id: item.id, amount: item.amount, concept: item.concept }
                })}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.descRow}>
                        <View style={[styles.typeIcon, { backgroundColor: isPaid ? '#f0fdf4' : '#fff7ed' }]}>
                            <DollarSign size={18} color={isPaid ? '#10b981' : '#f59e0b'} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.description} numberOfLines={1}>{item.concept || 'Cuota Escolar'}</Text>
                            <View style={styles.dateRow}>
                                <Calendar size={12} color="#94a3b8" />
                                <Text style={styles.dateText}>Vence: {new Date(item.dueDate).toLocaleDateString()}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.statusBadge, isPaid ? styles.paidBadge : styles.pendingBadge]}>
                        <Text style={[styles.statusText, isPaid ? styles.paidText : styles.pendingText]}>
                            {isPaid ? 'Pagado' : 'Pendiente'}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <View>
                        <Text style={styles.amountLabel}>Monto Final</Text>
                        <Text style={styles.amountValue}>${Number(item.amount || 0).toFixed(2)}</Text>
                    </View>
                    {balance > 0 && (
                        <View style={styles.balanceContainer}>
                            <Text style={styles.balanceLabel}>Saldo Pendiente</Text>
                            <Text style={styles.balanceValue}>${balance.toFixed(2)}</Text>
                        </View>
                    )}
                    <ChevronRight size={20} color="#cbd5e1" />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#059669', '#10b981']} style={styles.walletHeader}>
                <Text style={styles.walletLabel}>Deuda Total Pendiente</Text>
                <Text style={styles.walletAmount}>${totalDebt.toFixed(2)}</Text>

                <View style={styles.walletActions}>
                    <TouchableOpacity style={styles.payBtn} onPress={handlePayPending}>
                        <Text style={styles.payBtnText}>Ir a Pagar</Text>
                        <ArrowUpRight size={16} color="white" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Tus Facturas</Text>
                {loading ? (
                    <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 40 }} />
                ) : invoices.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <CreditCard size={48} color="#cbd5e1" />
                        <Text style={styles.emptyText}>No tienes facturas generadas.</Text>
                    </View>
                ) : (
                    <FlatList
                        data={invoices}
                        renderItem={renderItem}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl refreshing={loading} onRefresh={fetchFinances} tintColor="#10b981" />
                        }
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    walletHeader: {
        paddingTop: 80,
        paddingBottom: 40,
        paddingHorizontal: 24,
        alignItems: 'center',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
    },
    walletLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '600',
    },
    walletAmount: {
        color: 'white',
        fontSize: 42,
        fontWeight: '900',
        marginTop: 8,
    },
    walletActions: {
        marginTop: 24,
    },
    payBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 100,
    },
    payBtnText: {
        color: 'white',
        fontWeight: '700',
        fontSize: 14,
    },
    content: {
        flex: 1,
        paddingTop: 32,
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1e293b',
        marginBottom: 20,
    },
    list: {
        paddingBottom: 40,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 28,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 12,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    descRow: {
        flexDirection: 'row',
        gap: 12,
        flex: 1,
    },
    typeIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    description: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0f172a',
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    dateText: {
        fontSize: 11,
        color: '#94a3b8',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    paidBadge: {
        backgroundColor: '#dcfce7',
    },
    pendingBadge: {
        backgroundColor: '#fee2e2',
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    paidText: {
        color: '#166534',
    },
    pendingText: {
        color: '#991b1b',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#f8fafc',
        paddingTop: 16,
    },
    amountLabel: {
        fontSize: 10,
        color: '#94a3b8',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    amountValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1e293b',
        marginTop: 2,
    },
    balanceContainer: {
        alignItems: 'flex-end',
    },
    balanceLabel: {
        fontSize: 10,
        color: '#ef4444',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    balanceValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#ef4444',
        marginTop: 2,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 60,
    },
    emptyText: {
        color: '#94a3b8',
        fontSize: 16,
        marginTop: 16,
        fontWeight: '500',
    }
});
