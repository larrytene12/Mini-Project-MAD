import { useRouter } from 'expo-router';
import React from 'react';
import { Dimensions, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F0EDFF" />

            {/* Illustration Section */}
            <View style={styles.illustrationContainer}>
                <Image
                    source={require('../assets/welcome.png')}
                    style={styles.illustration}
                    resizeMode="contain"
                />
            </View>

            {/* Bottom Card Sector */}
            <View style={styles.bottomCard}>
                <Text style={styles.titleText}>Selamat Datang</Text>
                <Text style={styles.subtitleText}>
                    Silahkan masuk atau mendaftar untuk dapat mengakses portal akademik UNKLAB NEXUS.
                </Text>

                <View style={styles.buttonGroup}>
                    {/* Outline Button */}
                    <TouchableOpacity
                        style={styles.outlineButton}
                        activeOpacity={0.7}
                        onPress={() => router.push({ pathname: '/(auth)/login', params: { type: 's1' } })}
                    >
                        <Text style={styles.outlineButtonText}>Masuk</Text>
                    </TouchableOpacity>
                    {/* Dosen Button */}
                    <TouchableOpacity
                        style={styles.solidButton}
                        activeOpacity={0.7}
                        onPress={() => router.push({ pathname: '/(auth)/login', params: { type: 'lecturer' } })}
                    >
                        <Text style={styles.solidButtonText}>Masuk Dosen / Admin</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0EDFF' }, // Soft lavender background
    illustrationContainer: { flex: 1.2, justifyContent: 'center', alignItems: 'center' },
    illustration: { width: width * 1.0, height: width * 1.0 },
    bottomCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        paddingHorizontal: 30,
        paddingTop: 45,
        alignItems: 'center',
        shadowColor: '#6B4EFF',
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 15,
    },
    titleText: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 15 },
    subtitleText: { fontSize: 13, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 40, paddingHorizontal: 10 },
    buttonGroup: { width: '100%', gap: 15 },
    outlineButton: { width: '100%', paddingVertical: 16, borderRadius: 14, borderWidth: 1.5, borderColor: '#6B4EFF', alignItems: 'center' },
    outlineButtonText: { color: '#6B4EFF', fontSize: 16, fontWeight: 'bold' },
    solidButton: { width: '100%', paddingVertical: 16, borderRadius: 14, backgroundColor: '#6B4EFF', alignItems: 'center' },
    solidButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});