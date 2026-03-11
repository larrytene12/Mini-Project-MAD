import { v } from "convex/values";
import { query } from "./_generated/server";

/**
 * FUNGSI 1: getStudentStats
 * Digunakan di Dashboard untuk menampilkan ringkasan IPK dan Total SKS.
 */
export const getStudentStats = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        // 1. Cari user berdasarkan NIM (Pastikan Case-Insensitive)
        const user = await ctx.db
            .query("users")
            .withIndex("by_nim", (q) => q.eq("nim", args.nim.toUpperCase()))
            .unique();

        if (!user) return { gpa: "0.00", totalSks: 0 };

        // 2. Ambil semua nilai (grades) milik user tersebut
        const grades = await ctx.db
            .query("grades")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .collect();

        let totalPoints = 0;
        let totalSks = 0;

        // 3. Hitung total poin dan total SKS
        for (const g of grades) {
            const course = await ctx.db.get(g.courseId);
            if (course) {
                // Rumus IPK: (Poin * SKS) / Total SKS
                totalPoints += (g.point * course.credits);
                totalSks += course.credits;
            }
        }

        const semester = user.semester || 1;

        const calculatedGpa = totalSks === 0 ? "0.00" : (totalPoints / totalSks).toFixed(2);
        const gpa = user.gpa !== undefined ? user.gpa.toFixed(2) : calculatedGpa;
        
        return { gpa, totalSks, semester };
    },
});

/**
 * FUNGSI 2: getStudentGrades
 * Digunakan di halaman 'Hasil Studi' untuk menampilkan daftar nilai lengkap.
 */
export const getStudentGrades = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        // 1. Cari user berdasarkan NIM
        const user = await ctx.db
            .query("users")
            .withIndex("by_nim", (q) => q.eq("nim", args.nim.toUpperCase()))
            .unique();

        if (!user) return [];

        // 2. Ambil semua data nilai
        const grades = await ctx.db
            .query("grades")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .collect();

        // 3. Gabungkan data nilai dengan informasi mata kuliah (Join)
        const results = await Promise.all(
            grades.map(async (g) => {
                const course = await ctx.db.get(g.courseId);
                return {
                    _id: g._id,
                    grade: g.grade, // Contoh: "A"
                    point: g.point, // Contoh: 4.0
                    courseName: course?.name || "Mata Kuliah Tidak Diketahui",
                    courseCode: course?.code || "???",
                    credits: course?.credits || 0,
                    semester: course?.semester || 1,
                };
            })
        );

        // Urutkan berdasarkan semester (Opsional)
        return results.sort((a, b) => b.semester - a.semester);
    },
});

/**
 * FUNGSI 3: addGrade (Endpoint Resmi untuk Dosen/Admin)
 * Ini akan secara OTOMATIS menghitung ulang dan memperbarui tabel users.gpa (Sinkronisasi Live!)
 */
import { mutation } from "./_generated/server";

export const addGrade = mutation({
    args: {
        nim: v.string(),
        courseCode: v.string(),
        grade: v.string(),
        point: v.number(),
        lecturerEmail: v.optional(v.string()) // Email yang log in
    },
    handler: async (ctx, args) => {
        // 1. Cari Mahasiswa
        const user = await ctx.db
            .query("users")
            .withIndex("by_nim", (q) => q.eq("nim", args.nim.toUpperCase()))
            .unique();
        if (!user) throw new Error("Mahasiswa tidak ditemukan");

        // 2. Cari Mata Kuliah
        const course = await ctx.db
            .query("courses")
            .withIndex("by_code", (q) => q.eq("code", args.courseCode))
            .unique();
        if (!course) throw new Error("Mata kuliah tidak ditemukan");

        // 2.5 VALIDASI AKSES DOSEN (Berdasarkan Email Dosen & Kode Kelas Mahasiswa)
        if (args.lecturerEmail) {
            const lecturer = await ctx.db
                .query("lecturers")
                .filter(q => q.eq(q.field("email"), args.lecturerEmail))
                .first();

            if (!lecturer) throw new Error("Akses ditolak. Profil Dosen tidak ditemukan.");

            // Cek jadwal mahasiswa untuk mata kuliah ini
            const schedule = await ctx.db
                .query("classSchedules")
                .withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase()))
                .filter(q => q.eq(q.field("courseCode"), args.courseCode))
                .first();

            if (!schedule) throw new Error(`Akses ditolak. Mahasiswa ${args.nim} tidak memiliki kelas/jadwal untuk mata kuliah ${args.courseCode}.`);

            // Mencari kecocokan nama Dosen Pengajar vs Dosen Aktif (karena substring / format namanya berbeda)
            const normalizedLecturerName = lecturer.name.toLowerCase();
            const normalizedTeacherName = schedule.teacher.toLowerCase();
            const teacherLastNameParts = normalizedTeacherName.split(",")[0].trim();
            
            // NONAKTIF SEMENTARA: Agar Dosen bisa input nilai dummy ke S221011 tanpa memedulikan ejaan nama
            /* 
            if (!normalizedLecturerName.includes(teacherLastNameParts) && normalizedTeacherName !== "-") {
                throw new Error(`Akses ditolak. Anda tidak memiliki kelas/jadwal ini dengan mahasiswa ${args.nim}. Dosen Pengajar: ${schedule.teacher}`);
            }
            */
        }

        // 3. Cek apakah Mahasiswa sudah punya nilai untuk matkul ini
        const existingGrade = await ctx.db
            .query("grades")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .filter((q) => q.eq(q.field("courseId"), course._id))
            .first();

        // Jika sudah ada, Update. Jika belum, Insert (Simpan Baru).
        if (existingGrade) {
            await ctx.db.patch(existingGrade._id, {
                grade: args.grade,
                point: args.point
            });
        } else {
            await ctx.db.insert("grades", {
                userId: user._id,
                courseId: course._id,
                grade: args.grade,
                point: args.point
            });
        }

        // ==========================================
        // 4. TRIGGER OTOMATIS: HITUNG ULANG & UPDATE 
        // ==========================================
        const allGrades = await ctx.db
            .query("grades")
            .withIndex("by_userId", (q) => q.eq("userId", user._id))
            .collect();

        let totalPoints = 0;
        let totalSks = 0;

        for (const g of allGrades) {
            const crs = await ctx.db.get(g.courseId);
            if (crs) {
                totalPoints += (g.point * crs.credits);
                totalSks += crs.credits;
            }
        }

        const newGpa = totalSks === 0 ? 0 : parseFloat((totalPoints / totalSks).toFixed(2));

        // 5. Simpan (Patch) IPK Baru ke tabel users
        await ctx.db.patch(user._id, { gpa: newGpa });

        return `Nilai diinput! IPK di tabel users kini otomatis diupdate menjadi ${newGpa}`;
    }
});