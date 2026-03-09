import { mutation } from "./_generated/server";

export const runFullSetup = mutation({
    handler: async (ctx) => {
        // --- 1. SEED USERS (4 Mahasiswa, NIM S22) ---
        const usersToCreate = [
            { name: "Larry Mahasiswa", nim: "S221011", password: "123", role: "student" as const, faculty: "Ilmu Komputer", studyProgram: "Informatika - S1", academicStatus: "Aktif (Reguler)", profileImage: "" },
            { name: "Sutan Zaki", nim: "S221012", password: "123", role: "student" as const, faculty: "Fakultas Keperawatan", studyProgram: "Keperawatan - S1", academicStatus: "Aktif", profileImage: "" },
            { name: "Indah Permata", nim: "S221013", password: "123", role: "student" as const, faculty: "Fakultas Ekonomi", studyProgram: "Akuntansi - S1", academicStatus: "Aktif", profileImage: "" },
            { name: "Budi Setiadi", nim: "S221014", password: "123", role: "student" as const, faculty: "Keguruan dan Ilmu Pendidikan", studyProgram: "Pendidikan Agama - S1", academicStatus: "Cuti", profileImage: "" },
        ];

        const userIds = [];
        for (const u of usersToCreate) {
            // Cek apakah user sudah ada
            const existing = await ctx.db.query("users").filter(q => q.eq(q.field("nim"), u.nim)).unique();
            if (!existing) {
                const id = await ctx.db.insert("users", u);
                userIds.push(id);
            } else {
                // Update (patch) user yang sudah ada agar field baru seperti faculty terisi
                await ctx.db.patch(existing._id, u);
                userIds.push(existing._id);
            }
        }

        // --- 2. SEED COURSES (Kurikulum FILKOM) ---
        const coursesToCreate = [
            { code: "IS1113", name: "Pemrograman Komputer", credits: 6, semester: 1, prodi: "Informatika" },
            { code: "MATH173", name: "Matematika Diskrit", credits: 2, semester: 1, prodi: "Informatika" },
            { code: "IF1211", name: "Algoritma & Struktur Data", credits: 4, semester: 2, prodi: "Informatika" },
            { code: "IF2113", name: "Basis Data", credits: 4, semester: 3, prodi: "Informatika" },
        ];

        const courseIds = [];
        for (const c of coursesToCreate) {
            const existing = await ctx.db.query("courses").filter(q => q.eq(q.field("code"), c.code)).unique();
            if (!existing) {
                const id = await ctx.db.insert("courses", c);
                courseIds.push(id);
            } else {
                courseIds.push(existing._id);
            }
        }

        // --- 3. SEED GRADES (Berikan Nilai untuk Larry) ---
        // Larry adalah user pertama di array (index 0)
        const larryId = userIds[0];

        // Kita cek apakah Larry sudah punya nilai atau belum
        const hasGrades = await ctx.db.query("grades").filter(q => q.eq(q.field("userId"), larryId)).first();

        if (!hasGrades) {
            // Larry dapat A di Pemrograman Komputer (6 SKS) dan Algoritma (4 SKS)
            await ctx.db.insert("grades", { userId: larryId, courseId: courseIds[0], grade: "A", point: 4.0 });
            await ctx.db.insert("grades", { userId: larryId, courseId: courseIds[2], grade: "A-", point: 3.75 });
        }

        // --- 4. SEED CLASSES (Kelas Dosen) ---
        const lecturers = await ctx.db.query("lecturers").collect();
        const jimmyId = lecturers.find(l => l.avatarKey === "jimmy_moedjahedy")?._id;
        const andrewId = lecturers.find(l => l.avatarKey === "andrew_liem")?._id;

        if (jimmyId && courseIds.length > 0) {
            const hasClasses = await ctx.db.query("classes").filter(q => q.eq(q.field("lecturerId"), jimmyId)).first();
            if (!hasClasses) {
                await ctx.db.insert("classes", { lecturerId: jimmyId, courseId: courseIds[0], room: "GK1 101", schedule: "Senin, 08:00 - 10:00" });
                await ctx.db.insert("classes", { lecturerId: jimmyId, courseId: courseIds[3], room: "Lab A", schedule: "Rabu, 13:00 - 15:00" });
            }
        }

        if (andrewId && courseIds.length > 2) {
            const hasClasses = await ctx.db.query("classes").filter(q => q.eq(q.field("lecturerId"), andrewId)).first();
            if (!hasClasses) {
                await ctx.db.insert("classes", { lecturerId: andrewId, courseId: courseIds[2], room: "GK2 201", schedule: "Selasa, 10:00 - 12:00" });
            }
        }

        return "Setup Berhasil! User, Matkul, Nilai, dan Kelas telah disemai dengan sukses.";
    },
});