export function useBiometrics() {
    return {
        isSupported: false,
        authenticate: async () => false
    };
}
