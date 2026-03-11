import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from 'convex/react';
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, SafeAreaView, StatusBar, Modal, TextInput, TouchableOpacity, Alert } from 'react-native';
import { api } from '../../convex/_generated/api';
import { useGlobalSearchParams, useRouter } from 'expo-router';

// Helper: Ambil 2 inisial huruf pertama dari nama
const getInitials = (name: string) => {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

// Helper: Warna avatar berbasis nama (konsisten per orang)
const AVATAR_COLORS = ['#6B4EFF', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#E67E22', '#8E44AD'];
const getAvatarColor = (name: string) => {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
};

export default function LecturerStudentsScreen() {
  const { email } = useGlobalSearchParams();
  const students = useQuery(api.lecturers.getLecturerStudents);
  const addGradeMutation = useMutation(api.academic.addGrade);
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert("Keluar", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      { text: "Ya, Keluar", onPress: () => router.replace('/') }
    ]);
  };

  const [modalVisible, setModalVisible] = useState(false);
  const [nim, setNim] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [grade, setGrade] = useState("");
  const [point, setPoint] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenModal = (studentNim: string) => {
      setNim(studentNim);
      setCourseCode("");
      setGrade("");
      setPoint("");
      setModalVisible(true);
  };

  const handleInputGrade = async () => {
      if (!courseCode || !grade || !point) {
          Alert.alert("Error", "Semua kolom form harus diisi.");
          return;
      }
      setIsSubmitting(true);
      try {
          await addGradeMutation({
              nim: nim,
              courseCode: courseCode,
              grade: grade,
              point: parseFloat(point),
              lecturerEmail: email as string
          });
          Alert.alert("Sukses", "Nilai berhasil diinput dan IPK mahasiswa sukses diupdate otomatis!");
          setModalVisible(false);
      } catch (error: any) {
          Alert.alert("Gagal Input", error.message || "Gagal menambahkan nilai");
      } finally {
          setIsSubmitting(false);
      }
  };

  if (students === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={{ marginTop: 10, color: '#666' }}>Memuat daftar mahasiswa...</Text>
      </View>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={[styles.avatarContainer, { backgroundColor: getAvatarColor(item.name) }]}>
          <Text style={styles.avatarInitial}>{getInitials(item.name)}</Text>
      </View>
      <View style={styles.infoContainer}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentNim}>{item.nim}</Text>
          <Text style={styles.studentProdi}>{item.studyProgram}</Text>
          <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{item.academicStatus}</Text>
          </View>
      </View>
      <View style={styles.actionColumn}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleOpenModal(item.nim)}>
            <Ionicons name="add-circle" size={20} color="#FFF" />
            <Text style={styles.actionBtnText}>Beri Nilai</Text>
          </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Daftar Mahasiswa (Wali)</Text>
                    <Text style={styles.headerSubtitle}>{students.length} Mahasiswa</Text>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                    <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
                </TouchableOpacity>
            </View>

            {students.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={60} color="#CCC" />
                    <Text style={styles.emptyText}>Belum ada mahasiswa bimbingan.</Text>
                </View>
            ) : (
                <FlatList
                    data={students}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>

        {/* MODAL INPUT NILAI (SINKRONISASI GPA) */}
        <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Input Nilai Mahasiswa</Text>
                    <Text style={styles.modalSubtitle}>NIM: {nim}</Text>
                    
                    <Text style={styles.inputLabel}>Kode Matkul (Contoh: TEST999)</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Mata Kuliah"
                        value={courseCode}
                        onChangeText={setCourseCode}
                        autoCapitalize="characters"
                    />

                    <Text style={styles.inputLabel}>Huruf Mutu (Contoh: A, B, C)</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Nilai Huruf"
                        value={grade}
                        onChangeText={setGrade}
                        autoCapitalize="characters"
                    />

                    <Text style={styles.inputLabel}>Angka/Indeks (Contoh: 4.0, 3.0)</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Nilai Angka"
                        value={point}
                        onChangeText={setPoint}
                        keyboardType="numeric"
                    />

                    <View style={styles.modalActionRow}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} disabled={isSubmitting}>
                            <Text style={styles.cancelBtnText}>Batal</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.submitBtn} onPress={handleInputGrade} disabled={isSubmitting}>
                            {isSubmitting ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <Text style={styles.submitBtnText}>Simpan & Update IPK</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                </View>
            </View>
        </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF' },
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { 
      padding: 20, 
      backgroundColor: '#FFF', 
      borderBottomWidth: 1, 
      borderBottomColor: '#E9ECEF',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1A1A' },
  headerSubtitle: { fontSize: 13, color: '#666', marginTop: 4 },
  logoutBtn: { padding: 8, backgroundColor: '#FFEBEB', borderRadius: 8 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 15, fontSize: 15, color: '#999' },
  listContainer: { padding: 15, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 15, marginBottom: 15, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#F0F0F0', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  avatarContainer: { width: 58, height: 58, borderRadius: 29, marginRight: 15, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 22, fontWeight: '900', color: '#FFF', letterSpacing: 1 },
  infoContainer: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  studentNim: { fontSize: 13, color: '#666', marginTop: 2 },
  studentProdi: { fontSize: 12, color: '#888', marginTop: 2, fontStyle: 'italic' },
  statusBadge: { backgroundColor: '#D1E7DD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start', marginTop: 5 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: '#155724' },
  actionColumn: { paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: '#F0F0F0', justifyContent: 'center' },
  actionBtn: { backgroundColor: '#6B4EFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  actionBtnText: { color: '#FFF', fontSize: 11, fontWeight: 'bold', marginLeft: 4 },

  // MODAL FORM
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#FFF', borderRadius: 20, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  modalSubtitle: { fontSize: 14, color: '#6B4EFF', textAlign: 'center', marginBottom: 20, fontWeight: 'bold' },
  inputLabel: { fontSize: 12, color: '#666', marginBottom: 6, fontWeight: '600' },
  textInput: { backgroundColor: '#F8F9FA', borderWidth: 1, borderColor: '#DDD', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 10, marginBottom: 15, fontSize: 14, color: '#333' },
  modalActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#F0F0F0', borderRadius: 12, marginRight: 10 },
  cancelBtnText: { color: '#555', fontWeight: 'bold', fontSize: 13 },
  submitBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: '#6B4EFF', borderRadius: 12, marginLeft: 10 },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 }
});
