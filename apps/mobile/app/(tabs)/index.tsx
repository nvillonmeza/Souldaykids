import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, RefreshControl, Dimensions, Image, Modal, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, CreditCard, ChevronRight, Bell, Calendar, Users, ClipboardList, TrendingUp, MessageSquare, Clock, X, ShieldAlert } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../lib/api';
import { useAuth } from '@/context/AuthContext';

const { width, height } = Dimensions.get('window');
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// Preschool daily routine mockup
const PRESCHOOL_ROUTINE = [
  { time: '08:00 - 08:30', title: 'Bienvenida y Juego Libre', desc: 'Recepción de niños y actividades recreativas libres.', color: '#ec4899' },
  { time: '08:30 - 09:15', title: 'Desayuno y Aseo', desc: 'Higiene de manos y alimentación saludable de la mañana.', color: '#f59e0b' },
  { time: '09:15 - 10:30', title: 'Estimulación Sensorio-motriz', desc: 'Juegos de motricidad fina, canto y lenguaje.', color: '#3b82f6' },
  { time: '10:30 - 11:00', title: 'Recreo al Aire Libre', desc: 'Juego en el patio bajo supervisión.', color: '#10b981' },
  { time: '11:00 - 12:00', title: 'Taller Creativo', desc: 'Pintura dactilar, música y expresión corporal.', color: '#8b5cf6' },
  { time: '12:00 - 12:45', title: 'Almuerzo e Higiene', desc: 'Alimentación principal y preparación para el descanso.', color: '#ef4444' },
  { time: '12:45 - 14:30', title: 'Siesta y Descanso', desc: 'Periodo de sueño relajante en colchonetas.', color: '#64748b' },
  { time: '14:30 - 15:00', title: 'Merienda y Preparación', desc: 'Merienda ligera y aseo personal final.', color: '#f472b6' },
  { time: '15:00 - 15:30', title: 'Salida / Despedida', desc: 'Entrega de niños a sus representantes autorizados.', color: '#06b6d4' },
];

export default function HomeScreen() {
  const { user, tenant, role, loading } = useAuth();
  const [summary, setSummary] = useState({ gradesCount: 0, pendingInvoices: 0, studentsCount: 0, conversationsCount: 0 });
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<any | null>(null);
  const router = useRouter();

  const isPreschool = tenant?.educationLevel === 'PRESCHOOL';
  const isAdmin = role === 'ADMIN' || role === 'OWNER';
  const isTeacher = role === 'TEACHER';
  const isParent = role === 'GUARDIAN';
  const isStudent = role === 'STUDENT';

  const buildMediaUrl = (url?: string | null) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `${BASE_URL}${url}`;
  };

  const fetchData = async () => {
    try {
      // Fetch announcements for everyone
      const aRes = await api.get('/announcements').catch(() => ({ data: [] }));
      setAnnouncements(aRes.data);

      // Fetch conversations count
      const cRes = await api.get('/messaging/conversations').catch(() => ({ data: [] }));
      const conversationsCount = cRes.data?.length || 0;

      setSummary(prev => ({ ...prev, conversationsCount }));

      // Fetch data based on role
      if (isAdmin || isTeacher) {
        // Teachers and Admins care about students
        const sRes = await api.get('/students');
        setSummary(prev => ({ ...prev, studentsCount: sRes.data.length }));
      }

      if (!isPreschool || isParent || isStudent || isAdmin) {
        // Finances and Grades are for almost everyone except preschool teachers
        if (isParent || isStudent || isAdmin) {
          const [gRes, iRes] = await Promise.all([
            api.get('/grades/my-grades').catch(() => ({ data: [] })),
            api.get('/finance/invoices').catch(() => ({ data: [] }))
          ]);
          setSummary(prev => ({
            ...prev,
            gradesCount: gRes.data?.length || 0,
            pendingInvoices: iRes.data?.filter((i: any) => i.status !== 'PAID').length || 0
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching home data:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [role, tenant]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    if (isAdmin) return 'Panel de Control';
    if (isTeacher) return 'Panel de Docente';
    if (isParent) return 'Panel de Familia';
    return 'Mi Portal';
  };

  if (loading) return null;

  const primaryColor = tenant?.settings?.primaryColor || (isPreschool ? '#ec4899' : '#1e40af');
  const secondaryColor = tenant?.settings?.secondaryColor || (isPreschool ? '#f472b6' : '#3b82f6');

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />
        }
      >
        <LinearGradient
          colors={[primaryColor, secondaryColor]}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.welcomeText}>{getGreeting()}</Text>
                <Text style={styles.userName}>{user?.fullName || 'Usuario'}</Text>
              </View>
              <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push('/messages')}>
                <Bell size={22} color="white" />
                {summary.conversationsCount > 0 && <View style={styles.dot} />}
              </TouchableOpacity>
            </View>

            <View style={styles.quickInfo}>
              <View style={styles.infoItem}>
                <Calendar size={16} color="rgba(255,255,255,0.7)" />
                <Text style={styles.infoText}>
                  {isPreschool ? 'Guardería / Inicial' : 'Modelo Educativo Estánder'}
                </Text>
              </View>
              {(isTeacher || isAdmin) && (
                <View style={styles.infoItem}>
                  <Users size={16} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.infoText}>{summary.studentsCount} Alumnos</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* STATS SECTION - CUSTOMIZED BY ROLE AND LEVEL */}
          <Text style={styles.sectionTitle}>Resumen</Text>
          <View style={styles.statsRow}>
            {isPreschool ? (
              // Custom preschool statistics mapping
              <>
                {isAdmin && (
                  <>
                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/students')}>
                      <LinearGradient colors={['#eff6ff', '#dbeafe']} style={styles.iconBg}>
                        <Users size={24} color="#2563eb" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>{summary.studentsCount}</Text>
                      <Text style={styles.statDesc}>Alumnos Registrados</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/messages')}>
                      <LinearGradient colors={['#fffbeb', '#fef3c7']} style={styles.iconBg}>
                        <MessageSquare size={24} color="#d97706" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>{summary.conversationsCount}</Text>
                      <Text style={styles.statDesc}>Bandeja de Mensajes</Text>
                    </TouchableOpacity>
                  </>
                )}
                {isParent && (
                  <>
                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/timeline')}>
                      <LinearGradient colors={['#fdf2f8', '#fce7f3']} style={styles.iconBg}>
                        <ClipboardList size={24} color="#db2777" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>Diario</Text>
                      <Text style={styles.statDesc}>Ver Bitácora Diaria</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/messages')}>
                      <LinearGradient colors={['#fffbeb', '#fef3c7']} style={styles.iconBg}>
                        <MessageSquare size={24} color="#d97706" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>{summary.conversationsCount}</Text>
                      <Text style={styles.statDesc}>Mensajes Recibidos</Text>
                    </TouchableOpacity>
                  </>
                )}
                {isTeacher && (
                  <>
                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/daily-log')}>
                      <LinearGradient colors={['#fdf2f8', '#fce7f3']} style={styles.iconBg}>
                        <ClipboardList size={24} color="#db2777" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>Nuevo</Text>
                      <Text style={styles.statDesc}>Registro Diario</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/students')}>
                      <LinearGradient colors={['#eff6ff', '#dbeafe']} style={styles.iconBg}>
                        <Users size={24} color="#2563eb" />
                      </LinearGradient>
                      <Text style={styles.statNumber}>{summary.studentsCount}</Text>
                      <Text style={styles.statDesc}>Lista de Alumnos</Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            ) : (
              // Original statistics mapping for standard school
              isTeacher ? (
                <>
                  <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/daily-log')}>
                    <LinearGradient colors={['#fdf2f8', '#fce7f3']} style={styles.iconBg}>
                      <ClipboardList size={24} color="#db2777" />
                    </LinearGradient>
                    <Text style={styles.statNumber}>{summary.studentsCount}</Text>
                    <Text style={styles.statDesc}>Alumnos a cargo</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/students')}>
                    <LinearGradient colors={['#eff6ff', '#dbeafe']} style={styles.iconBg}>
                      <Users size={24} color="#2563eb" />
                    </LinearGradient>
                    <Text style={styles.statNumber}>{summary.studentsCount}</Text>
                    <Text style={styles.statDesc}>Lista de Asistencia</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/grades')}>
                    <LinearGradient colors={['#eff6ff', '#dbeafe']} style={styles.iconBg}>
                      <BookOpen size={24} color="#2563eb" />
                    </LinearGradient>
                    <Text style={styles.statNumber}>{summary.gradesCount}</Text>
                    <Text style={styles.statDesc}>Notas Publicadas</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.statBox} onPress={() => router.push('/(tabs)/finances')}>
                    <LinearGradient colors={['#fffbeb', '#fef3c7']} style={styles.iconBg}>
                      <CreditCard size={24} color="#d97706" />
                    </LinearGradient>
                    <Text style={styles.statNumber}>{summary.pendingInvoices}</Text>
                    <Text style={styles.statDesc}>Pagos Pendientes</Text>
                  </TouchableOpacity>
                </>
              )
            )}
          </View>

          {/* BITÁCORA PRIVADA - EXCLUSIVA ADMIN Y DOCENTES */}
          {(isAdmin || isTeacher) && (
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: '#fdf2f8', borderColor: '#fbcfe8', borderWidth: 1, marginTop: 12 }]}
              onPress={() => router.push('/(tabs)/staff-log')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#fce7f3' }]}>
                <ShieldAlert size={20} color="#db2777" />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={[styles.actionLabel, { color: '#9d174d' }]}>Bitácora Privada & Novedades</Text>
                <Text style={styles.actionSub}>Novedades de alumnos e indicaciones de dirección</Text>
              </View>
              <ChevronRight size={20} color="#db2777" />
            </TouchableOpacity>
          )}

          {/* ADMIN SPECIFIC STATS */}
          {isAdmin && (
            <TouchableOpacity 
              style={[styles.actionCard, { backgroundColor: '#f0fdf4', borderColor: '#dcfce7', borderWidth: 1 }]}
              onPress={() => router.push('/(tabs)/finances')}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#dcfce7' }]}>
                <TrendingUp size={20} color="#16a34a" />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={[styles.actionLabel, { color: '#166534' }]}>Recaudación Mensual</Text>
                <Text style={styles.actionSub}>Ver reporte de ingresos</Text>
              </View>
              <ChevronRight size={20} color="#16a34a" />
            </TouchableOpacity>
          )}

          {/* ANNOUNCEMENTS SECTION */}
          <View style={styles.announcementHeader}>
            <Text style={styles.sectionTitle}>Comunicados</Text>
            {announcements.length > 0 && (
              <TouchableOpacity>
                <Text style={styles.seeAllText}>Recientes</Text>
              </TouchableOpacity>
            )}
          </View>

          {announcements.length === 0 ? (
            <View style={styles.emptyAnnouncements}>
              <Bell size={24} color="#94a3b8" />
              <Text style={styles.emptyAnnText}>No hay comunicados recientes</Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.annScroll} contentContainerStyle={{ paddingRight: 24 }}>
              {announcements.map((ann) => {
                const finalImgUrl = buildMediaUrl(ann.imageUrl);
                return (
                  <TouchableOpacity key={ann.id} style={styles.annCard} onPress={() => setSelectedAnnouncement(ann)}>
                    {ann.imageUrl ? (
                      <Image 
                        source={{ uri: finalImgUrl }} 
                        style={styles.annCardImage} 
                        resizeMode="contain"
                      />
                    ) : (
                      <LinearGradient
                        colors={[primaryColor + '15', secondaryColor + '25']}
                        style={styles.annPlaceholderBg}
                      >
                        <Bell size={28} color={primaryColor} style={{ opacity: 0.6 }} />
                      </LinearGradient>
                    )}
                    <View style={styles.annCardContent}>
                      <View style={[styles.annTag, { backgroundColor: primaryColor + '10' }]}>
                        <Bell size={10} color={primaryColor} />
                        <Text style={[styles.annTagText, { color: primaryColor }]}>Aviso</Text>
                      </View>
                      <Text style={styles.annTitle} numberOfLines={1}>{ann.title}</Text>
                      <Text style={styles.annContent} numberOfLines={2}>{ann.content}</Text>
                      <Text style={styles.annDate}>{new Date(ann.createdAt).toLocaleDateString()}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.actionSection}>
            <Text style={styles.sectionTitle}>Accesos Rápidos</Text>

            {isTeacher ? (
              <>
                <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/daily-log')}>
                  <View style={styles.actionIcon}>
                    <ClipboardList size={20} color="#ec4899" />
                  </View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>Registro de Actividades</Text>
                    <Text style={styles.actionSub}>Alimentación, siestas y más</Text>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/students')}>
                  <View style={styles.actionIcon}>
                    <Users size={20} color="#1e40af" />
                  </View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>Listado de Alumnos</Text>
                    <Text style={styles.actionSub}>Información de contacto y alergias</Text>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity style={styles.actionCard} onPress={() => setScheduleModalVisible(true)}>
                  <View style={styles.actionIcon}>
                    <BookOpen size={20} color="#1e40af" />
                  </View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>Horario de Clases</Text>
                    <Text style={styles.actionSub}>Consulta tus horas y docentes</Text>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/(tabs)/finances')}>
                  <View style={styles.actionIcon}>
                    <CreditCard size={20} color="#1e40af" />
                  </View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>Historial de Pagos</Text>
                    <Text style={styles.actionSub}>Recibos y comprobantes</Text>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionCard} onPress={() => router.push('/messages')}>
                  <View style={styles.actionIcon}>
                    <MessageSquare size={20} color="#1e40af" />
                  </View>
                  <View style={styles.actionTextContent}>
                    <Text style={styles.actionLabel}>Mensajería</Text>
                    <Text style={styles.actionSub}>Contactar a la institución</Text>
                  </View>
                  <ChevronRight size={20} color="#94a3b8" />
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.bannerContainer}>
            <LinearGradient
              colors={isPreschool ? ['#ec4899', '#9d174d'] : ['#0f172a', '#1e293b']}
              style={styles.banner}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View>
                <Text style={styles.bannerTitle}>
                  {isPreschool ? 'Comunidad Preschool' : 'Plan de Pensión 2026'}
                </Text>
                <Text style={styles.bannerDesc}>
                  {isPreschool ? 'Mantente conectado con el progreso de cada pequeño.' : 'Ya puedes domiciliar tus pagos con tarjeta.'}
                </Text>
              </View>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>

      {/* ANNOUNCEMENT DETAIL MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={selectedAnnouncement !== null}
        onRequestClose={() => setSelectedAnnouncement(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalHeaderTitle} numberOfLines={1}>Comunicado</Text>
              <TouchableOpacity onPress={() => setSelectedAnnouncement(null)} style={styles.closeBtn}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              {selectedAnnouncement?.imageUrl && (
                <Image 
                  source={{ uri: buildMediaUrl(selectedAnnouncement.imageUrl) }} 
                  style={styles.modalImage} 
                  resizeMode="contain"
                />
              )}
              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>{selectedAnnouncement?.title}</Text>
                <View style={styles.modalMetaRow}>
                  <Calendar size={14} color="#94a3b8" />
                  <Text style={styles.modalMetaText}>
                    Publicado: {selectedAnnouncement?.createdAt ? new Date(selectedAnnouncement.createdAt).toLocaleDateString() : ''}
                  </Text>
                </View>
                <View style={styles.divider} />
                <Text style={styles.modalText}>{selectedAnnouncement?.content}</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* SCHEDULE MODAL (RUTINA O CLASES) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={scheduleModalVisible}
        onRequestClose={() => setScheduleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: height * 0.8 }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Clock size={22} color={primaryColor} />
                <Text style={styles.modalHeaderTitle}>
                  {isPreschool ? 'Rutina Diaria de Guardería' : 'Horario de Clases'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setScheduleModalVisible(false)} style={styles.closeBtn}>
                <X size={20} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              {isPreschool ? (
                // Render Daycare Daily Routine
                <View style={styles.routineList}>
                  {PRESCHOOL_ROUTINE.map((item, idx) => (
                    <View key={idx} style={styles.routineItem}>
                      <View style={styles.timelineCol}>
                        <View style={[styles.timelineTimeBadge, { backgroundColor: item.color + '15' }]}>
                          <Text style={[styles.timelineTimeText, { color: item.color }]}>{item.time}</Text>
                        </View>
                        {idx < PRESCHOOL_ROUTINE.length - 1 && <View style={styles.timelineLine} />}
                      </View>
                      <View style={styles.routineContentCol}>
                        <Text style={styles.routineTitle}>{item.title}</Text>
                        <Text style={styles.routineDesc}>{item.desc}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                // Render Academic Schedule Placeholder / Mockup
                <View style={styles.academicPlaceholder}>
                  <Calendar size={48} color="#cbd5e1" style={{ marginBottom: 16 }} />
                  <Text style={styles.academicPlaceholderTitle}>Horario Escolar Académico</Text>
                  <Text style={styles.academicPlaceholderDesc}>
                    Las materias y periodos se asignan automáticamente por año lectivo en el Backoffice. Consúltalas con tu docente de grupo.
                  </Text>
                  <View style={{ width: '100%', gap: 10, marginTop: 16 }}>
                    <View style={styles.scheduleRowMock}><Text style={styles.mockDay}>Lunes</Text><Text style={styles.mockSubjects}>Matemáticas, Lengua, Ciencias</Text></View>
                    <View style={styles.scheduleRowMock}><Text style={styles.mockDay}>Martes</Text><Text style={styles.mockSubjects}>Inglés, Historia, Computación</Text></View>
                    <View style={styles.scheduleRowMock}><Text style={styles.mockDay}>Miércoles</Text><Text style={styles.mockSubjects}>Educación Física, Artes, Música</Text></View>
                    <View style={styles.scheduleRowMock}><Text style={styles.mockDay}>Jueves</Text><Text style={styles.mockSubjects}>Ciencias, Geografía, Matemáticas</Text></View>
                    <View style={styles.scheduleRowMock}><Text style={styles.mockDay}>Viernes</Text><Text style={styles.mockSubjects}>Lengua, Valores, Lectura</Text></View>
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  headerGradient: {
    paddingTop: 70,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  headerContent: {
    gap: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '600',
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: 'white',
    marginTop: 4,
  },
  notificationBtn: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 10,
    height: 10,
    backgroundColor: '#ef4444',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#db2777',
  },
  quickInfo: {
    flexDirection: 'row',
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 100,
  },
  infoText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  content: {
    padding: 24,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '600',
  },
  annScroll: {
    marginBottom: 24,
    marginLeft: -24,
    paddingLeft: 24,
  },
  annCard: {
    width: width * 0.75,
    maxWidth: 360,
    backgroundColor: 'white',
    borderRadius: 24,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  annCardImage: {
    width: '100%',
    height: 260,
    backgroundColor: '#f8fafc',
  },
  annPlaceholderBg: {
    width: '100%',
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  annCardContent: {
    padding: 16,
  },
  annTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  annTagText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  annTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  annContent: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 8,
  },
  annDate: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
  },
  emptyAnnouncements: {
    padding: 32,
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    borderStyle: 'dashed',
  },
  emptyAnnText: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 4,
  },
  iconBg: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  statDesc: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    fontWeight: '500',
  },
  actionSection: {
    marginBottom: 32,
    marginTop: 10,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f8fafc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionTextContent: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  actionSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  bannerContainer: {
    marginBottom: 20,
  },
  banner: {
    padding: 24,
    borderRadius: 28,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  bannerDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    maxWidth: '85%',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: width > 600 ? 'center' : 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderBottomLeftRadius: width > 600 ? 32 : 0,
    borderBottomRightRadius: width > 600 ? 32 : 0,
    paddingBottom: 40,
    maxHeight: height * 0.85,
    width: width > 600 ? 550 : '100%',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: width > 600 ? 10 : -10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScroll: {
    padding: 24,
  },
  modalImage: {
    width: '100%',
    height: 400,
    borderRadius: 20,
    marginBottom: 20,
    backgroundColor: '#f8fafc',
  },
  modalBody: {
    paddingBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  modalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  modalMetaText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginBottom: 16,
  },
  modalText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
  },
  // Routine list styles
  routineList: {
    gap: 0,
    paddingBottom: 20,
  },
  routineItem: {
    flexDirection: 'row',
    gap: 16,
  },
  timelineCol: {
    alignItems: 'center',
    width: 100,
  },
  timelineTimeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  timelineTimeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 4,
  },
  routineContentCol: {
    flex: 1,
    paddingBottom: 24,
  },
  routineTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1e293b',
  },
  routineDesc: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    lineHeight: 16,
  },
  // Academic mockup styles
  academicPlaceholder: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  academicPlaceholderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 8,
  },
  academicPlaceholderDesc: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 12,
  },
  scheduleRowMock: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mockDay: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1e293b',
    width: 80,
  },
  mockSubjects: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
    textAlign: 'right',
    fontWeight: '500',
  },
});
