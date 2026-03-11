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

export default function GradesScreen() {
  const params = useGlobalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const NIM_AKTIF = (params.userNim as string) || "S221011";

  // Memanggil data dari Convex
  const grades = useQuery(api.academic.getStudentGrades, { nim: NIM_AKTIF });

  if (grades === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textLight }]}>Menyusun transkrip...</Text>
      </View>
    );
  }

  // Fungsi Warna Grade (Soft Version)
  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return colors.primary; // Primary Purple
    if (grade.startsWith('B')) return '#A58BFF'; // Secondary Lavender
    if (grade.startsWith('C')) return colors.warning; // Yellow Warning
    return colors.danger; // Merah
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* CUSTOM HEADER MODERN */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={[styles.backButton, { backgroundColor: colors.cardSecondary }]}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Hasil Studi</Text>
          <View style={[styles.nimBadge, { backgroundColor: colors.iconBg2 }]}>
            <Text style={[styles.nimBadgeText, { color: colors.primary }]}>{NIM_AKTIF}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={grades}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.gradeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.codeContainer, { backgroundColor: colors.cardSecondary }]}>
                <Text style={[styles.courseCode, { color: colors.textLight }]}>{item.courseCode}</Text>
              </View>
              <View style={[styles.gradePill, { backgroundColor: getGradeColor(item.grade) + '15' }]}>
                <Text style={[styles.gradeLetter, { color: getGradeColor(item.grade) }]}>
                  {item.grade}
                </Text>
              </View>
            </View>

            <Text style={[styles.courseName, { color: colors.text }]}>{item.courseName}</Text>

            <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
              <View style={styles.infoRow}>
                <Ionicons name="layers-outline" size={14} color={colors.textLight} />
                <Text style={[styles.infoText, { color: colors.textLight }]}>{item.credits} SKS</Text>
              </View>
              <View style={[styles.dotSeparator, { backgroundColor: colors.border }]} />
              <View style={styles.infoRow}>
                <Ionicons name="school-outline" size={14} color={colors.textLight} />
                <Text style={[styles.infoText, { color: colors.textLight }]}>Semester {item.semester}</Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconBg, { backgroundColor: colors.cardSecondary }]}>
              <Ionicons name="document-text-outline" size={40} color={colors.textLight} />
            </View>
            <Text style={[styles.emptyText, { color: colors.textLight }]}>Belum ada nilai yang diinput</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
  },
  loadingText: { 
    marginTop: 12, 
    fontWeight: '500' 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  nimBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  nimBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  gradeCard: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    // Shadow super halus
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  codeContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  courseCode: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  gradePill: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeLetter: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  courseName: {
    fontSize: 16,
    fontWeight: 'bold',
    lineHeight: 22,
    marginBottom: 15,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '500',
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
});