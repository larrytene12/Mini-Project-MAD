import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation } from 'convex/react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, Alert, SafeAreaView, StatusBar, 
  TextInput, Modal, ScrollView
} from 'react-native';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';
import { useTheme } from '../../hooks/useTheme';

export default function StudentConsultationScreen() {
  const { userNim } = useGlobalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState<Id<"lecturers"> | null>(null);
  const [selectedDay, setSelectedDay] = useState("Senin");
  const [selectedTime, setSelectedTime] = useState("08:00 - 10:00");
  const [notes, setNotes] = useState("");

  const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
  const TIMES = ["08:00 - 10:00", "10:00 - 12:00", "13:00 - 15:00", "15:00 - 17:00"];

  const studentData = useQuery(api.auth.loginUser, { nim: (userNim as string) || "S221011", password: "123" });
  const lecturers = useQuery(api.lecturers.getLecturers);
  
  const consultations = useQuery(
    api.consultation.getStudentConsultations, 
    studentData?.user?._id ? { studentId: studentData.user._id as Id<"users"> } : "skip"
  );

  const requestConsultation = useMutation(api.consultation.requestConsultation);

  const handleRequest = () => {
    if (!selectedLecturer || !notes) {
      Alert.alert("Perhatian", "Pilih dosen dan masukkan topik konsultasi.");
      return;
    }

    if (studentData?.user?._id) {
      requestConsultation({
        studentId: studentData.user._id as Id<"users">,
        lecturerId: selectedLecturer,
        date: Date.now(),
        notes: notes,
        requestedDate: selectedDay,
        requestedTime: selectedTime
      }).then(() => {
        Alert.alert("Sukses", "Permintaan konsultasi terkirim.");
        setModalVisible(false);
        setNotes("");
        setSelectedLecturer(null);
        setSelectedDay("Senin");
        setSelectedTime("08:00 - 10:00");
      }).catch(err => Alert.alert("Error", err.message));
    }
  };

  if (studentData === undefined || consultations === undefined || lecturers === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
        
        {/* HEADER */}
        <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.cardSecondary }]}>
                <Ionicons name="chevron-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Konsultasi Dosen</Text>
            <TouchableOpacity onPress={() => setModalVisible(true)} style={[styles.addButton, { backgroundColor: colors.primary }]}>
                <Ionicons name="add" size={24} color="#FFF" />
            </TouchableOpacity>
        </View>

        <View style={[styles.container, { backgroundColor: isDark ? '#0A0A0A' : '#F8F9FA' }]}>
            {consultations.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="chatbubbles-outline" size={60} color={colors.textLight} />
                    <Text style={[styles.emptyText, { color: colors.textLight }]}>Belum ada riwayat konsultasi.</Text>
                </View>
            ) : (
                <FlatList
                    data={consultations}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={{ padding: 20 }}
                    renderItem={({ item }) => (
                        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <View style={styles.cardHeader}>
                                <Text style={[styles.lecturerName, { color: colors.text }]}>{item.lecturerName}</Text>
                                <View style={[
                                    styles.badge, 
                                    item.status === 'pending' ? { backgroundColor: isDark ? '#4A4010' : '#FFF3CD' } : 
                                    item.status === 'approved' ? { backgroundColor: isDark ? '#0F4020' : '#D1E7DD' } : 
                                    { backgroundColor: isDark ? '#4A1515' : '#F8D7DA' }
                                ]}>
                                    <Text style={[
                                        styles.badgeText, 
                                        item.status === 'pending' ? { color: isDark ? '#FDD835' : '#856404' } : 
                                        item.status === 'approved' ? { color: isDark ? '#43A047' : '#0f5132' } : 
                                        { color: isDark ? '#E53935' : '#842029' }
                                    ]}>
                                        {item.status.toUpperCase()}
                                    </Text>
                                </View>
                            </View>
                            <Text style={[styles.cardTopic, { color: colors.textLight }]}>Topik: {item.notes}</Text>
                            <Text style={[styles.cardTopic, { color: colors.textLight }]}>Jadwal: {item.requestedDate}, {item.requestedTime}</Text>
                            <Text style={[styles.cardDate, { color: colors.textLight }]}>Diminta pada: {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                        </View>
                    )}
                />
            )}
        </View>

        {/* MODAL REQUEST KONSULTASI */}
        <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Buat Jadwal Konsultasi</Text>
                        <TouchableOpacity onPress={() => setModalVisible(false)}>
                            <Ionicons name="close" size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.label, { color: colors.text }]}>Pilih Dosen:</Text>
                    <ScrollView style={styles.lecturerList} horizontal showsHorizontalScrollIndicator={false}>
                        {lecturers.map(l => (
                            <TouchableOpacity 
                                key={l._id} 
                                style={[styles.lecturerChip, { backgroundColor: selectedLecturer === l._id ? colors.primary : colors.cardSecondary }]}
                                onPress={() => setSelectedLecturer(l._id as Id<"lecturers">)}
                            >
                                <Text style={[styles.lecturerChipText, { color: selectedLecturer === l._id ? '#FFF' : colors.text }]}>
                                    {l.name.split(" ")[0]} {l.name.split(" ")[1]}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={[styles.label, { color: colors.text }]}>Pilih Hari:</Text>
                    <ScrollView style={styles.lecturerList} horizontal showsHorizontalScrollIndicator={false}>
                        {DAYS.map(day => (
                            <TouchableOpacity 
                                key={day} 
                                style={[styles.lecturerChip, { backgroundColor: selectedDay === day ? colors.primary : colors.cardSecondary }]}
                                onPress={() => setSelectedDay(day)}
                            >
                                <Text style={[styles.lecturerChipText, { color: selectedDay === day ? '#FFF' : colors.text }]}>{day}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={[styles.label, { color: colors.text }]}>Pilih Jam:</Text>
                    <ScrollView style={styles.lecturerList} horizontal showsHorizontalScrollIndicator={false}>
                        {TIMES.map(time => (
                            <TouchableOpacity 
                                key={time} 
                                style={[styles.lecturerChip, { backgroundColor: selectedTime === time ? colors.primary : colors.cardSecondary }]}
                                onPress={() => setSelectedTime(time)}
                            >
                                <Text style={[styles.lecturerChipText, { color: selectedTime === time ? '#FFF' : colors.text }]}>{time}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <Text style={[styles.label, { color: colors.text }]}>Topik Konsultasi:</Text>
                    <TextInput
                        style={[styles.inputArea, { backgroundColor: colors.cardSecondary, borderColor: colors.border, color: colors.text }]}
                        multiline
                        placeholder="Tuliskan topik yang ingin didiskusikan..."
                        placeholderTextColor={colors.textLight}
                        value={notes}
                        onChangeText={setNotes}
                    />

                    <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.primary }]} onPress={handleRequest}>
                        <Text style={styles.submitBtnText}>Kirim Permintaan</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15, borderBottomWidth: 1 },
  backButton: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  addButton: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 15, fontSize: 15 },
  
  card: { borderRadius: 16, padding: 15, marginBottom: 15, borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  lecturerName: { fontSize: 15, fontWeight: 'bold', flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  cardTopic: { fontSize: 14, marginBottom: 5 },
  cardDate: { fontSize: 12 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, minHeight: 400 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  label: { fontSize: 14, fontWeight: 'bold', marginBottom: 10, marginTop: 10 },
  lecturerList: { flexDirection: 'row', marginBottom: 20, maxHeight: 50 },
  lecturerChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, alignSelf: 'flex-start' },
  lecturerChipText: { fontSize: 13, fontWeight: 'bold' },
  inputArea: { borderWidth: 1, borderRadius: 12, padding: 15, height: 100, textAlignVertical: 'top', marginBottom: 25 },
  submitBtn: { padding: 15, borderRadius: 14, alignItems: 'center' },
  submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});
