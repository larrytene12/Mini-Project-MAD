import { mutation } from "./_generated/server";

export const insertCPlusGrade = mutation({
    handler: async (ctx) => {
        // Cari id S221011
        const larry = await ctx.db.query("users").filter(q => q.eq(q.field("nim"), "S221011")).unique();
        if (!larry) return "Mahasiswa S221011 tidak ditemukan.";

        // Buat atau cari mata kuliah Dummy untuk Testing
        let course = await ctx.db.query("courses").filter(q => q.eq(q.field("code"), "TEST999")).unique();
        let courseId;
        if (!course) {
            courseId = await ctx.db.insert("courses", {
                code: "TEST999",
                name: "Mata Kuliah Uji Coba",
                credits: 4, // 4 SKS agar berdampak besar pada IPK
                semester: 6,
                prodi: "Informatika"
            });
        } else {
            courseId = course._id;
        }

        // Tambahkan nilai C+ (Poin: 2.33)
        await ctx.db.insert("grades", {
            userId: larry._id,
            courseId: courseId,
            grade: "C+",
            point: 2.33 
        });

        return "Berhasil menambahkan nilai C+ (2.33) untuk mata kuliah 4 SKS kepada S221011.";
    }
});
