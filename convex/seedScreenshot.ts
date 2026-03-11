import { mutation } from "./_generated/server";

export const addScreenshotGrades = mutation({
    handler: async (ctx) => {
        // Find Larry
        const larry = await ctx.db.query("users").filter(q => q.eq(q.field("nim"), "S221011")).unique();
        if (!larry) return "Mahasiswa dengan NIM S221011 tidak ditemukan.";

        const coursesToCreate = [
            { code: "IFAK361", name: "Jaringan Komputer II", credits: 3, semester: 6, prodi: "Informatika" },
            { code: "UNKL311", name: "Kehidupan Keluarga", credits: 2, semester: 6, prodi: "Umum" },
            { code: "IFMI351", name: "Pengembangan Web Front-End", credits: 3, semester: 6, prodi: "Informatika" },
            { code: "IFGI341", name: "Interaksi Manusia dan Komputer", credits: 3, semester: 6, prodi: "Informatika" },
            { code: "IFGI441", name: "Pengantar Pengembangan Game", credits: 3, semester: 6, prodi: "Informatika" },
            { code: "IFKJ321", name: "Konsep Sistem Operasi", credits: 3, semester: 6, prodi: "Informatika" },
            { code: "IFRL311", name: "Analisis dan Perancangan Sistem", credits: 3, semester: 6, prodi: "Informatika" },
        ];

        const gradesToAdd = [
            { code: "IFAK361", grade: "A", point: 4.0 },
            { code: "UNKL311", grade: "A", point: 4.0 },
            { code: "IFMI351", grade: "A", point: 4.0 },
            { code: "IFGI341", grade: "A-", point: 3.67 },
            { code: "IFGI441", grade: "A", point: 4.0 },
            { code: "IFKJ321", grade: "A", point: 4.0 },
            { code: "IFRL311", grade: "A-", point: 3.67 },
        ];

        let addedCount = 0;

        for (const c of coursesToCreate) {
            let course = await ctx.db.query("courses").filter(q => q.eq(q.field("code"), c.code)).unique();
            let courseId;
            if (!course) {
                courseId = await ctx.db.insert("courses", c);
            } else {
                courseId = course._id;
            }

            const gradeInfo = gradesToAdd.find(g => g.code === c.code);
            if (gradeInfo) {
                const existingGrade = await ctx.db.query("grades")
                    .filter(q => q.and(q.eq(q.field("userId"), larry._id), q.eq(q.field("courseId"), courseId)))
                    .first();
                if (!existingGrade) {
                    await ctx.db.insert("grades", {
                        userId: larry._id,
                        courseId: courseId,
                        grade: gradeInfo.grade,
                        point: gradeInfo.point
                    });
                    addedCount++;
                }
            }
        }
        
        return `Berhasil menambahkan ${addedCount} data nilai baru untuk S221011.`;
    }
});
