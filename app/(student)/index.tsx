import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NewsImages } from '../../constants/NewsImages';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../../hooks/useTheme';

const { width } = Dimensions.get('window');

// Helper avatar inisial
const getInitials = (name: string) => {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};
const AVATAR_COLORS = ['#FFFFFF33', '#FFFFFF44', '#FFFFFF55'];
const getAvatarBg = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

const MENU_ITEMS = [
  { id: 1, title: 'Jadwal', icon: 'calendar', path: '/(student)/schedule' },
  { id: 2, title: 'Absensi', icon: 'checkmark-circle', path: '/(student)/attendance' },
  { id: 3, title: 'Nilai', icon: 'stats-chart', path: '/(student)/grades' },
  { id: 4, title: 'Konsultasi', icon: 'chatbubbles', path: '/(student)/consultation' },
  { id: 5, title: 'Tagihan', icon: 'wallet', path: '/(student)/financial' },
  { id: 6, title: 'DOSEN', icon: 'people', path: '/(student)/lecturers' },
];

export default function DashboardScreen() {
  const params = useGlobalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const NIM_AKTIF = (params.userNim as string) || "S221011";

  const userData = useQuery(api.auth.loginUser, { nim: NIM_AKTIF, password: "123" });
  const academicStats = useQuery(api.academic.getStudentStats, { nim: NIM_AKTIF });
  const fetchedNews = useQuery(api.news.getNews);

  if (userData === undefined || academicStats === undefined) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textLight }]}>Memuat Dashboard...</Text>
      </View>
    );
  }

    if (userData && userData.success === false) {
      return (
        <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
          <Ionicons name="alert-circle-outline" size={80} color={colors.danger} />
          <Text style={[styles.errorHeader, { color: colors.text }]}>Data Tidak Ditemukan</Text>
          <Text style={[styles.errorText, { color: colors.textLight }]}>NIM {NIM_AKTIF} tidak terdaftar.</Text>
          <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={() => router.replace('/(auth)/login')}>
            <Text style={styles.retryText}>Kembali ke Login</Text>
          </TouchableOpacity>
        </View>
      );
    }

  const getFirstName = (name?: string) => name ? name.split(" ")[0] : "Mahasiswa";
  const getTodayDate = () => {
    const today = new Date();
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]} ${today.getFullYear()}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }} bounces={false}>

        {/* HEADER SECTION */}
        <View style={[styles.headerBackground, { backgroundColor: colors.primary }]}>

          <View style={styles.headerTop}>
            <View style={styles.headerProfileRow}>
              <View style={[styles.avatarContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Text style={styles.avatarInitial}>{getInitials(userData?.user?.name || NIM_AKTIF)}</Text>
              </View>
              <View>
                <Text style={styles.greetingText}>Hi, {getFirstName(userData?.user?.name)} 👋</Text>
                <Text style={styles.subGreetingText}>Selamat belajar!</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.headerMenuBtn}>
              <Ionicons name="ellipsis-horizontal" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.headerBottomRow}>
            <View style={styles.nimPill}>
              <Text style={styles.nimPillText}>{NIM_AKTIF} - SEMESTER {academicStats?.semester || 1}</Text>
            </View>
            <Text style={styles.dateText}>{getTodayDate()}</Text>
          </View>

        </View>

        {/* OVERLAPPING BANNER CAROUSEL */}
        <View style={styles.bannerContainer}>
          {fetchedNews && fetchedNews.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 25, paddingVertical: 10 }}
              style={{ marginHorizontal: -25, marginTop: -10 }}
            >
              {fetchedNews.map((news: any) => (
                <TouchableOpacity
                  key={news._id}
                  activeOpacity={0.9}
                  style={[styles.bannerWrapper, { width: width * 0.85, marginRight: 15, backgroundColor: colors.card }]}
                  onPress={() => router.push({ pathname: '/(student)/news/[id]', params: { id: news._id } } as any)}
                >
                  <Image source={NewsImages[news.imageName]} style={styles.bannerImage} resizeMode="cover" />
                  <View style={styles.bannerOverlay}>
                    <Text style={styles.bannerTitle} numberOfLines={2}>{news.title}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={[styles.bannerWrapper, { backgroundColor: colors.iconBg2, justifyContent: 'center', alignItems: 'center', width: width - 50 }]}>
              <ActivityIndicator color={colors.primary} />
            </View>
          )}
        </View>

        {/* AKADEMIK SECTION */}
        <View style={styles.sectionContainer}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Ringkasan Akademik</Text>
          </View>

          {/* KARTU IPK */}
          <View style={[styles.ipkCard, { backgroundColor: colors.primary }]}>
            <View>
              <Text style={styles.ipkLabel}>Indeks Prestasi Kumulatif (IPK)</Text>
              <Text style={styles.ipkValue}>{academicStats?.gpa || "0.00"}</Text>
            </View>
            <Ionicons name="school" size={70} color="rgba(255,255,255,0.15)" style={{ position: 'absolute', right: 10, bottom: -10 }} />
          </View>

          <View style={styles.sksGrid}>

            <View style={[styles.sksCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.sksIconBox, { backgroundColor: isDark ? colors.iconBg1 : '#E3F2FD' }]}>
                <Ionicons name="checkmark-done" size={24} color="#007AFF" />
              </View>
              <View>
                <Text style={[styles.sksLabel, { color: colors.textLight }]}>SKS Terpenuhi</Text>
                <Text style={[styles.sksValue, { color: colors.text }]}>{academicStats?.totalSks || 0} SKS</Text>
              </View>
            </View>

            <View style={[styles.sksCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.sksIconBox, { backgroundColor: isDark ? colors.iconBg2 : '#F3E5F5' }]}>
                <Ionicons name="hourglass-outline" size={24} color="#9C27B0" />
              </View>
              <View>
                <Text style={[styles.sksLabel, { color: colors.textLight }]}>Sisa SKS</Text>
                <Text style={[styles.sksValue, { color: colors.text }]}>{144 - (academicStats?.totalSks || 0)} SKS</Text>
              </View>
            </View>

          </View>
        </View>

        {/* INFORMASI / MENU GRID */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Informasi</Text>

          <View style={styles.menuGridContainer}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuGridItem, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={() => item.path ? router.push({ pathname: item.path, params: { userNim: NIM_AKTIF } } as any) : null}
              >
                <Ionicons name={item.icon as any} size={28} color="#FFF" style={{ marginBottom: 8 }} />
                <Text style={styles.menuGridText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 14, fontWeight: '500' },

  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  errorHeader: { fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  errorText: { marginTop: 10, textAlign: 'center' },
  retryButton: { marginTop: 30, paddingVertical: 12, paddingHorizontal: 25, borderRadius: 15 },
  retryText: { color: '#fff', fontWeight: 'bold' },
  
  // HEADER
  headerBackground: { paddingHorizontal: 25, paddingTop: 60, paddingBottom: 55, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerProfileRow: { flexDirection: 'row', alignItems: 'center' },
  avatarContainer: { width: 48, height: 48, borderRadius: 24, marginRight: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  avatarInitial: { fontSize: 18, fontWeight: '900', color: '#FFF' },
  avatar: { width: '100%', height: '100%', borderRadius: 24 },
  greetingText: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  subGreetingText: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  headerMenuBtn: { padding: 5 },
  headerBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 },
  nimPill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  nimPillText: { fontSize: 10, color: '#FFF', fontWeight: 'bold' },
  dateText: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },

  // BANNER
  bannerContainer: { paddingHorizontal: 25, marginTop: -35 },
  bannerWrapper: { height: 160, borderRadius: 20, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, overflow: 'hidden' },
  bannerImage: { width: '100%', height: '100%' },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'flex-start', padding: 25 },
  bannerTitle: { color: '#FFF', fontSize: 20, fontWeight: '900', textTransform: 'uppercase', width: '90%', lineHeight: 28 },

  // SECTION
  sectionContainer: { paddingHorizontal: 25, marginTop: 25 },
  sectionTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 15 },

  // AKADEMIK & SKS
  ipkCard: { flexDirection: 'row', alignItems: 'center', padding: 25, borderRadius: 20, marginBottom: 15, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, overflow: 'hidden' },
  ipkLabel: { fontSize: 14, color: 'rgba(255,255,255,0.9)', fontWeight: '600', marginBottom: 5 },
  ipkValue: { fontSize: 36, color: '#FFF', fontWeight: '900' },
  sksGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  sksCard: { width: '48%', borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', borderWidth: 1, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  sksIconBox: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  sksLabel: { fontSize: 11, fontWeight: '600' },
  sksValue: { fontSize: 14, fontWeight: 'bold', marginTop: 2 },

  // MENU GRID
  menuGridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 5 },
  menuGridItem: { width: '31%', aspectRatio: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 15, elevation: 4, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 6 },
  menuGridText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' }
});