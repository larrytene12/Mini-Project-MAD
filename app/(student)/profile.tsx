import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Switch
} from 'react-native';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../../hooks/useTheme';

export default function ProfileScreen() {
    const params = useLocalSearchParams();
    const router = useRouter();
    const { theme, toggleTheme, colors, isDark } = useTheme();
    
    // NIM Dinamis dari params (default fallback tetap ada)
    const NIM_AKTIF = (params.userNim as string) || "S221011";

    // Mengambil data user
    const user = useQuery(api.auth.getUser, { 
        nim: NIM_AKTIF
    });

    const handleLogout = () => {
        Alert.alert(
            "Konfirmasi Keluar",
            "Apakah anda yakin ingin mengakhiri sesi ini?",
            [
                { text: "Batal", style: "cancel" },
                {
                    text: "Keluar",
                    style: "destructive",
                    onPress: () => router.replace("/(auth)/login")
                }
            ]
        );
    };

    if (user === undefined) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color="#6B4EFF" />
                <Text style={styles.loadingText}>Memuat profil...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
            
            {/* BACKGROUND DECORATION */}
            <View style={[styles.bgCircle, { backgroundColor: isDark ? '#1A1A2E' : '#F0EDFF' }]} />

            <View style={styles.header}>
                <View style={styles.avatarWrapper}>
                    <View style={[styles.avatar, { backgroundColor: colors.card, borderColor: colors.card }]}>
                        <Ionicons name="person" size={60} color="#6B4EFF" />
                    </View>
                    <TouchableOpacity style={[styles.editBadge, { borderColor: colors.background }]} onPress={() => Alert.alert("Fitur", "Fitur upload foto segera hadir!")}>
                        <Ionicons name="camera" size={16} color="#fff" />
                    </TouchableOpacity>
                </View>
                
                <Text style={[styles.userName, { color: colors.text }]}>{user?.name || "Larry Mahasiswa"}</Text>
                <View style={[styles.nimBadge, { backgroundColor: colors.cardSecondary }]}>
                    <Text style={[styles.nimText, { color: colors.textLight }]}>NIM: {user?.nim || NIM_AKTIF}</Text>
                </View>
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Informasi Akademik</Text>
                
                {/* INFO CARDS */}
                <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <View style={styles.infoRow}>
                        <View style={[styles.iconBg, { backgroundColor: colors.iconBg1 }]}>
                            <Ionicons name="school" size={20} color="#007AFF" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Fakultas</Text>
                            <Text style={[styles.infoValue, { color: colors.text }]}>{user?.faculty || "Tidak Diketahui"}</Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.infoRow}>
                        <View style={[styles.iconBg, { backgroundColor: colors.iconBg2 }]}>
                            <Ionicons name="ribbon" size={20} color="#6B4EFF" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Program Studi</Text>
                            <Text style={[styles.infoValue, { color: colors.text }]}>{user?.studyProgram || "Tidak Diketahui"}</Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.infoRow}>
                        <View style={[styles.iconBg, { backgroundColor: colors.iconBg3 }]}>
                            <Ionicons name="checkmark-circle" size={20} color="#2ECC71" />
                        </View>
                        <View>
                            <Text style={styles.infoLabel}>Status Mahasiswa</Text>
                            <Text style={[styles.infoValue, { color: colors.text }]}>{user?.academicStatus || "Tidak Aktif"}</Text>
                        </View>
                    </View>
                </View>

                {/* SETTINGS SECTION */}
                <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
                
                {/* Dark Mode Toggle */}
                <View style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Ionicons name={isDark ? "moon" : "sunny"} size={22} color={isDark ? "#FDD835" : "#F57C00"} />
                    <Text style={[styles.menuText, { color: colors.text }]}>Dark Mode</Text>
                    <Switch
                        value={isDark}
                        onValueChange={toggleTheme}
                        trackColor={{ false: "#D1D1D6", true: "#34C759" }}
                        thumbColor={"#fff"}
                    />
                </View>

                <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => Alert.alert("Ubah Sandi", "Fitur mengubah kata sandi segera hadir!")}>
                    <Ionicons name="lock-closed-outline" size={22} color={colors.textLight} />
                    <Text style={[styles.menuText, { color: colors.text }]}>Ubah Kata Sandi</Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textLight} />
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.menuItem, styles.logoutItem, { backgroundColor: colors.card }]} 
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={22} color={colors.danger} />
                    <Text style={[styles.menuText, { color: colors.danger }]}>Keluar dari Aplikasi</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.footerText}>Unklab Nexus Mobile • v2.0.0</Text>
            <View style={{ height: 100 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, color: '#999', fontWeight: '500' },
    bgCircle: {
        position: 'absolute',
        top: -100,
        right: -100,
        width: 300,
        height: 300,
        borderRadius: 150,
        zIndex: -1,
    },
    header: {
        alignItems: 'center',
        marginTop: 80,
        marginBottom: 30,
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 15,
    },
    avatar: {
        width: 110,
        height: 110,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10,
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#6B4EFF',
        width: 32,
        height: 32,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
    },
    userName: { fontSize: 24, fontWeight: '800' },
    nimBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 10,
        marginTop: 6,
    },
    nimText: { fontSize: 13, fontWeight: '600' },
    content: { paddingHorizontal: 25 },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#999',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 15,
        marginTop: 10,
    },
    infoCard: {
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        marginBottom: 25,
    },
    infoRow: { flexDirection: 'row', alignItems: 'center' },
    iconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    infoLabel: { fontSize: 11, color: '#999', fontWeight: '600' },
    infoValue: { fontSize: 15, fontWeight: '700' },
    divider: {
        height: 1,
        marginVertical: 15,
        marginLeft: 55,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 18,
        marginBottom: 12,
        borderWidth: 1,
    },
    menuText: { flex: 1, marginLeft: 15, fontSize: 15, fontWeight: '600' },
    logoutItem: { borderColor: '#FFEBEB' },
    footerText: { textAlign: 'center', color: '#CCC', fontSize: 12, marginTop: 20 },
});