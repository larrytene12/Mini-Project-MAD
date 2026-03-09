import { ConvexProvider, ConvexReactClient } from "convex/react";
import { Stack } from "expo-router";
import { ThemeProvider } from "../hooks/useTheme";

// Link asli milikmu
const convex = new ConvexReactClient("https://rosy-magpie-77.convex.cloud");

export const unstable_settings = {
  initialRouteName: "index",
};

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ConvexProvider client={convex}>
        <Stack
          // Memaksa Expo Router untuk selalu menganggap 'index' sebagai titik awal
          initialRouteName="index"
          screenOptions={{
            headerShown: false,
            animation: 'fade' // Animasi perpindahan halus
          }}
        >
          {/* Halaman Welcome */}
          <Stack.Screen name="index" />

          {/* Grup Navigasi (karena memiliki _layout.tsx sendiri) */}
          <Stack.Screen name="(student)" />

          {/* Jalur Khusus (Karena _layout.tsx di dalamnya belum ada, kita panggil persis file-nya) */}
          <Stack.Screen name="(auth)/login" />
        </Stack>
      </ConvexProvider>
    </ThemeProvider>
  );
}