import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image
} from 'react-native';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const { type } = useLocalSearchParams();
    const router = useRouter();

    const isLecturer = type === 'lecturer';
    const [nim, setNim] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const loginStudentResult = useQuery(
        api.auth.loginUser,
        !isLecturer && nim ? { nim: nim.trim().toUpperCase(), password } : "skip"
    );

    const loginLecturerResult = useQuery(
        api.auth.loginLecturer,
        isLecturer && email ? { email: email.trim(), password } : "skip"
    );

    const handleLogin = () => {
        if (isLecturer && (!email || !password)) {
            Alert.alert("Perhatian", "Harap isi Email dan Password anda.");
            return;
        }
        if (!isLecturer && (!nim || !password)) {
            Alert.alert("Perhatian", "Harap isi NIM dan Password anda.");
            return;
        }

        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            if (isLecturer) {
                if (loginLecturerResult?.success) {
                    router.replace({ pathname: '/(lecturer)', params: { email: email.trim() } } as any);
                } else {
                    Alert.alert("Gagal Login", loginLecturerResult?.message || "Email tidak terdaftar atau password salah.");
                }
            } else {
                if (loginStudentResult?.success) {
                    router.replace({ pathname: '/(student)', params: { userNim: nim.trim().toUpperCase() } } as any);
                } else {
                    Alert.alert("Gagal Login", loginStudentResult?.message || "NIM tidak terdaftar atau password salah.");
                }
            }
        }, 1200);
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
                    <Text style={styles.backText}>Kembali</Text>
                </TouchableOpacity>

                <View style={styles.illustrationContainer}>
                    <Image
                        source={{uri: "https://cdni.iconscout.com/illustration/premium/thumb/graduation-4620353-3833219.png"}}
                        style={styles.illustration}
                        resizeMode="contain"
                    />
                </View>

                <Text style={styles.titleText}>{isLecturer ? 'Portal Dosen' : 'S1 Akademik'}</Text>

                <View style={styles.formContainer}>
                    {/* NIM/EMAIL INPUT */}
                    <Text style={styles.inputLabel}>{isLecturer ? 'Email Dosen' : 'NIM'}</Text>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            placeholder={isLecturer ? "Masukkan Email (@unklab.ac.id)" : "Masukkan NIM..."}
                            style={styles.input}
                            placeholderTextColor="#BBB"
                            autoCapitalize="none"
                            keyboardType={isLecturer ? "email-address" : "default"}
                            value={isLecturer ? email : nim}
                            onChangeText={isLecturer ? setEmail : setNim}
                        />
                    </View>

                    {/* PASSWORD INPUT */}
                    <Text style={styles.inputLabel}>Password</Text>
                    <View style={styles.inputWrapper}>
                        <TextInput
                            placeholder="Masukkan Password..."
                            secureTextEntry={!showPassword}
                            style={styles.input}
                            placeholderTextColor="#BBB"
                            value={password}
                            onChangeText={setPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                            <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#999" />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.forgotPass}>
                        <Text style={styles.forgotText}>Lupa Password?</Text>
                    </TouchableOpacity>

                    {/* LOGIN BUTTON */}
                    <TouchableOpacity activeOpacity={0.8} onPress={handleLogin} disabled={loading} style={styles.loginBtn}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Masuk</Text>}
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    scrollContainer: { flexGrow: 1, padding: 30, paddingTop: 50 },
    backButton: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    backText: { fontSize: 16, fontWeight: 'bold', color: '#1A1A1A', marginLeft: 10 },
    illustrationContainer: { alignItems: 'center', marginBottom: 30 },
    illustration: { width: 140, height: 140 },
    titleText: { fontSize: 26, fontWeight: '800', color: '#1A1A1A', marginBottom: 25 },
    formContainer: { width: '100%' },
    inputLabel: { fontSize: 13, fontWeight: '600', color: '#666', marginBottom: 8 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FA', borderRadius: 12, paddingHorizontal: 15, marginBottom: 20, height: 55, borderWidth: 1, borderColor: '#E9ECEF' },
    input: { flex: 1, color: '#333', fontSize: 15, fontWeight: '500' },
    eyeBtn: { padding: 5 },
    forgotPass: { alignSelf: 'flex-end', marginBottom: 35 },
    forgotText: { color: '#6B4EFF', fontSize: 13, fontWeight: '600' },
    loginBtn: { width: '100%', paddingVertical: 16, borderRadius: 14, backgroundColor: '#6B4EFF', alignItems: 'center', shadowColor: '#6B4EFF', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
    loginBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' }
});