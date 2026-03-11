import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";

// MIGRASI: Hapus semua data lama di tabel invoices tanpa validasi skema
export const deleteAllInvoices = mutation({
    handler: async (ctx) => {
        const all = await ctx.db.query("invoices").collect();
        for (const doc of all) {
            await ctx.db.delete(doc._id);
        }
        return `Dihapus ${all.length} dokumen dari tabel invoices.`;
    }
});

export const getInvoices = query({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db.query("users").withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase())).unique();
        if (!user) return { user: null, transactions: [] };

        const transactions = await ctx.db.query("invoices")
            .withIndex("by_userId", q => q.eq("userId", user._id))
            .collect();

        // Sort by date descending (terbaru di atas), filter yang punya date (format baru)
        const validTx = transactions.filter(t => !!t.date && !!t.description);
        validTx.sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime());

        // Hitung saldo: saldo = total debit - total kredit (kredit = tagihan, debit = pembayaran)
        let balance = 0;
        for (const t of validTx) {
            if (t.credit) balance += t.credit;   // credit = tagihan bertambah (saldo negatif)
            if (t.debit) balance -= t.debit;     // debit  = pembayaran mengurangi hutang
        }

        return { user, transactions: validTx, balance };
    }
});

export const seedInvoices = mutation({
    args: { nim: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db.query("users").withIndex("by_nim", q => q.eq("nim", args.nim.toUpperCase())).unique();
        if (!user) throw new Error("User not found");

        const existing = await ctx.db.query("invoices").withIndex("by_userId", q => q.eq("userId", user._id)).collect();
        for (const record of existing) {
            await ctx.db.delete(record._id);
        }

        const studentName = user.name || "Mahasiswa";

        // Data transasksi persis mengikuti screenshot UNKLAB
        const transactions = [
            { date: "2026-02-17", description: `VA MDR 17/02/26 ${studentName}`,                        debit: 3000000 },
            { date: "2026-01-23", description: "REGISTRATION CHARGES SEMESTER 2, 2025/2026",            credit: 10527000 },
            { date: "2026-01-22", description: "REGISTRATION CHARGES SEMESTER 2, 2025/2026",            debit: 10527000 },
            { date: "2026-01-05", description: `VA MDR 05/01/26 ${studentName}`,                        debit: 4500000 },
            { date: "2025-11-15", description: `VA MDR 15/11/25 ${studentName}`,                        debit: 140000 },
            { date: "2025-11-07", description: `VA MDR 07/11/25 ${studentName}`,                        debit: 2200000 },
            { date: "2025-09-23", description: `VA MDR 23/09/25 ${studentName}`,                        debit: 2300000 },
        ];

        for (const t of transactions) {
            await ctx.db.insert("invoices", {
                userId: user._id,
                date: t.date,
                description: t.description,
                debit: t.debit,
                credit: t.credit,
            });
        }

        return "Berhasil menyemai data transaksi keuangan.";
    }
});
