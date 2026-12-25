import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image, ScrollView, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Upload, CheckCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../../lib/api';

export default function PayScreen() {
    const { id, amount, concept } = useLocalSearchParams();
    const router = useRouter();
    const [method, setMethod] = useState('');
    const [reference, setReference] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 1,
            base64: true,
        });

        if (!result.canceled) {
            setImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
        }
    };

    const handleSubmit = async () => {
        if (!method || !reference) {
            Alert.alert('Error', 'Por favor complete todos los campos');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/finance/payments', {
                invoiceId: id,
                amount: amount,
                method: method,
                reference: reference,
                proofUrl: image // In real app, upload to S3 first and send URL
            });
            Alert.alert('Éxito', 'Pago registrado correctamente. Será verificado pronto.', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (error) {
            Alert.alert('Error', 'No se pudo registrar el pago');
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color="#1e293b" />
                </TouchableOpacity>
                <Text style={styles.title}>Registrar Pago</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.summaryCard}>
                    <Text style={styles.label}>Concepto</Text>
                    <Text style={styles.value}>{concept}</Text>
                    <View style={styles.divider} />
                    <Text style={styles.label}>Monto a Pagar</Text>
                    <Text style={styles.amount}>${amount}</Text>
                </View>

                <Text style={styles.sectionTitle}>Método de Pago</Text>
                <View style={styles.methods}>
                    {['TRANSFER', 'DEPOSIT', 'CASH'].map((m) => (
                        <TouchableOpacity
                            key={m}
                            style={[styles.methodBtn, method === m && styles.methodActive]}
                            onPress={() => setMethod(m)}
                        >
                            <Text style={[styles.methodText, method === m && styles.methodTextActive]}>
                                {m === 'TRANSFER' ? 'Transferencia' : m === 'DEPOSIT' ? 'Depósito' : 'Efectivo'}
                            </Text>
                            {method === m && <CheckCircle size={16} color="white" />}
                        </TouchableOpacity>
                    ))}
                </View>

                {method && (
                    <>
                        <Text style={styles.sectionTitle}>Detalles del Comprobante</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Número de Referencia / Comprobante"
                            value={reference}
                            onChangeText={setReference}
                        />

                        <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
                            {image ? (
                                <Image source={{ uri: image }} style={styles.preview} />
                            ) : (
                                <>
                                    <Upload size={24} color="#64748b" />
                                    <Text style={styles.uploadText}>Subir foto del comprobante</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </>
                )}

                <TouchableOpacity
                    style={[styles.submitBtn, (!method || !reference) && styles.disabled]}
                    onPress={handleSubmit}
                    disabled={!method || !reference || submitting}
                >
                    {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.submitText}>Enviar Pago</Text>}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 24, paddingTop: 60, backgroundColor: 'white' },
    backBtn: { marginRight: 16 },
    title: { fontSize: 20, fontWeight: '700', color: '#1e293b' },
    content: { padding: 24 },
    summaryCard: { backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, elevation: 2 },
    label: { fontSize: 13, color: '#64748b', marginBottom: 4 },
    value: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
    divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 12 },
    amount: { fontSize: 24, fontWeight: '800', color: '#2563eb' },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
    methods: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginBottom: 24 },
    methodBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0', flexDirection: 'row', alignItems: 'center', gap: 8 },
    methodActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
    methodText: { fontWeight: '600', color: '#64748b' },
    methodTextActive: { color: 'white' },
    input: { backgroundColor: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16, fontSize: 16 },
    uploadBtn: { height: 150, backgroundColor: 'white', borderRadius: 16, borderWidth: 1, borderColor: '#cbd5e1', borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginBottom: 32, overflow: 'hidden' },
    uploadText: { color: '#64748b', marginTop: 8 },
    preview: { width: '100%', height: '100%' },
    submitBtn: { backgroundColor: '#2563eb', padding: 18, borderRadius: 16, alignItems: 'center' },
    submitText: { color: 'white', fontWeight: '800', fontSize: 16 },
    disabled: { backgroundColor: '#94a3b8' }
});
