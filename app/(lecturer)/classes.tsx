import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, SafeAreaView, StatusBar } from 'react-native';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

export default function LecturerClassesScreen() {
  const { email } = useLocalSearchParams();
  
  // Cari ID dosen
  const lecturer = useQuery(api.lecturers.getLecturerByEmail, email ? { email: email as string } : "skip");

  // Ambil kelas
  const classes = useQuery(
    api.lecturers.getLecturerClasses,
    lecturer?._id ? { lecturerId: lecturer._id as Id<"lecturers"> } : "skip"
  );

  if (lecturer === undefined || classes === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={{ marginTop: 10, color: '#666' }}>Memuat jadwal mengajar...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.courseName}>{item.courseName || "Unknown Course"}</Text>
        <Text style={styles.credits}>{item.courseCredits} SKS</Text>
      </View>
      <View style={styles.infoRow}>
        <Ionicons name="time-outline" size={16} color="#666" />
        <Text style={styles.infoText}>{item.schedule}</Text>
      </View>
      <View style={styles.infoRow}>
        <Ionicons name="location-outline" size={16} color="#666" />
        <Text style={styles.infoText}>Ruangan {item.room}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Jadwal Mengajar</Text>
                <Text style={styles.headerSubtitle}>Semester Berjalan</Text>
            </View>

            {classes.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="documents-outline" size={60} color="#CCC" />
                    <Text style={styles.emptyText}>Tidak ada jadwal kelas.</Text>
                </View>
            ) : (
                <FlatList
                    data={classes}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E9ECEF' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
  headerSubtitle: { fontSize: 13, color: '#666', marginTop: 4 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 15, fontSize: 15, color: '#999' },
  listContainer: { padding: 15, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#6B4EFF', elevation: 2, shadowColor: '#6B4EFF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  courseName: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1 },
  credits: { backgroundColor: '#F0EDFF', color: '#6B4EFF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, fontSize: 12, fontWeight: 'bold', marginLeft: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  infoText: { fontSize: 14, color: '#555', marginLeft: 8 }
});
