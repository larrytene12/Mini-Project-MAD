import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

const LECTURERS = [
  // Dekan
  { name: "Stenly R. Pungus, S.Kom., MT., M.M., PhD", department: "Dekan FILKOM", email: "stenly.pungus@unklab.ac.id", avatarKey: "stenly_pungus" },
  // Kaprodi
  { name: "Semmy Taju, S.Kom., M.S., PhD", department: "Kaprodi Informatika", email: "semmy.taju@unklab.ac.id", avatarKey: "semmy_taju" },
  { name: "Jimmy Moedjahedy, MM, M.Kom", department: "Kaprodi Sistem Informasi", email: "jimmy.moedjahedy@unklab.ac.id", avatarKey: "jimmy_moedjahedy" },
  { name: "Ir. Marchel T. Tombeng, S.Kom., M.S., IPM", department: "Kaprodi Teknologi Informasi", email: "marchel.tombeng@unklab.ac.id", avatarKey: "marchel_tombeng" },
  // Dosen FILKOM
  { name: "Prof. Andrew T. Liem, M.T., Ph.D", department: "Dosen FILKOM", email: "andrew.liem@unklab.ac.id", avatarKey: "andrew_liem" },
  { name: "Debby E. Sondakh, S.Kom., M.T., Ph.D", department: "Dosen FILKOM", email: "debby.sondakh@unklab.ac.id", avatarKey: "debby_sondakh" },
  { name: "Ir. Edson Y. Putra, M.Kom.", department: "Dosen FILKOM", email: "edson.putra@unklab.ac.id", avatarKey: "edson_putra" },
  { name: "George M. W. Tangka, S.Kom., MBA", department: "Dosen FILKOM", email: "george.tangka@unklab.ac.id", avatarKey: "george_tangka" },
  { name: "Green A. Sandag, S.Kom., M.S.", department: "Dosen FILKOM", email: "green.sandag@unklab.ac.id", avatarKey: "green_sandag" },
  { name: "Jacqueline M. S. Waworundeng, M.T.", department: "Dosen FILKOM", email: "jacqueline.waworundeng@unklab.ac.id", avatarKey: "jacqueline_waworundeng" },
  { name: "Joe Y. Mambu, BSIT, MCIS", department: "Dosen FILKOM", email: "joe.mambu@unklab.ac.id", avatarKey: "joe_mambu" },
  { name: "Lidya C. Laoh, S.Kom, MMSI", department: "Dosen FILKOM", email: "lidya.laoh@unklab.ac.id", avatarKey: "lidya_laoh" },
  { name: "Oktoverano H. Lengkong, S.Kom, M.Ds, MM", department: "Dosen FILKOM", email: "oktoverano.lengkong@unklab.ac.id", avatarKey: "oktoverano_lengkong" },
  { name: "Reymon Rotikan, S.Kom., M.S., M.M", department: "Dosen FILKOM", email: "reymon.rotikan@unklab.ac.id", avatarKey: "reymon_rotikan" },
  { name: "Reynoldus A. Sahulata, S.Kom., M.M", department: "Dosen FILKOM", email: "reynoldus.sahulata@unklab.ac.id", avatarKey: "reynoldus_sahulata" },
  { name: "Rolly Lontaan, M.Kom.", department: "Dosen FILKOM", email: "rolly.lontaan@unklab.ac.id", avatarKey: "rolly_lontaan" },
  { name: "Stenly I. Adam, S.Kom., M.Sc.", department: "Dosen FILKOM", email: "stenly.adam@unklab.ac.id", avatarKey: "stenly_adam" },
  { name: "Wilsen Mokodaser, S.Kom.", department: "Dosen FILKOM", email: "wilsen.mokodaser@unklab.ac.id", avatarKey: "wilsen_mokodaser" }
];

export const getLecturers = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("lecturers").collect();
    },
});

export const seedLecturers = mutation({
    handler: async (ctx) => {
        const existing = await ctx.db.query("lecturers").collect();
        if (existing.length > 0) {
            // Update existing data with avatarKey & password
            for (const lecturer of existing) {
                const patchData: any = {};
                const match = LECTURERS.find(l => l.name === lecturer.name);
                if (match && match.avatarKey && !lecturer.avatarKey) {
                    patchData.avatarKey = match.avatarKey;
                }
                if (!lecturer.password) {
                    patchData.password = "123";
                }
                // Terapkan patch jika ada perubahan
                if (Object.keys(patchData).length > 0) {
                    await ctx.db.patch(lecturer._id, patchData);
                }
            }
            return "Data dosen diperbarui dengan avatarKey & password (Tabel lecturers).";
        }
        
        for (const lecturer of LECTURERS) {
            // Menambahkan password default saat pertama kali dibuat
            await ctx.db.insert("lecturers", { ...lecturer, password: "123" });
        }
        
        return "Berhasil menyemai 18 data dosen ke database (Tabel lecturers).";
    }
});

export const getLecturerByEmail = query({
    args: { email: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db.query("lecturers").filter(q => q.eq(q.field("email"), args.email)).first();
    }
});

export const getLecturerClasses = query({
    args: { lecturerId: v.id("lecturers") },
    handler: async (ctx, args) => {
        const classes = await ctx.db.query("classes").withIndex("by_lecturerId", q => q.eq("lecturerId", args.lecturerId)).collect();
        return Promise.all(classes.map(async (cls) => {
            const course = await ctx.db.get(cls.courseId);
            return {
                ...cls,
                courseCode: course?.code,
                courseName: course?.name,
                courseCredits: course?.credits
            };
        }));
    }
});

export const getLecturerStudents = query({
    args: {},
    handler: async (ctx) => {
        // Mock returning all users who are students as "Mahasiswa Bimbingan/Wali"
        return await ctx.db.query("users").filter(q => q.eq(q.field("role"), "student")).collect();
    }
});
