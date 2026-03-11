import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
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

export default function ScheduleScreen() {
  const params = useGlobalSearchParams();
  const router = useRouter();
  const NIM_AKTIF = (params.userNim as string) || "S221011";

  const schedule = useQuery(api.classes.getClasses, { nim: NIM_AKTIF });

  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
  const [activeDay, setActiveDay] = useState("Senin");

  if (schedule === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={styles.loadingText}>Memuat jadwal kelas...</Text>
      </View>
    );
  }

  // Filter based on active day
  const filteredSchedule = schedule.filter(item => item.days.includes(activeDay));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Jadwal Kuliah</Text>
          <View style={[styles.nimBadge, { backgroundColor: '#F0EDFF' }]}>
            <Text style={styles.nimBadgeText}>{NIM_AKTIF}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* FILTER HARI */}
      <View style={styles.daysContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={days}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.dayButton,
                activeDay === item && styles.dayButtonActive
              ]}
              onPress={() => setActiveDay(item)}
            >
              <Text style={[
                styles.dayText,
                activeDay === item && styles.dayTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* LIST JADWAL */}
      <FlatList
        data={filteredSchedule}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.scheduleCard}>
            <View style={styles.timeContainer}>
              <Text style={styles.timeText}>{item.time.split(' - ')[0]}</Text>
              <View style={[styles.timeDot, { backgroundColor: '#6B4EFF' }]} />
              <View style={styles.timeLine} />
              <View style={styles.timeDotEmpty} />
              <Text style={styles.timeTextEnd}>{item.time.split(' - ')[1]}</Text>
            </View>

            <View style={styles.cardContent}>
              <View style={styles.codeContainer}>
                <Text style={styles.courseCode}>{item.courseCode}</Text>
              </View>
              
              <Text style={styles.courseName}>{item.courseName}</Text>
              
              <View style={styles.teacherRow}>
                  <Ionicons name="person-circle-outline" size={16} color="#888" style={{ marginRight: 6 }} />
                  <Text style={styles.teacherText}>{item.teacher}</Text>
              </View>
              
              <View style={styles.cardFooter}>
                <View style={styles.roomBadge}>
                   <Ionicons name="location" size={14} color="#6B4EFF" />
                   <Text style={styles.roomText}>{item.room}</Text>
                </View>
                {item.credits > 0 && (
                   <View style={styles.creditBadge}>
                     <Text style={styles.creditText}>{item.credits} SKS</Text>
                   </View>
                )}
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBg}>
              <Ionicons name="calendar-outline" size={40} color="#ccc" />
            </View>
            <Text style={styles.emptyText}>Tidak ada jadwal di hari {activeDay}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FDFDFD' 
  },
  center: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#fff' 
  },
  loadingText: { 
    marginTop: 12, 
    color: '#999', 
    fontWeight: '500' 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FDFDFD',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  nimBadge: {
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  nimBadgeText: {
    fontSize: 11,
    color: '#6B4EFF',
    fontWeight: 'bold',
  },
  daysContainer: {
    marginBottom: 10,
  },
  dayButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F5F7',
    marginRight: 10,
  },
  dayButtonActive: {
    backgroundColor: '#6B4EFF',
    shadowColor: '#6B4EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  dayText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  dayTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  scheduleCard: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timeContainer: {
    width: 60,
    alignItems: 'center',
    marginRight: 12,
  },
  timeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  timeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginVertical: 4,
  },
  timeLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 2,
  },
  timeDotEmpty: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    marginVertical: 4,
  },
  timeTextEnd: {
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  cardContent: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  codeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
  },
  courseCode: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#999',
    letterSpacing: 0.5,
  },
  courseName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
    lineHeight: 22,
  },
  teacherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  teacherText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  roomBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0EDFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  roomText: {
    fontSize: 12,
    color: '#6B4EFF',
    fontWeight: '700',
    marginLeft: 4,
  },
  creditBadge: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  creditText: {
    fontSize: 11,
    color: '#999',
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyIconBg: {
    width: 80,
    height: 80,
    borderRadius: 30,
    backgroundColor: '#F9F9F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    color: '#CCC',
    fontSize: 14,
    fontWeight: '500',
  },
});
