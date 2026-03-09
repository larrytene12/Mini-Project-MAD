import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getNews = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("news").order("desc").take(10);
    },
});

export const getNewsById = query({
    args: { id: v.id("news") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const seedNews = mutation({
    args: {},
    handler: async (ctx) => {
        const existing = await ctx.db.query("news").collect();
        if (existing.length > 0) return "Sudah ada data";
        
        const MOCK_NEWS = [
            { 
              title: 'Pendaftaran Seminar Proposal Dibuka', 
              date: '12 Nov 2026', 
              type: 'Akademik', 
              imageName: 'news1.jpg', 
              content: 'Diinformasikan kepada seluruh mahasiswa tingkat akhir bahwa pendaftaran untuk seminar proposal jalur regular telah dibuka mulai tanggal 12 November hingga 20 November 2026. Persiapkan dokumen yang diperlukan dan pastikan tagihan keuangan Anda telah diselesaikan.',
              publishedAt: 6
            },
            { 
              title: 'Pemeliharaan Server Student Portal', 
              date: '09 Nov 2026', 
              type: 'Sistem', 
              imageName: 'news2.jpg', 
              content: 'Dalam rangka peningkatan layanan, akan dilakukan pemeliharaan server untuk Portal Mahasiswa (Unklab Nexus). Sistem akan mengalami downtime sementara pada 10 November 2026 pukul 00:00 - 04:00 WITA. Selama waktu tersebut, tidak ada yang dapat mengakses aplikasi.',
              publishedAt: 5
            },
            { 
              title: 'Lomba Esai Mahasiswa Nasional', 
              date: '05 Nov 2026', 
              type: 'Kompetisi', 
              imageName: 'news3.jpg', 
              content: 'Universitas mengadakan lomba menulis esai dengan tema "Peran Teknologi di Mahasiswa". Pemenang pertama akan mendapatkan beasiswa semester dan sertifikat tingkat nasional. Submit karya terbaik Anda sebelum 30 November!',
              publishedAt: 4
            },
            { 
              title: 'Perayaan Dies Natalis Ke-40', 
              date: '01 Nov 2026', 
              type: 'Event', 
              imageName: 'news4.jpg', 
              content: 'Mari bersama merayakan Dies Natalis Universitas yang ke-40! Akan ada berbagai acara seru termasuk pentas seni, bazar makanan mahasiswa, pameran inovasi, dan bintang tamu spesial pada hari puncak.',
              publishedAt: 3
            },
            { 
              title: 'Lowongan Asisten Laboratorium', 
              date: '28 Okt 2026', 
              type: 'Akademik', 
              imageName: 'news5.jpg', 
              content: 'Fakultas Ilmu Komputer sedang mencari asisten praktikum untuk matakuliah Pemrograman Web dan Basis Data. Syarat minimal IPK 3.50 dan nilai A untuk matakuliah terkait. Pendaftaran di ruang laboratorium lantai 2.',
              publishedAt: 2
            },
            { 
              title: 'Vaksinasi Booster Gratis Untuk Mahasiswa', 
              date: '25 Okt 2026', 
              type: 'Kesehatan', 
              imageName: 'news6.jpg', 
              content: 'Bekerja sama dengan dinas kesehatan, klinik kampus akan memfasilitasi vaksin booster secara gratis pada akhir bulan ini. Silakan daftarkan diri Anda di portal dan bawa KTM.',
              publishedAt: 1
            },
        ];

        for (const news of MOCK_NEWS) {
            await ctx.db.insert("news", news);
        }
        return "Berita berhasil disemai";
    }
});
