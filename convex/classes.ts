import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

const MY_SCHEDULE = [
  {
    courseCode: "IF1112",
    courseName: "Aljabar Linear Fundamental - C",
    teacher: "Lontaan, Rolly Junius",
    credits: 3,
    days: ["Selasa", "Kamis"],
    time: "08.40 - 10.00",
    room: "GK1 - 403"
  },
  {
    courseCode: "COPS000",
    courseName: "Basic Computer Skill - H",
    teacher: "Rolos, Oklin",
    credits: 3,
    days: ["Selasa", "Kamis"],
    time: "13.10 - 14.30",
    room: "GK1 - Keyboarding I Lab"
  },
  {
    courseCode: "IS1113",
    courseName: "Computer Programming - D",
    teacher: "Laoh, Lidya Citra",
    credits: 6,
    days: ["Senin", "Rabu"],
    time: "07.10 - 09.50",
    room: "GA - 201 Computer Lab"
  },
  {
    courseCode: "IF1111",
    courseName: "Introduction to Computing - B",
    teacher: "Raissa Camilla",
    credits: 3,
    days: ["Senin", "Rabu"],
    time: "14.40 - 16.00",
    room: "GK3 - 202"
  },
  {
    courseCode: "FILG181",
    courseName: "The Exemplary Living I - C",
    teacher: "Warouw, Winda",
    credits: 2,
    days: ["Jumat"],
    time: "08.10 - 10.00",
    room: "GK3 - 204"
  },
  {
    courseCode: "BIU204",
    courseName: "Pre-Intermediate English II - A",
    teacher: "Baureh, Gabriella",
    credits: 3,
    days: ["Senin", "Rabu"],
    time: "10.10 - 11.30",
    room: "GK2 - 119"
  },
  {
    courseCode: "-",
    courseName: "Kuliah Umum",
    teacher: "-",
    credits: 0,
    days: ["Selasa", "Kamis"],
    time: "10.10 - 11.30",
    room: "-"
  }
];

export const getClasses = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db.query("classSchedules")
            .withIndex("by_nim", q => q.eq("nim", args.nim))
            .collect();
    },
});

export const seedMySchedule = mutation({
    handler: async (ctx) => {
        // Cek apakah jadwal Larry sudah dimasukkan sebelumnya
        const existing = await ctx.db.query("classSchedules")
            .withIndex("by_nim", q => q.eq("nim", "S221011"))
            .first();
            
        if (existing) {
            return "Jadwal sudah dimasukkan ke database (Tabel classSchedules).";
        }
        
        // Simpan ke database
        for (const schedule of MY_SCHEDULE) {
            await ctx.db.insert("classSchedules", {
                ...schedule,
                nim: "S221011"
            });
        }
        
        return "Berhasil menyemai jadwal ke database (Tabel classSchedules) untuk NIM S221011.";
    }
});
