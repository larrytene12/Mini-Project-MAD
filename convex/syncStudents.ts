import { mutation } from "./_generated/server";

export const syncAllStudentsGPA = mutation({
    handler: async (ctx) => {
        const users = await ctx.db.query("users").collect();
        let updatedCount = 0;

        for (const user of users) {
            if (!user.nim) continue;

            const grades = await ctx.db
                .query("grades")
                .withIndex("by_userId", (q) => q.eq("userId", user._id))
                .collect();

            let totalPoints = 0;
            let totalSks = 0;

            for (const g of grades) {
                const course = await ctx.db.get(g.courseId);
                if (course) {
                    totalPoints += (g.point * course.credits);
                    totalSks += course.credits;
                }
            }

            const gpa = totalSks === 0 ? 0 : parseFloat((totalPoints / totalSks).toFixed(2));

            // Perbarui data gpa di tabel users
            await ctx.db.patch(user._id, { gpa: gpa, semester: user.semester || 1 });
            updatedCount++;
        }

        return `Berhasil mensinkronisasi data IPK asli untuk ${updatedCount} user mahasiswa di tabel users.`;
    }
});
