import { v } from "convex/values";
import { query } from "./_generated/server";

export const getStudentData = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        return null;
    },
});
