import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getStudentConsultations = query({
    args: { studentId: v.id("users") },
    handler: async (ctx, args) => {
        const consultations = await ctx.db
            .query("consultation")
            .withIndex("by_studentId", (q) => q.eq("studentId", args.studentId))
            .order("desc")
            .collect();
            
        return Promise.all(consultations.map(async (c) => {
            const lecturer = await ctx.db.get(c.lecturerId);
            return {
                ...c,
                lecturerName: lecturer?.name || "Unknown Lecturer",
                lecturerDept: lecturer?.department || "Unknown Dept"
            };
        }));
    },
});

export const getLecturerConsultations = query({
    args: { lecturerId: v.id("lecturers") },
    handler: async (ctx, args) => {
        const consultations = await ctx.db
            .query("consultation")
            .withIndex("by_lecturerId", (q) => q.eq("lecturerId", args.lecturerId))
            .order("desc")
            .collect();
            
        return Promise.all(consultations.map(async (c) => {
            const student = await ctx.db.get(c.studentId);
            return {
                ...c,
                studentName: student?.name || "Unknown Student",
                studentNim: student?.nim || "Unknown NIM"
            };
        }));
    },
});

export const requestConsultation = mutation({
    args: {
        studentId: v.id("users"),
        lecturerId: v.id("lecturers"),
        date: v.number(),
        notes: v.string(),
        requestedDate: v.optional(v.string()),
        requestedTime: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        return await ctx.db.insert("consultation", {
            studentId: args.studentId,
            lecturerId: args.lecturerId,
            date: args.date,
            status: "pending",
            notes: args.notes,
            requestedDate: args.requestedDate,
            requestedTime: args.requestedTime,
        });
    }
});

export const updateConsultationStatus = mutation({
    args: {
        consultationId: v.id("consultation"),
        status: v.string() // "approved", "rejected"
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.consultationId, {
            status: args.status
        });
    }
});
