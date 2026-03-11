import { query } from "./_generated/server";

export const checkUsers = query({
    args: {},
    handler: async (ctx) => {
        const users = await ctx.db.query("users").collect();
        return users.map(u => ({
            name: u.name,
            nim: u.nim,
            gpa: u.gpa,
            semester: u.semester
        }));
    }
});
