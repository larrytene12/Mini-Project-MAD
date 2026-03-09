import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, SafeAreaView, StatusBar, Image } from 'react-native';
import { api } from '../../convex/_generated/api';

export default function LecturerStudentsScreen() {
  const students = useQuery(api.lecturers.getLecturerStudents);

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
      <View style={styles.avatarContainer}>
          <Image source={{ uri: "https://xsgames.co/randomusers/avatar.php?g=pixel" }} style={styles.avatar} />
      </View>
      <View style={styles.infoContainer}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentNim}>{item.nim}</Text>
          <Text style={styles.studentProdi}>{item.studyProgram}</Text>
          <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{item.academicStatus}</Text>
          </View>
      </View>
      <View style={styles.actionContainer}>
          <Ionicons name="chatbubble-ellipses-outline" size={24} color="#6B4EFF" />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Daftar Mahasiswa (Wali)</Text>
                <Text style={styles.headerSubtitle}>{students.length} Mahasiswa</Text>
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
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 15, marginBottom: 15, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#F0F0F0', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  avatarContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E4DBFF', marginRight: 15, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  infoContainer: { flex: 1 },
  studentName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  studentNim: { fontSize: 13, color: '#666', marginTop: 2 },
  studentProdi: { fontSize: 12, color: '#888', marginTop: 2, fontStyle: 'italic' },
  statusBadge: { backgroundColor: '#D1E7DD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, alignSelf: 'flex-start', marginTop: 5 },
  statusText: { fontSize: 10, fontWeight: 'bold', color: '#155724' },
  actionContainer: { padding: 10 }
});
