import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../../../convex/_generated/api';
import { Id } from '../../../convex/_generated/dataModel';
import { NewsImages } from '../../../constants/NewsImages';

export default function NewsDetailScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    
    // Cari data berita berdasarkan ID dari Convex
    const news = useQuery(api.news.getNewsById, { id: id as Id<"news"> });

    if (news === undefined) {
        return (
            <View style={styles.errorContainer}>
                <Text style={{color: '#999'}}>Memuat Berita...</Text>
            </View>
        );
    }

    if (news === null) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Berita tidak ditemukan</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={{color: '#fff'}}>Kembali</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                {/* HEADER IMAGE */}
                <View style={styles.imageContainer}>
                    <Image source={NewsImages[news.imageName]} style={styles.image} resizeMode="cover" />
                    <View style={styles.overlay} />
                    
                    <TouchableOpacity style={styles.headerBackBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* CONTENT */}
                <View style={styles.contentContainer}>
                    <View style={styles.badgeRow}>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{news.type}</Text>
                        </View>
                        <Text style={styles.dateText}>{news.date}</Text>
                    </View>

                    <Text style={styles.title}>{news.title}</Text>
                    
                    <View style={styles.divider} />

                    <Text style={styles.contentText}>{news.content}</Text>
                </View>
                <View style={{ height: 100 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: 18, color: '#333', marginBottom: 20 },
    backBtn: { backgroundColor: '#6B4EFF', padding: 12, borderRadius: 10 },
    
    imageContainer: { width: '100%', height: 350, position: 'relative' },
    image: { width: '100%', height: '100%' },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    headerBackBtn: {
        position: 'absolute',
        top: 60,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    contentContainer: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -30,
        padding: 25,
        paddingTop: 35,
    },
    badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
    badge: { backgroundColor: '#F0F7FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    badgeText: { fontSize: 12, color: '#007AFF', fontWeight: 'bold', textTransform: 'uppercase' },
    dateText: { fontSize: 13, color: '#999', fontWeight: '600' },
    
    title: { fontSize: 24, fontWeight: 'bold', color: '#1A1A1A', lineHeight: 32 },
    divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 20 },
    
    contentText: { fontSize: 16, color: '#444', lineHeight: 28, textAlign: 'justify' },
});
