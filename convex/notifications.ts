import { v } from "convex/values";
import { query } from "./_generated/server";

export const getNotifications = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        return [];
    },
});
