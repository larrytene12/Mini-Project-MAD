# Folder Foto Dosen

Simpan foto-foto dosen di dalam folder ini (`assets/images/lecturers/`).

## Cara Penggunaan:
1. Masukkan foto ke folder ini, contoh: `stenly_pungus.jpg`.
2. Buka file `app/(student)/lecturers.tsx`.
3. Pada bagian atas file, cari variabel `lecturerImages`.
4. Hapus komentar (`//`) pada foto yang sesuai dan pastikan nama filenya benar.

```tsx
const lecturerImages: Record<string, any> = {
  "stenly_pungus": require('../../assets/images/lecturers/stenly_pungus.jpg'),
  // tambahkan nama dosen lainnya di sini...
};
```

Catatan: Karena pembatasan React Native (Metro Bundler), Anda harus menuliskan `require` secara manual (statis) seperti contoh di atas untuk setiap foto. Jika foto belum ada, biarkan saja dikomentari, aplikasi akan otomatis menampilkan inisial saja.
