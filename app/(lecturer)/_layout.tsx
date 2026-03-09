import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet } from 'react-native';

export default function LecturerTabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: '#6B4EFF',
      tabBarInactiveTintColor: '#999',
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 5 },
      tabBarBackground: () => (
        Platform.OS === 'ios' ? 
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" /> : null
      ),
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Konsultasi',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "chatbubbles" : "chatbubbles-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="classes"
        options={{
          title: 'Jadwal',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "calendar" : "calendar-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="students"
        options={{
          title: 'Mahasiswa',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "people" : "people-outline"} size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 65,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopWidth: 0,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    paddingTop: 5,
    ...Platform.select({
      android: { backgroundColor: '#ffffff' }
    })
  }
});
