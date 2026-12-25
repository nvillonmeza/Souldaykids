import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { User, Shield, Info, LogOut, ChevronRight, Settings } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../lib/api';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const { user, role, logout, tenant } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const router = useRouter();

  const isPreschool = tenant?.educationLevel === 'PRESCHOOL';

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <LinearGradient
          colors={isPreschool ? ['#ec4899', '#f472b6'] : ['#3b82f6', '#1d4ed8']}
          style={styles.avatarGradient}
        >
          <User size={40} color="white" />
        </LinearGradient>
        <Text style={styles.userName}>{user?.fullName || 'Usuario'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'usuario@sistemaedu.com'}</Text>

        <View style={styles.tagContainer}>
          <View style={[styles.tag, isPreschool && { backgroundColor: '#fce7f3' }]}>
            <Text style={[styles.tagText, isPreschool && { color: '#db2777' }]}>
              {role === 'TEACHER' ? 'DOCENTE' : role === 'ADMIN' || role === 'OWNER' ? 'DIRECCIÓN / ADMIN' : role === 'GUARDIAN' ? 'REPRESENTANTE' : 'ESTUDIANTE'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cuenta</Text>

        <TouchableOpacity style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: '#eff6ff' }]}>
            <Shield size={20} color="#2563eb" />
          </View>
          <Text style={styles.rowLabel}>Seguridad y Contraseña</Text>
          <ChevronRight size={18} color="#94a3b8" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: '#fdf2f2' }]}>
            <Settings size={20} color="#dc2626" />
          </View>
          <Text style={styles.rowLabel}>Preferencias</Text>
          <ChevronRight size={18} color="#94a3b8" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notificaciones</Text>
        <View style={styles.row}>
          <View style={[styles.iconContainer, { backgroundColor: '#f0fdf4' }]}>
            <Info size={20} color="#16a34a" />
          </View>
          <Text style={styles.rowLabel}>Push Notifications</Text>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#e2e8f0', true: '#93c5fd' }}
            thumbColor={notifications ? '#3b82f6' : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>SistemaEDU Mobile v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    backgroundColor: '#f8fafc',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  avatarGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  tagContainer: {
    marginTop: 16,
  },
  tag: {
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 100,
  },
  tagText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#475569',
    letterSpacing: 1,
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  rowLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#1e293b',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    backgroundColor: '#fff1f2',
    borderRadius: 20,
    marginTop: 20,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ef4444',
  },
  version: {
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 40,
    color: '#cbd5e1',
    fontSize: 12,
  }
});
