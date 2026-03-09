import { v } from "convex/values";
import { query } from "./_generated/server";

export const loginUser = query({
  args: { nim: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    // 1. Cari langsung di tabel "users" menggunakan index "by_nim"
    const user = await ctx.db
      .query("users")
      .withIndex("by_nim", (q) => q.eq("nim", args.nim))
      .unique();

    // 2. Jika user tidak ditemukan
    if (!user) {
      return { success: false, message: "NIM tidak terdaftar" };
    }

    // 3. Cek password
    if (user.password !== args.password) {
      return { success: false, message: "Password salah" };
    }

    // 4. Jika berhasil, kirim data user
    return {
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        nim: user.nim,
        role: user.role,
        faculty: user.faculty || "Tidak Diketahui",
        studyProgram: user.studyProgram || "Tidak Diketahui",
        academicStatus: user.academicStatus || "Tidak Aktif",
        profileImage: user.profileImage,
      }
    };
  },
});

export const getUser = query({
  args: { nim: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_nim", (q) => q.eq("nim", args.nim))
      .unique();

    if (!user) return null;

    return {
      _id: user._id,
      name: user.name,
      nim: user.nim,
      role: user.role,
      faculty: user.faculty || "Tidak Diketahui",
      studyProgram: user.studyProgram || "Tidak Diketahui",
      academicStatus: user.academicStatus || "Tidak Aktif",
      profileImage: user.profileImage,
    };
  },
});

export const loginLecturer = query({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    // Cari di tabel "lecturers"
    const lecturer = await ctx.db
      .query("lecturers")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!lecturer) {
      return { success: false, message: "Email Dosen tidak terdaftar" };
    }

    if (lecturer.password && args.password !== lecturer.password) {
      return { success: false, message: "Password salah" };
    } else if (!lecturer.password && args.password !== "123") {
      // Fallback jika belum di-seed
      return { success: false, message: "Password salah" };
    }

    return {
      success: true,
      user: {
        _id: lecturer._id,
        name: lecturer.name,
        email: lecturer.email,
        department: lecturer.department,
        avatarKey: lecturer.avatarKey,
        role: "lecturer",
      }
    };
  },
});