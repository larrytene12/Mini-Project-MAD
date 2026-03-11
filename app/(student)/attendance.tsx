import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../../hooks/useTheme';

export default function AttendanceScreen() {
  const params = useGlobalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const NIM_AKTIF = (params.userNim as string) || "S221011";

  const attendanceRecord = useQuery(api.attendance.getAttendance, { nim: NIM_AKTIF });

  if (attendanceRecord === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textLight }]}>Menarik data absensi...</Text>
      </View>
    );
  }

  const calculatePercentage = (presentCount: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((presentCount / total) * 100);
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return colors.success || '#28A745'; // Hijau aman
    if (percentage >= 60) return colors.warning || '#FFC107'; // Kuning awas
    return colors.danger || '#DC3545'; // Merah bahaya (kumpul kurang)
  };

  const renderItem = ({ item }: { item: any }) => {
      const percentage = calculatePercentage(item.presentCount, item.totalMeetings);
      return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      
      <View style={styles.cardHeader}>
        <View style={[styles.codeContainer, { backgroundColor: colors.cardSecondary }]}>
            <Text style={[styles.courseCode, { color: colors.textLight }]}>{item.courseCode}</Text>
        </View>
        <Text style={[styles.percentageText, { color: getPercentageColor(percentage) }]}>{percentage}%</Text>
      </View>

      <Text style={[styles.courseName, { color: colors.text }]}>{item.courseName}</Text>
      
      {/* Visual Bar Absensi */}
      <View style={[styles.progressBarContainer, { backgroundColor: colors.cardSecondary }]}>
          <View style={[styles.progressBarFill, { width: `${percentage}%`, backgroundColor: getPercentageColor(percentage) }]} />
      </View>

      <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
          <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.success || '#28A745' }]}>{item.presentCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textLight }]}>Hadir</Text>
          </View>
          <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{item.permitCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textLight }]}>Izin</Text>
          </View>
          <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.warning || '#FFC107' }]}>{item.sickCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textLight }]}>Sakit</Text>
          </View>
          <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.danger || '#DC3545' }]}>{item.absentCount}</Text>
              <Text style={[styles.statLabel, { color: colors.textLight }]}>Alpha</Text>
          </View>
      </View>

    </View>
  )};

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={[styles.backButton, { backgroundColor: colors.cardSecondary }]}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Absensi Kelas</Text>
          <View style={[styles.nimBadge, { backgroundColor: colors.iconBg2 }]}>
            <Text style={[styles.nimBadgeText, { color: colors.primary }]}>{NIM_AKTIF}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* BERKAS TRANSAKSI */}
      <FlatList
        data={attendanceRecord}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-done-circle-outline" size={60} color={colors.textLight} style={{ opacity: 0.5, marginBottom: 15 }} />
            <Text style={[styles.emptyText, { color: colors.textLight }]}>Data absensi belum tersedia.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontWeight: '500' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  backButton: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  headerTitleContainer: { alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  nimBadge: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 8, marginTop: 4 },
  nimBadgeText: { fontSize: 11, fontWeight: 'bold' },
  listContent: { padding: 20, paddingBottom: 100 },
  
  card: { borderRadius: 20, padding: 20, marginBottom: 15, borderWidth: 1, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  codeContainer: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  courseCode: { fontSize: 11, fontWeight: 'bold', letterSpacing: 0.5 },
  percentageText: { fontSize: 22, fontWeight: '900' },
  courseName: { fontSize: 16, fontWeight: 'bold', marginBottom: 15, lineHeight: 22 },
  
  progressBarContainer: { height: 8, borderRadius: 4, width: '100%', marginBottom: 20, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  
  cardFooter: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, paddingTop: 15 },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  
  emptyContainer: { alignItems: 'center', marginTop: 100, paddingHorizontal: 40 },
  emptyText: { textAlign: 'center', fontSize: 14, lineHeight: 22 },
});
