import { Tabs } from 'expo-router';
import React from 'react';
import { Home, Pencil, Heart, GraduationCap, CreditCard, User, Users, ShieldAlert } from 'lucide-react-native';

import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/context/AuthContext';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { tenant, role, loading } = useAuth();

  if (loading) return null;

  const educationLevel = tenant?.educationLevel || 'SCHOOL';
  const isPreschool = educationLevel === 'PRESCHOOL';
  const isAdmin = role === 'ADMIN' || role === 'OWNER';
  const isTeacher = role === 'TEACHER';
  const isParent = role === 'GUARDIAN';
  const isStudent = role === 'STUDENT';

  // Configuración de colores dinámica
  const activeColor = isPreschool ? '#ec4899' : Colors[colorScheme ?? 'light'].tint;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 5,
          height: 70,
          paddingBottom: 15,
          paddingTop: 10,
          backgroundColor: 'white',
        }
      }}>

      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />

      {/* REGISTRAR (Daily Log) - Para Maestras de Preescolar y Admins */}
      <Tabs.Screen
        name="daily-log"
        options={{
          title: 'Diario',
          tabBarIcon: ({ color }) => <Pencil size={24} color={color} />,
          href: (isAdmin || isTeacher) ? undefined : null,
        }}
      />

      {/* MI PEQUE (Timeline) - Para Padres de Preescolar y Admins */}
      <Tabs.Screen
        name="timeline"
        options={{
          title: 'Mi Peque',
          tabBarIcon: ({ color }) => <Heart size={24} color={color} />,
          href: (isAdmin || isParent) ? undefined : null,
        }}
      />

      {/* NOTAS (Grades) - No disponible en preescolar */}
      <Tabs.Screen
        name="grades"
        options={{
          title: 'Notas',
          tabBarIcon: ({ color }) => <GraduationCap size={24} color={color} />,
          href: isPreschool ? null : undefined,
        }}
      />

      <Tabs.Screen
        name="finances"
        options={{
          title: 'Pagos',
          tabBarIcon: ({ color }) => <CreditCard size={24} color={color} />,
          href: (isAdmin || isParent || isStudent) ? undefined : null,
        }}
      />

      <Tabs.Screen
        name="students"
        options={{
          title: 'Alumnos',
          tabBarIcon: ({ color }) => <Users size={24} color={color} />,
          href: (isAdmin || isTeacher) ? undefined : null,
        }}
      />

      {/* BITÁCORA PRIVADA - Exclusiva para Profesoras y Admins */}
      <Tabs.Screen
        name="staff-log"
        options={{
          title: 'Privado',
          tabBarIcon: ({ color }) => <ShieldAlert size={24} color={color} />,
          href: (isAdmin || isTeacher) ? undefined : null,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
        }}
      />

    </Tabs>
  );
}
