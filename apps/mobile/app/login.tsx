import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, LogIn, Eye, EyeOff, MessageCircle, ShieldCheck } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const WHATSAPP_NUMBER = '593983398847';
const PRIVACY_URL = 'https://souldaykids.com/privacidad';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      showMessage('Campos incompletos', 'Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: cleanEmail,
        password,
      });
      const { access_token, user } = response.data;

      await login(access_token, user);

      if (password === 'Soulday2026!' || password === 'SoulDayKids2026!') {
        showMessage(
          'Clave temporal detectada',
          'Has ingresado con tu contraseña inicial. Por seguridad, puedes actualizarla con administración cuando lo necesites.',
        );
      }

      router.replace('/(tabs)');
    } catch (error: any) {
      const apiMsg =
        error?.response?.data?.message ||
        'Credenciales incorrectas. Verifica tu correo y contraseña.';
      showMessage('No se pudo iniciar sesión', String(apiMsg));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (Platform.OS === 'web') {
      Linking.openURL(
        `mailto:administracion@souldaykids.com?subject=Recuperaci%C3%B3n%20de%20contrase%C3%B1a%20SoulDay%20Kids`,
      );
      return;
    }
    Alert.alert(
      'Recuperar contraseña',
      'Por seguridad infantil, el restablecimiento de contraseñas lo realiza administración de SoulDay Kids. ¿Cómo prefieres contactarnos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Correo',
          onPress: () =>
            Linking.openURL(
              'mailto:administracion@souldaykids.com?subject=Recuperaci%C3%B3n%20de%20contrase%C3%B1a%20SoulDay%20Kids',
            ),
        },
        {
          text: 'WhatsApp',
          onPress: handleWhatsapp,
        },
      ],
    );
  };

  const handleWhatsapp = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      'Hola SoulDay Kids, necesito ayuda con mi acceso a la app.',
    )}`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <LinearGradient
        colors={['#f97316', '#fb923c']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topShape}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Image
            source={require('../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.badge}>
            <ShieldCheck size={14} color="#fff" />
            <Text style={styles.badgeText}>Portal de Familias y Educadoras</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bienvenido a SoulDay Kids</Text>
          <Text style={styles.cardSubtitle}>
            Ingresa con tu correo registrado para ver la bitácora y novedades.
          </Text>

          <View style={styles.inputContainer}>
            <Mail size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              placeholderTextColor="#94a3b8"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={18} color="#94a3b8" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor="#94a3b8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secureTextEntry}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setSecureTextEntry(!secureTextEntry)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {secureTextEntry ? (
                <Eye size={19} color="#94a3b8" />
              ) : (
                <EyeOff size={19} color="#64748b" />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Text style={styles.buttonText}>Iniciar Sesión</Text>
                <LogIn size={19} color="white" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotBtn} onPress={handleForgotPassword}>
            <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.supportRow} onPress={handleWhatsapp}>
          <MessageCircle size={18} color="#15803d" />
          <Text style={styles.supportText}>¿Necesitas ayuda? Escríbenos por WhatsApp</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_URL)}>
            <Text style={styles.privacyLink}>Política de Privacidad</Text>
          </TouchableOpacity>
          <Text style={styles.footerText}>© 2026 SoulDay Kids · v2.0.0</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdfbf7',
  },
  topShape: {
    position: 'absolute',
    top: 0,
    width: width,
    height: 310,
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  header: {
    marginTop: 64,
    alignItems: 'center',
    marginBottom: 28,
    gap: 10,
  },
  logo: {
    width: width > 420 ? 280 : 240,
    height: width > 420 ? 86 : 74,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.22)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 100,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: '#ece5d9',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0f172a',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
    marginBottom: 20,
    lineHeight: 19,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fdfbf7',
    borderRadius: 14,
    marginBottom: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#e2d9ca',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#0f172a',
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#0f172a',
    flexDirection: 'row',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  forgotBtn: {
    marginTop: 18,
    alignItems: 'center',
  },
  forgotText: {
    color: '#ea580c',
    fontSize: 13,
    fontWeight: '700',
  },
  supportRow: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  supportText: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 28,
    alignItems: 'center',
    gap: 6,
  },
  privacyLink: {
    color: '#0284c7',
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  footerText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '500',
  },
});
