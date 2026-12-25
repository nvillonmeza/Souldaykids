import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { Star, Info } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../lib/api';

export default function GradesScreen() {
    const [grades, setGrades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGrades = async () => {
        try {
            const res = await api.get('/grades/my-grades');
            setGrades(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrades();
    }, []);

    const renderItem = ({ item, index }: { item: any, index: number }) => {
        const isGood = item.score >= 7; // Assuming 7 is passing/good

        return (
            <View style={styles.card}>
                <View style={styles.cardLeft}>
                    <LinearGradient
                        colors={isGood ? ['#dcfce7', '#bbf7d0'] : ['#fee2e2', '#fecaca']}
                        style={styles.subjectIcon}
                    >
                        <Star size={20} color={isGood ? '#166534' : '#991b1b'} />
                    </LinearGradient>
                </View>

                <View style={styles.cardMain}>
                    <Text style={styles.subjectName}>{item.courseSubject?.subject?.name}</Text>
                    <Text style={styles.termText}>{item.term} • Periodo 2026</Text>
                    {item.comments && (
                        <View style={styles.commentRow}>
                            <Text style={styles.comments} numberOfLines={1}>&quot;{item.comments}&quot;</Text>
                        </View>
                    )}
                </View>

                <View style={styles.cardRight}>
                    <Text style={[styles.scoreValue, { color: isGood ? '#16a34a' : '#dc2626' }]}>
                        {Number(item.score).toFixed(1)}
                    </Text>
                    <Text style={styles.scoreLabel}>Promedio</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Calificaciones</Text>
                <Text style={styles.headerSubtitle}>Tus resultados académicos actuales</Text>
            </View>

            {loading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                </View>
            ) : grades.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Info size={48} color="#cbd5e1" />
                    <Text style={styles.emptyText}>Aún no tienes notas registradas.</Text>
                </View>
            ) : (
                <FlatList
                    data={grades}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={fetchGrades} tintColor="#3b82f6" />
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        paddingTop: 80,
        paddingHorizontal: 24,
        paddingBottom: 24,
        backgroundColor: 'white',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 4,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 20,
        paddingBottom: 100,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 12,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    cardLeft: {
        marginRight: 16,
    },
    subjectIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardMain: {
        flex: 1,
    },
    subjectName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
    },
    termText: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 2,
    },
    commentRow: {
        marginTop: 8,
        backgroundColor: '#f8fafc',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    comments: {
        fontSize: 11,
        color: '#64748b',
        fontStyle: 'italic',
    },
    cardRight: {
        alignItems: 'center',
        paddingLeft: 12,
        borderLeftWidth: 1,
        borderLeftColor: '#f1f5f9',
    },
    scoreValue: {
        fontSize: 22,
        fontWeight: '900',
    },
    scoreLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: '#cbd5e1',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 100,
    },
    emptyText: {
        color: '#94a3b8',
        fontSize: 16,
        marginTop: 16,
        fontWeight: '500',
    }
});
