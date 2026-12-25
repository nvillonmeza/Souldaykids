import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, KeyboardAvoidingView, Platform, ActivityIndicator, Dimensions, Image, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, LogIn, Eye, EyeOff, MessageCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [secureTextEntry, setSecureTextEntry] = useState(true);
    const [loading, setLoading] = useState(false);
    const [whatsappNumber, setWhatsappNumber] = useState('593983398847');
    const router = useRouter();
    const { login } = useAuth();

    useEffect(() => {
        // Cargar opcionalmente configuración de CMS si está disponible
        api.get('/globals/site-settings?depth=2')
            .then(res => {
                if (res.data && res.data.whatsappNumbers) {
                    const infoNumber = res.data.whatsappNumbers.find((n: any) => n.label.includes('Información'));
                    if (infoNumber) {
                        setWhatsappNumber(infoNumber.number.replace(/\D/g, ''));
                    }
                }
            })
            .catch(() => {
                // Silencioso en caso de fallo, usa el default
            });
    }, []);

    const handleLogin = async () => {
        if (!email || !password) return;
        setLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });
            const { access_token, user } = response.data;

            await login(access_token, user);
            
            if (password === 'SoulDayKids2026!') {
                alert('¡Atención! Has ingresado con una clave temporal. Por seguridad, cámbiala pronto en tu perfil.');
            }
            
            router.replace('/(tabs)');
        } catch (error) {
            console.error(error);
            alert('Credenciales incorrectas. Por favor, intente de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    const handleWhatsapp = () => {
        const url = `whatsapp://send?phone=${whatsappNumber}&text=Hola SoulDay Kids, necesito información general.`;
        Linking.canOpenURL(url).then(supported => {
            if (supported) {
                Linking.openURL(url);
            } else {
                Linking.openURL(`https://wa.me/${whatsappNumber}`);
            }
        });
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <LinearGradient colors={['#ec4899', '#f472b6']} style={styles.topShape} />

            <View style={styles.innerContainer}>
                <View style={styles.header}>
                    <Image 
                        source={require('../assets/images/logo.png')} 
                        style={styles.logo} 
                        resizeMode="contain" 
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Iniciar Sesión</Text>

                    <View style={styles.inputContainer}>
                        <Mail size={20} color="#94a3b8" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Correo Electrónico"
                            placeholderTextColor="#94a3b8"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Lock size={20} color="#94a3b8" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Contraseña"
                            placeholderTextColor="#94a3b8"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={secureTextEntry}
                        />
                        <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
                            {secureTextEntry ? (
                                <Eye size={20} color="#94a3b8" />
                            ) : (
                                <EyeOff size={20} color="#94a3b8" />
                            )}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <>
                                <Text style={styles.buttonText}>Entrar al Portal</Text>
                                <LogIn size={20} color="white" />
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.forgotBtn}>
                        <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
                    </TouchableOpacity>
                </View>

                {/* Floating WhatsApp button */}
                <TouchableOpacity style={styles.whatsappFab} onPress={handleWhatsapp}>
                    <LinearGradient colors={['#25d366', '#128c7e']} style={styles.whatsappGradient}>
                        <MessageCircle size={28} color="white" />
                    </LinearGradient>
                </TouchableOpacity>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>© 2026 SoulDay Kids - Gestión Escolar</Text>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    topShape: {
        position: 'absolute',
        top: 0,
        width: width,
        height: 350,
        borderBottomLeftRadius: 60,
        borderBottomRightRadius: 60,
    },
    innerContainer: {
        flex: 1,
        paddingHorizontal: 30,
        zIndex: 1,
    },
    header: {
        marginTop: 65,
        alignItems: 'center',
        marginBottom: 35,
    },
    logo: {
        width: width > 420 ? 310 : 270,
        height: width > 420 ? 97 : 85,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 30,
        padding: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.1,
        shadowRadius: 30,
        elevation: 20,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1e293b',
        marginBottom: 24,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        paddingVertical: 16,
        fontSize: 15,
        color: '#1e293b',
        fontWeight: '500',
    },
    button: {
        backgroundColor: '#ec4899',
        flexDirection: 'row',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        gap: 12,
        shadowColor: '#ec4899',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    buttonDisabled: {
        backgroundColor: '#f9a8d4',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '800',
    },
    forgotBtn: {
        marginTop: 20,
        alignItems: 'center',
    },
    forgotText: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '600',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 30,
        alignItems: 'center',
    },
    footerText: {
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: '500',
    },
    whatsappFab: {
        position: 'absolute',
        bottom: 80,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        elevation: 10,
        shadowColor: '#128c7e',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    whatsappGradient: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
