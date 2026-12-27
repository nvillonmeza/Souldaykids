import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import {
  Home,
  Pencil,
  Heart,
  GraduationCap,
  CreditCard,
  User,
  Users,
  ShieldAlert,
} from 'lucide-react-native';

import { HapticTab } from '@/components/haptic-tab';
import { useAuth } from '@/context/AuthContext';

export default function TabLayout() {
  const { tenant, role, loading } = useAuth();

  if (loading) return null;

  const educationLevel = tenant?.educationLevel || 'PRESCHOOL';
  const isPreschool = educationLevel === 'PRESCHOOL';
  const isAdmin = role === 'ADMIN' || role === 'OWNER';
  const isTeacher = role === 'TEACHER';
  const isParent = role === 'GUARDIAN';
  const isStudent = role === 'STUDENT';

  const activeColor = '#f97316';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: '#94a3b8',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#ece5d9',
          elevation: 6,
          height: Platform.OS === 'ios' ? 84 : 66,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          paddingTop: 8,
          backgroundColor: '#ffffff',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <Home size={22} color={color} />,
        }}
      />

      {/* REGISTRAR (Daily Log) - Para Profesoras y Admins */}
      <Tabs.Screen
        name="daily-log"
        options={{
          title: 'Diario',
          tabBarIcon: ({ color }) => <Pencil size={22} color={color} />,
          href: isAdmin || isTeacher ? undefined : null,
        }}
      />

      {/* MI PEQUE (Timeline) - Para Padres y Admins */}
      <Tabs.Screen
        name="timeline"
        options={{
          title: 'Mi Peque',
          tabBarIcon: ({ color }) => <Heart size={22} color={color} />,
          href: isAdmin || isParent ? undefined : null,
        }}
      />

      {/* NOTAS (Oculta en Guardería / Preschool) */}
      <Tabs.Screen
        name="grades"
        options={{
          title: 'Notas',
          tabBarIcon: ({ color }) => <GraduationCap size={22} color={color} />,
          href: isPreschool ? null : undefined,
        }}
      />

      {/* PAGOS (Oculta en Guardería para evitar pantallas vacías en revisión de tiendas) */}
      <Tabs.Screen
        name="finances"
        options={{
          title: 'Pagos',
          tabBarIcon: ({ color }) => <CreditCard size={22} color={color} />,
          href: !isPreschool && (isAdmin || isParent || isStudent) ? undefined : null,
        }}
      />

      {/* ALUMNOS - Para Profesoras y Admins */}
      <Tabs.Screen
        name="students"
        options={{
          title: 'Alumnos',
          tabBarIcon: ({ color }) => <Users size={22} color={color} />,
          href: isAdmin || isTeacher ? undefined : null,
        }}
      />

      {/* BITÁCORA PRIVADA - Exclusiva Profesoras y Admins */}
      <Tabs.Screen
        name="staff-log"
        options={{
          title: 'Privado',
          tabBarIcon: ({ color }) => <ShieldAlert size={22} color={color} />,
          href: isAdmin || isTeacher ? undefined : null,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <User size={22} color={color} />,
        }}
      />
    </Tabs>
  );
}
