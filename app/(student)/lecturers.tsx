import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image
} from 'react-native';
import { api } from '../../convex/_generated/api';

const lecturerImages: Record<string, any> = {
  // Dekan
  "stenly_pungus": require('../../assets/images/lecturers/Melinda-Nelwan-2-768x1024.png'),
  // Kaprodi
  "semmy_taju": require('../../assets/images/lecturers/PIC-SEMMY-TAJU.jpg'),
  "jimmy_moedjahedy": require('../../assets/images/lecturers/PIC-JIMMY-MOEDJAHEDY.jpg'),
  "marchel_tombeng": require('../../assets/images/lecturers/Marchel-Thimoty-Tombeng-S.Kom-MS.jpg'),
  // Dosen FILKOM
  "andrew_liem": require('../../assets/images/lecturers/PIC-ANDREW-LIEM.jpg'),
  "debby_sondakh": require('../../assets/images/lecturers/Debby-Erce-Sondakh-S.Kom-MT-PhD.jpg'),
  "edson_putra": require('../../assets/images/lecturers/Ir.-Edson-Yahuda-Putra-M.Kom_..jpg'),
  "george_tangka": require('../../assets/images/lecturers/George-Tangka-766x1024.jpg'),
  "green_sandag": require('../../assets/images/lecturers/Green-Arther-Sandag-S.Kom-MS.jpg'),
  "jacqueline_waworundeng": require('../../assets/images/lecturers/Jacquline-Morlav-S.-Waworundeng-S.T.-M.T..jpg'),
  "joe_mambu": require('../../assets/images/lecturers/Y-Mambu.jpg'),
  "lidya_laoh": require('../../assets/images/lecturers/Lidya-Chitra-Laoh-S.Kom_.-M.MSI_.jpg'),
  "oktoverano_lengkong": require('../../assets/images/lecturers/Oktoverano-Hendrik-Lengkong-S.Kom_.-M.Ds_.-M.M..jpg'),
  "reymon_rotikan": require('../../assets/images/lecturers/Reymon-Rotikan-S.Kom-MS-M.M..jpg'),
  "reynoldus_sahulata": require('../../assets/images/lecturers/reynoldus_sahulata.jpg'),
  "rolly_lontaan": require('../../assets/images/lecturers/Rolly-Lontaan-M.Kom_.jpg'),
  "stenly_adam": require('../../assets/images/lecturers/Stenly-Ibrahim-Adam-S.Kom_.-M.Sc_.jpg'),
  "wilsen_mokodaser": require('../../assets/images/lecturers/wilsen-1-761x1024.jpg')
};

export default function LecturersScreen() {
  const router = useRouter();

  // Memanggil data seluruh dosen
  const lecturers = useQuery(api.lecturers.getLecturers);

  if (lecturers === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6B4EFF" />
        <Text style={styles.loadingText}>Memuat dater dosen...</Text>
      </View>
    );
  }

  // Mengelompokkan dosen agar sesuai desain
  const dekan = lecturers.find(l => l.department === "Dekan FILKOM");
  const kaprodis = lecturers.filter(l => l.department.startsWith("Kaprodi"));
  const dosens = lecturers.filter(l => l.department === "Dosen FILKOM");

  const getInitials = (name: string) => {
    // ambil huruf pertama dari dua kata pertama (hindari gelar)
    const cleaned = name.replace(/Prof\.|Ir\.|Dr\./g, "").trim();
    const parts = cleaned.split(" ");
    if (parts.length > 1) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleaned[0].toUpperCase();
  };

  const renderDosenCard = (item: any) => (
    <View style={styles.gridCard} key={item._id}>
        <View style={styles.avatarGrid}>
             {item.avatarKey && lecturerImages[item.avatarKey] ? (
                 <Image source={lecturerImages[item.avatarKey]} style={styles.imageFull} resizeMode="cover" />
             ) : (
                 <Text style={styles.avatarInitials}>{getInitials(item.name)}</Text>
             )}
        </View>
        <Text style={styles.gridName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.gridDepartment}>{item.department}</Text>
    </View>
  );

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
        <Text style={styles.headerTitle}>Direktori Dosen</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* DEKAN SECTION */}
          {dekan && (
            <View style={styles.dekanCard}>
                <View style={styles.dekanAvatar}>
                    {dekan.avatarKey && lecturerImages[dekan.avatarKey] ? (
                        <Image source={lecturerImages[dekan.avatarKey]} style={styles.imageFullRound} resizeMode="cover" />
                    ) : (
                        <Text style={styles.dekanInitials}>{getInitials(dekan.name)}</Text>
                    )}
                </View>
                <View style={styles.dekanInfo}>
                    <Text style={styles.dekanTitle}>Dekan FILKOM</Text>
                    <Text style={styles.dekanName}>{dekan.name}</Text>
                    <View style={styles.emailBadge}>
                        <Ionicons name="mail" size={12} color="#6B4EFF" />
                        <Text style={styles.emailText}>{dekan.email}</Text>
                    </View>
                </View>
            </View>
          )}

          {/* KAPRODI SECTION */}
          {kaprodis.length > 0 && (
            <View style={styles.kaprodiSection}>
                <View style={styles.kaprodiContainer}>
                    {kaprodis.map(item => (
                        <View style={styles.kaprodiCard} key={item._id}>
                            <View style={[styles.avatarGrid, { width: 70, height: 70, borderRadius: 35 }]}>
                                {item.avatarKey && lecturerImages[item.avatarKey] ? (
                                    <Image source={lecturerImages[item.avatarKey]} style={[styles.imageFull, { borderRadius: 35 }]} resizeMode="cover" />
                                ) : (
                                    <Text style={styles.avatarInitials}>{getInitials(item.name)}</Text>
                                )}
                            </View>
                            <Text style={styles.kaprodiDept}>{item.department}</Text>
                            <Text style={styles.kaprodiName} numberOfLines={2}>{item.name}</Text>
                        </View>
                    ))}
                </View>
            </View>
          )}

          {/* DOSEN SECTION */}
          {dosens.length > 0 && (
            <View style={styles.dosenSection}>
                <Text style={styles.sectionTitle}>D o s e n  F I L K O M</Text>
                <View style={styles.gridContainer}>
                    {dosens.map(item => renderDosenCard(item))}
                </View>
            </View>
          )}

      </ScrollView>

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
    paddingBottom: 15,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  scrollContent: {
    paddingBottom: 50,
  },
  
  /* DEKAN SECTION */
  dekanCard: {
      flexDirection: 'row',
      backgroundColor: '#F0EDFF',
      marginHorizontal: 20,
      marginTop: 10,
      padding: 20,
      borderRadius: 20,
      alignItems: 'center',
      // Shadow
      shadowColor: '#6B4EFF',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 5,
  },
  dekanAvatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#6B4EFF',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: '#FFF',
  },
  dekanInitials: {
      color: '#FFF',
      fontSize: 24,
      fontWeight: 'bold',
  },
  dekanInfo: {
      flex: 1,
      marginLeft: 15,
  },
  dekanTitle: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#6B4EFF',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 3,
  },
  dekanName: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#333',
      marginBottom: 10,
      lineHeight: 22,
  },
  emailBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#E4DBFF',
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
  },
  emailText: {
      fontSize: 11,
      fontWeight: '600',
      color: '#6B4EFF',
      marginLeft: 5,
  },

  /* KAPRODI SECTION */
  kaprodiSection: {
      marginTop: 30,
      paddingHorizontal: 15,
  },
  kaprodiContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
  },
  kaprodiCard: {
      width: '31%',
      alignItems: 'center',
  },
  kaprodiDept: {
      fontSize: 11,
      fontWeight: 'bold',
      color: '#1A1A1A',
      marginTop: 10,
      textAlign: 'center',
  },
  kaprodiName: {
      fontSize: 10,
      color: '#666',
      textAlign: 'center',
      marginTop: 4,
  },

  /* DOSEN SECTION */
  dosenSection: {
      marginTop: 40,
  },
  sectionTitle: {
      textAlign: 'center',
      fontSize: 16,
      fontWeight: 'bold',
      letterSpacing: 3,
      color: '#333',
      marginBottom: 20,
  },
  gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 15,
      justifyContent: 'space-between',
  },
  gridCard: {
      width: '31%',
      backgroundColor: '#FFF',
      borderRadius: 16,
      padding: 10,
      alignItems: 'center',
      marginBottom: 15,
      borderWidth: 1,
      borderColor: '#F0F0F0',
      // Shadow
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 5,
      elevation: 2,
  },
  avatarGrid: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: '#F5F5F5',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: '#FFF',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
  },
  avatarInitials: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#888',
  },
  gridName: {
      fontSize: 10,
      fontWeight: '600',
      color: '#333',
      marginTop: 8,
      textAlign: 'center',
      lineHeight: 14,
  },
  gridDepartment: {
      display: 'none', // Sembunyikan untuk hemat ruang, mereka semua masuk di grid Dosen FILKOM kok.
  },
  imageFull: {
      width: '100%',
      height: '100%',
      borderRadius: 30,
  },
  imageFullRound: {
      width: '100%',
      height: '100%',
      borderRadius: 40,
  }
});
