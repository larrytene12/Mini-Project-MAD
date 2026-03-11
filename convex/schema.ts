import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // TABEL USER: Login Mahasiswa
    users: defineTable({
        name: v.string(),
        nim: v.optional(v.string()), // Dibuat optional sementara agar tidak error dengan data lama di DB
        email: v.optional(v.string()),
        password: v.string(),
        role: v.optional(v.string()),
        clerkId: v.optional(v.string()), // Untuk integrasi Clerk kedepannya
        profileImage: v.optional(v.string()),
        faculty: v.optional(v.string()),
        studyProgram: v.optional(v.string()),
        academicStatus: v.optional(v.string()),
        gpa: v.optional(v.number()), // IPK Mahasiswa
        semester: v.optional(v.number()), // Semester Mahasiswa
    })
        .index("by_nim", ["nim"])
        .index("by_clerkId", ["clerkId"]),

    // TABEL MATA KULIAH (KURIKULUM FILKOM)
    courses: defineTable({
        code: v.string(),        // Kode Matkul (misal: IS1113)
        name: v.string(),        // Nama Matkul
        credits: v.number(),     // SKS
        semester: v.number(),    // Semester
        prodi: v.string(),       // Informatika / SI / TI
    }).index("by_code", ["code"]),

    // TABEL NILAI (KRS & TRANSKRIP)
    grades: defineTable({
        userId: v.id("users"),
        courseId: v.id("courses"),
        grade: v.string(),       // A, B, C, dll
        point: v.number(),      // 4.0, 3.0, dll
    }).index("by_userId", ["userId"]),


    // TABEL BERITA (NEWS)
    news: defineTable({
        title: v.string(),
        content: v.string(),
        imageName: v.string(),
        date: v.string(),
        type: v.string(),
        publishedAt: v.number(),
    }).index("by_publishedAt", ["publishedAt"]),

    // TABEL DOSEN (LECTURERS)
    lecturers: defineTable({
        name: v.string(),
        email: v.string(),
        password: v.optional(v.string()), // Field password untuk login dosen
        department: v.string(),
        bio: v.optional(v.string()),
        avatarUrl: v.optional(v.string()),
        avatarKey: v.optional(v.string()),
    }),

    // TABEL KELAS DOSEN (CLASSES)
    classes: defineTable({
        lecturerId: v.id("lecturers"),
        courseId: v.id("courses"),
        room: v.string(),
        schedule: v.string(),
    }).index("by_lecturerId", ["lecturerId"]),

    // TABEL KALENDER KEGIATAN (EVENTS)
    events: defineTable({
        title: v.string(),
        description: v.optional(v.string()),
        date: v.number(),
        type: v.string(), // e.g., "academic", "holiday"
    }),

    // TABEL KONSULTASI DOSEN (CONSULTATION)
    consultation: defineTable({
        studentId: v.id("users"),
        lecturerId: v.id("lecturers"),
        date: v.number(), // Waktu form disubmit
        requestedDate: v.optional(v.string()), // Pilihan Hari/Tanggal dari Mahasiswa
        requestedTime: v.optional(v.string()), // Pilihan Jam dari Mahasiswa
        status: v.string(), // "pending", "approved", "rejected"
        notes: v.optional(v.string()),
    }).index("by_studentId", ["studentId"]).index("by_lecturerId", ["lecturerId"]),

    // TABEL NOTIFIKASI (NOTIFICATIONS)
    notifications: defineTable({
        userId: v.id("users"),
        title: v.string(),
        message: v.string(),
        isRead: v.boolean(),
        createdAt: v.number(),
    }).index("by_userId", ["userId"]),

    // TABEL JADWAL KELAS MAHASISWA
    classSchedules: defineTable({
        nim: v.string(),
        courseCode: v.string(),
        courseName: v.string(),
        teacher: v.string(),
        credits: v.number(),
        days: v.array(v.string()),
        time: v.string(),
        room: v.string(),
    }).index("by_nim", ["nim"]),

    // TABEL ABSENSI TUNGGAL PER MAHASISWA (REKAP JUMLAH)
    attendance: defineTable({
        userId: v.id("users"),
        courseCode: v.string(),
        courseName: v.string(),
        presentCount: v.number(),
        absentCount: v.number(),
        permitCount: v.number(),
        sickCount: v.number(),
        totalMeetings: v.number(),
    }).index("by_userId", ["userId"]),

    // TABEL TAGIHAN / FINANSIAL MAHASISWA (Riwayat Transaksi Debit/Kredit)
    invoices: defineTable({
        userId: v.id("users"),
        date: v.optional(v.string()),
        description: v.optional(v.string()),
        debit: v.optional(v.number()),
        credit: v.optional(v.number()),
        // Field lama (sementara optional agar data lama bisa tervalidasi selama migrasi)
        invoiceNumber: v.optional(v.string()),
        title: v.optional(v.string()),
        amount: v.optional(v.number()),
        dueDate: v.optional(v.string()),
        status: v.optional(v.string()),
    }).index("by_userId", ["userId"]),
});