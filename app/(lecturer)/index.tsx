import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from 'convex/react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, StatusBar } from 'react-native';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

export default function LecturerHome() {
  const { email } = useLocalSearchParams();
  const router = useRouter();

  // 1. Get Lecturer ID by email
  const lecturer = useQuery(
    api.lecturers.getLecturerByEmail, 
    email ? { email: email as string } : "skip"
  );

  // 2. Get Consultations for this lecturer
  const consultations = useQuery(
    api.consultation.getLecturerConsultations,
    lecturer?._id ? { lecturerId: lecturer._id as Id<"lecturers"> } : "skip"
  );

  const updateStatus = useMutation(api.consultation.updateConsultationStatus);

  const handleUpdate = (id: Id<"consultation">, status: string) => {
    updateStatus({ consultationId: id, status })
      .then(() => Alert.alert("Sukses", `Status diubah menjadi ${status}`))
      .catch((err) => Alert.alert("Error", err.message));
  };

  const handleLogout = () => {
    Alert.alert("Keluar", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      { text: "Ya, Keluar", onPress: () => router.replace('/') }
    ]);
  };

  if (lecturer === undefined || consultations === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4EFF" />
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.studentName}>{item.studentName}</Text>
        <View style={[styles.badge, item.status === 'pending' ? styles.badgePending : item.status === 'approved' ? styles.badgeApproved : styles.badgeRejected]}>
            <Text style={styles.badgeText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <Text style={styles.cardInfo}>Topik: {item.notes}</Text>
      <Text style={styles.cardInfo}>Jadwal: {item.requestedDate}, {item.requestedTime}</Text>
      <Text style={styles.cardDate}>Diminta pada: {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
      
      {item.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.btn, styles.btnReject]} onPress={() => handleUpdate(item._id, 'rejected')}>
            <Text style={styles.btnText}>Tolak</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnApprove]} onPress={() => handleUpdate(item._id, 'approved')}>
            <Text style={styles.btnText}>Terima</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
            <View>
                <Text style={styles.greeting}>Halo, Dosen</Text>
                <Text style={styles.name}>{lecturer?.name || email}</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
            </TouchableOpacity>
        </View>

        <View style={styles.content}>
            <Text style={styles.sectionTitle}>Permintaan Konsultasi</Text>
            
            {consultations.length === 0 ? (
                <View style={styles.emptyState}>
                <Ionicons name="calendar-clear-outline" size={60} color="#CCC" />
                <Text style={styles.emptyText}>Tidak ada permintaan konsultasi.</Text>
                </View>
            ) : (
                <FlatList
                data={consultations}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                />
            )}
        </View>
        </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF'
  },
  greeting: { fontSize: 14, color: '#666' },
  name: { fontSize: 18, fontWeight: 'bold', color: '#1A1A1A', marginTop: 4 },
  logoutBtn: { padding: 8, backgroundColor: '#FFEBEB', borderRadius: 8 },
  content: { flex: 1, padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 15, fontSize: 15, color: '#999' },
  listContainer: { paddingBottom: 100 },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  studentName: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgePending: { backgroundColor: '#FFF3CD' },
  badgeApproved: { backgroundColor: '#D1E7DD' },
  badgeRejected: { backgroundColor: '#F8D7DA' },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#333' },
  cardInfo: { fontSize: 14, color: '#444', marginBottom: 5 },
  cardDate: { fontSize: 12, color: '#888', marginBottom: 10 },
  actionButtons: { flexDirection: 'row', marginTop: 15, gap: 10 },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnReject: { backgroundColor: '#FF3B30' },
  btnApprove: { backgroundColor: '#28A745' },
  btnText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' }
});
