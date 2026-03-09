export function useStudent() {
    return {
        getActiveStudent: () => ({ nim: "S221011" }),
        stats: { gpa: 3.8, credits: 110 }
    };
}
