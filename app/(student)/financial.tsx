import { Ionicons } from '@expo/vector-icons';
import { useQuery } from 'convex/react';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../../hooks/useTheme';

export default function FinancialScreen() {
  const params = useGlobalSearchParams();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const NIM_AKTIF = (params.userNim as string) || "S221011";

  const data = useQuery(api.invoices.getInvoices, { nim: NIM_AKTIF });

  const formatRp = (amount: number) =>
    amount.toLocaleString('id-ID');

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}\n00:00:00.000`;
  };

  if (data === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color="#8B1A1A" />
        <Text style={[styles.loadingText, { color: colors.textLight }]}>Menarik data keuangan...</Text>
      </View>
    );
  }

  const transactions: any[] = (data as any)?.transactions ?? [];
  const user = (data as any)?.user ?? null;
  const balanceNum: number = (data as any)?.balance ?? 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* NAV HEADER */}
      <View style={[styles.navHeader, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.cardSecondary }]}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.navTitle, { color: colors.text }]}>Riwayat Transaksi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* === UNKLAB HEADER CARD === */}
        <View style={[styles.officialCard, { backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF', shadowColor: '#000' }]}>
          
          {/* Nama Kampus (tanpa logo) */}
          <View style={styles.univInfo}>
            <Text style={[styles.univName, { color: isDark ? '#FFDD76' : '#8B1A1A' }]}>UNIVERSITAS KLABAT</Text>
            <Text style={[styles.univAddress, { color: colors.textLight }]}>Airmadidi, Manado 95371 - SULUT - INDONESIA</Text>
            <Text style={[styles.univContact, { color: colors.textLight }]}>
              ☎ (62) 431 891035  •  ✉ mail@unklab.ac.id
            </Text>
          </View>

          <View style={[styles.dividerLine, { backgroundColor: isDark ? '#333' : '#CCC' }]} />

          {/* Info Mahasiswa */}
          <View style={styles.studentInfoSection}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textLight }]}>Name / Reg. Number</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                : {user?.name || 'Mahasiswa'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textLight }]}>Reg. / Financial No.</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                : {NIM_AKTIF} / {NIM_AKTIF}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textLight }]}>Last Balance</Text>
              <Text style={[
                styles.balanceValue,
                { color: balanceNum > 0 ? '#DC3545' : '#28A745' }
              ]}>
                = Rp. {balanceNum > 0 ? '-' : ''}{formatRp(Math.abs(balanceNum))}
              </Text>
            </View>
          </View>

          <View style={[styles.dividerLine, { backgroundColor: isDark ? '#333' : '#CCC' }]} />

          {/* Tabel Transaksi */}
          <Text style={[styles.tableTitle, { color: colors.text }]}>Detail Transaction</Text>

          {/* Header Tabel */}
          <View style={[styles.tableHeader, { backgroundColor: isDark ? '#2A2A2A' : '#F5F5F5', borderColor: isDark ? '#444' : '#DDD' }]}>
            <Text style={[styles.colNo, styles.headerText, { color: colors.text }]}>No</Text>
            <Text style={[styles.colDate, styles.headerText, { color: colors.text }]}>Date</Text>
            <Text style={[styles.colDesc, styles.headerText, { color: colors.text }]}>Transaction</Text>
            <Text style={[styles.colAmount, styles.headerText, { color: colors.text }]}>Debit</Text>
            <Text style={[styles.colAmount, styles.headerText, { color: colors.text }]}>Credit</Text>
          </View>

          {/* Baris Data */}
          {transactions.map((item: any, index: number) => (
            <View
              key={item._id}
              style={[
                styles.tableRow,
                { borderBottomColor: isDark ? '#2A2A2A' : '#EEE' },
                index % 2 === 0
                  ? { backgroundColor: isDark ? '#1F1F1F' : '#FFFFFF' }
                  : { backgroundColor: isDark ? '#252525' : '#FAFAFA' }
              ]}
            >
              <Text style={[styles.colNo, styles.rowText, { color: colors.textLight }]}>{index + 1}</Text>
              <Text style={[styles.colDate, styles.rowTextSmall, { color: colors.textLight }]}>{formatDate(item.date)}</Text>
              <Text
                style={[
                  styles.colDesc,
                  styles.rowText,
                  { color: item.credit ? '#8B1A1A' : colors.text },
                  item.credit ? styles.boldText : null
                ]}
              >
                {item.description}
              </Text>
              <Text style={[styles.colAmount, styles.rowText, { color: '#DC3545' }]}>
                {item.credit ? `${formatRp(item.credit)}` : ''}
              </Text>
              <Text style={[styles.colAmount, styles.rowText, { color: '#28A745' }]}>
                {item.debit ? `${formatRp(item.debit)}` : ''}
              </Text>
            </View>
          ))}

          {transactions.length === 0 && (
            <View style={styles.emptyRow}>
              <Ionicons name="receipt-outline" size={40} color={colors.textLight} />
              <Text style={[styles.emptyText, { color: colors.textLight }]}>Belum ada riwayat transaksi.</Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontWeight: '500' },
  
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  backButton: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  navTitle: { fontSize: 17, fontWeight: '700' },
  
  scrollContent: { padding: 16, paddingBottom: 60 },
  
  officialCard: {
    borderRadius: 12,
    padding: 16,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  
  univInfo: { flex: 1, marginBottom: 12 },
  univName: { fontSize: 15, fontWeight: '900', letterSpacing: 0.5, marginBottom: 3 },
  univAddress: { fontSize: 11, marginBottom: 2 },
  univContact: { fontSize: 11 },
  
  dividerLine: { height: 1, marginVertical: 12 },
  
  studentInfoSection: { marginBottom: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  infoLabel: { fontSize: 12, width: 150 },
  infoValue: { fontSize: 13, fontWeight: '700', flex: 1 },
  balanceValue: { fontSize: 14, fontWeight: '900', flex: 1 },
  
  tableTitle: { fontSize: 15, fontWeight: '800', marginBottom: 10, marginTop: 4 },
  
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 6,
    marginBottom: 2,
    borderWidth: 1,
  },
  headerText: { fontSize: 11, fontWeight: '800' },
  
  tableRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
  },
  rowText: { fontSize: 12 },
  rowTextSmall: { fontSize: 10.5, lineHeight: 16 },
  boldText: { fontWeight: '700' },
  
  colNo: { width: 24 },
  colDate: { width: 90 },
  colDesc: { flex: 1, paddingRight: 4 },
  colAmount: { width: 80, textAlign: 'right' },
  
  emptyRow: { alignItems: 'center', paddingVertical: 30, gap: 10 },
  emptyText: { fontSize: 13 },
});
