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

        const studentRecord = await ctx.db
            .query("students")
            .withIndex("by_nim", (q) => q.eq("nim", args.nim.toUpperCase()))
            .unique();
            
        const semester = studentRecord?.semester || 1;

        const gpa = totalSks === 0 ? "0.00" : (totalPoints / totalSks).toFixed(2);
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