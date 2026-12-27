import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  User,
  ShieldCheck,
  Bell,
  LogOut,
  ChevronRight,
  FileText,
  MessageCircle,
  Trash2,
  Mail,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/AuthContext';

const PRIVACY_URL = 'https://souldaykids.com/privacidad';
const SUPPORT_EMAIL = 'administracion@souldaykids.com';
const WHATSAPP_NUMBER = '593983398847';

export default function ProfileScreen() {
  const { user, role, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const router = useRouter();

  const roleLabel =
    role === 'TEACHER'
      ? 'EDUCADORA / TÍA'
      : role === 'ADMIN' || role === 'OWNER'
        ? 'DIRECCIÓN / ADMIN'
        : role === 'GUARDIAN'
          ? 'PADRE / REPRESENTANTE'
          : 'USUARIO';

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      logout().then(() => router.replace('/login'));
      return;
    }
    Alert.alert('Cerrar sesión', '¿Seguro que deseas salir de tu cuenta en este dispositivo?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const handleRequestAccountDeletion = () => {
    const email = user?.email || '';
    const subject = encodeURIComponent(`Solicitud de eliminación de cuenta - ${email}`);
    const body = encodeURIComponent(
      `Hola equipo SoulDay Kids,\n\nSolicito la eliminación o desactivación de mi cuenta asociada al correo: ${email}.\n\nGracias.`,
    );
    const mailUrl = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;

    if (Platform.OS === 'web') {
      Linking.openURL(mailUrl);
      return;
    }

    Alert.alert(
      'Solicitar eliminación de cuenta',
      'Por seguridad de los registros escolares, procesaremos tu solicitud de eliminación de cuenta y datos personales en un plazo máximo de 72 horas hábiles. ¿Deseas enviar la solicitud ahora?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar solicitud',
          style: 'destructive',
          onPress: () => {
            Linking.openURL(mailUrl).catch(() => {
              Alert.alert(
                'Contacto directo',
                `Envía un correo a ${SUPPORT_EMAIL} desde tu cuenta registrada para completar la eliminación.`,
              );
            });
          },
        },
      ],
    );
  };

  const handleSupportWhatsapp = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `Hola SoulDay Kids, soy ${user?.fullName || user?.email || 'usuario'} y necesito soporte en la app.`,
    )}`;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <LinearGradient
          colors={['#f97316', '#fb923c']}
          style={styles.avatarGradient}
        >
          <User size={38} color="white" />
        </LinearGradient>
        <Text style={styles.userName}>{user?.fullName || 'Usuario'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>

        <View style={styles.tag}>
          <Text style={styles.tagText}>{roleLabel}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferencias</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconContainer, { backgroundColor: '#fff7ed' }]}>
              <Bell size={19} color="#ea580c" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Avisos y novedades</Text>
              <Text style={styles.rowSub}>Notificaciones de bitácora e ingresos</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#e2e8f0', true: '#fdba74' }}
              thumbColor={notifications ? '#f97316' : '#f8fafc'}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Soporte y Privacidad</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={() => Linking.openURL(PRIVACY_URL)}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#eff6ff' }]}>
              <FileText size={19} color="#0284c7" />
            </View>
            <Text style={styles.rowLabel}>Política de Privacidad</Text>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={handleSupportWhatsapp}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#f0fdf4' }]}>
              <MessageCircle size={19} color="#16a34a" />
            </View>
            <Text style={styles.rowLabel}>Soporte por WhatsApp</Text>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.row}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#f8fafc' }]}>
              <Mail size={19} color="#475569" />
            </View>
            <Text style={styles.rowLabel}>Contactar a Administración</Text>
            <ChevronRight size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cuenta y Datos</Text>
        <View style={styles.card}>
          <TouchableOpacity
            style={[styles.row, styles.rowBorder]}
            onPress={handleRequestAccountDeletion}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#fef2f2' }]}>
              <Trash2 size={19} color="#dc2626" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: '#b91c1c' }]}>
                Solicitar eliminación de cuenta
              </Text>
              <Text style={styles.rowSub}>Cumplimiento de protección de datos</Text>
            </View>
            <ChevronRight size={18} color="#fca5a5" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.row} onPress={confirmLogout}>
            <View style={[styles.iconContainer, { backgroundColor: '#fff1f2' }]}>
              <LogOut size={19} color="#ef4444" />
            </View>
            <Text style={[styles.rowLabel, { color: '#ef4444', fontWeight: '700' }]}>
              Cerrar Sesión
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        <ShieldCheck size={15} color="#94a3b8" />
        <Text style={styles.version}>SoulDay Kids v2.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdfbf7',
  },
  header: {
    alignItems: 'center',
    paddingTop: 72,
    paddingBottom: 32,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#ece5d9',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  avatarGradient: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  userName: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0f172a',
  },
  userEmail: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 3,
  },
  tag: {
    marginTop: 12,
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fed7aa',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 100,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#c2410c',
    letterSpacing: 0.8,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ece5d9',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  rowLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  rowSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 32,
    marginBottom: 44,
  },
  version: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
});
