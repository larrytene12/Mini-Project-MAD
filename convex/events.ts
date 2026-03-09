import { v } from "convex/values";
import { query } from "./_generated/server";

export const getEvents = query({
    args: {},
    handler: async (ctx) => {
        return [];
    },
});
