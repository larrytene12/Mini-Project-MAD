import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getAttendance = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db.query("users").withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase())).unique();
        if (!user) return [];

        return await ctx.db.query("attendance")
            .withIndex("by_userId", q => q.eq("userId", user._id))
            .collect();
    }
});

// Admin / System use only to mock data
export const seedAttendance = mutation({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db.query("users").withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase())).unique();
        if (!user) throw new Error("User not found");

        const existing = await ctx.db.query("attendance").withIndex("by_userId", q => q.eq("userId", user._id)).collect();
        // Hapus data lama agar bisa di-refresh
        for (const record of existing) {
            await ctx.db.delete(record._id);
        }

        // Ambil jadwal mahasiswa
        const schedules = await ctx.db.query("classSchedules")
            .withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase()))
            .collect();
        
        if (schedules.length === 0) {
            return "Mahasiswa belum punya jadwal kelas (classSchedules).";
        }

        // Auto generate data absensi acak untuk tiap jadwal
        for (const schedule of schedules) {
            if (schedule.courseCode === "-") continue; // Abaikan Kuliah Umum tanpa kode

            const total = 14; // Standar pertemuan
            const present = Math.floor(Math.random() * 5) + 10; // Absensi acak antara 10 - 14
            const remaining = total - present;
            const absent = Math.floor(remaining / 2);
            const permit = remaining - absent;

            await ctx.db.insert("attendance", { 
                userId: user._id, 
                courseCode: schedule.courseCode, 
                courseName: schedule.courseName, 
                presentCount: present, 
                absentCount: absent, 
                permitCount: permit, 
                sickCount: 0, 
                totalMeetings: total 
            });
        }
        
        return "Berhasil menyemai data absensi.";
    }
});
