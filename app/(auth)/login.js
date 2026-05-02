import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView, Platform,
  StatusBar,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { auth } from '../../firebase';

const { width, height } = Dimensions.get('window');

// ── Circuit corner decoration ─────────────────────────────────────────
function CornerDecor({ style }) {
  return (
    <View style={[styles.cornerWrap, style]}>
      <View style={styles.cornerBlock}>
        <View style={styles.cornerDotRow}>
          {[...Array(5)].map((_, i) => (
            <View key={i} style={[styles.cornerDot, i === 2 && styles.cornerDotLit]} />
          ))}
        </View>
        <View style={styles.cornerDotRow}>
          {[...Array(5)].map((_, i) => (
            <View key={i} style={[styles.cornerDot, i === 4 && styles.cornerDotLit]} />
          ))}
        </View>
      </View>
      <View style={styles.cornerGlow} />
    </View>
  );
}

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);
  const router = useRouter();

  const login = async () => {
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      setError(friendlyError(e.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code) => {
    switch (code) {
      case 'auth/invalid-credential': return 'Invalid email or password.';
      case 'auth/user-not-found': return 'No account found with this email.';
      case 'auth/wrong-password': return 'Incorrect password.';
      case 'auth/invalid-email': return 'Please enter a valid email.';
      case 'auth/too-many-requests': return 'Too many attempts. Try again later.';
      default: return 'Something went wrong. Please try again.';
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#ede8e0" />

      {/* ── Circuit line traces ── */}
      <View style={styles.lineTop} />
      <View style={styles.lineBottom} />
      <View style={styles.lineLeft} />
      <View style={styles.lineRight} />

      {/* ── Corner decorations ── */}
      <CornerDecor style={styles.cornerTL} />
      <CornerDecor style={styles.cornerTR} />
      <CornerDecor style={styles.cornerBL} />
      <CornerDecor style={styles.cornerBR} />

      <KeyboardAvoidingView
        style={styles.center}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* ── Card ── */}
        <View style={styles.card}>
          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logo}>
              <Text style={styles.logoIcon}>◎</Text>
            </View>
            {/* Side dots */}
            <View style={[styles.sideDots, { left: -28 }]}>
              {[...Array(5)].map((_, i) => <View key={i} style={styles.sideDot} />)}
            </View>
            <View style={[styles.sideDots, { right: -28 }]}>
              {[...Array(5)].map((_, i) => <View key={i} style={styles.sideDot} />)}
            </View>
          </View>

          <Text style={styles.headline}>Welcome Back</Text>
          <View style={styles.subRow}>
            <Text style={styles.subText}>Don't have an account yet? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.subLink}>Sign up</Text>
            </TouchableOpacity>
          </View>

          {/* Email field */}
          <View style={[styles.inputRow, focused === 'email' && styles.inputRowFocused]}>
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#a89f96"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
            />
          </View>

          {/* Password field */}
          <View style={[styles.inputRow, focused === 'pw' && styles.inputRowFocused]}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#a89f96"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              onFocus={() => setFocused('pw')}
              onBlur={() => setFocused(null)}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {/* Login button */}
          <TouchableOpacity
            style={[styles.loginBtn, loading && { opacity: 0.7 }]}
            onPress={login}
            disabled={loading}
            activeOpacity={0.88}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.loginBtnText}>Login</Text>
            }
          </TouchableOpacity>

        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const C = {
  bg: '#ede8e0',
  card: '#f7f4ef',
  border: '#d8d1c8',
  borderFocus: '#9e8f82',
  text: '#2a2218',
  muted: '#7a6f65',
  line: '#cdc8c0',
  dot: '#b8b2aa',
  dotLit: '#c4956a',
  blue: '#2D72F3',
};

const CARD_W = Math.min(width * 0.88, 360);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Circuit lines
  lineTop: {
    position: 'absolute', top: height * 0.18, left: 0, right: 0,
    height: 1, backgroundColor: C.line,
  },
  lineBottom: {
    position: 'absolute', bottom: height * 0.18, left: 0, right: 0,
    height: 1, backgroundColor: C.line,
  },
  lineLeft: {
    position: 'absolute', top: 0, bottom: 0, left: width * 0.18,
    width: 1, backgroundColor: C.line,
  },
  lineRight: {
    position: 'absolute', top: 0, bottom: 0, right: width * 0.18,
    width: 1, backgroundColor: C.line,
  },

  // Corners
  cornerWrap: { position: 'absolute', alignItems: 'center' },
  cornerTL: { top: height * 0.08, left: width * 0.07 },
  cornerTR: { top: height * 0.08, right: width * 0.07 },
  cornerBL: { bottom: height * 0.08, left: width * 0.07 },
  cornerBR: { bottom: height * 0.08, right: width * 0.07 },
  cornerBlock: {
    backgroundColor: '#2a2218', borderRadius: 6,
    padding: 8, gap: 4,
  },
  cornerDotRow: { flexDirection: 'row', gap: 4 },
  cornerDot: {
    width: 5, height: 5, borderRadius: 2.5,
    backgroundColor: '#4a4035',
  },
  cornerDotLit: { backgroundColor: C.dotLit },
  cornerGlow: {
    marginTop: 6, width: 8, height: 8, borderRadius: 4,
    backgroundColor: C.dotLit, opacity: 0.9,
  },

  // Card
  card: {
    width: CARD_W,
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#8b7355',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    alignItems: 'center',
  },

  // Logo
  logoWrap: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, position: 'relative' },
  logo: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: '#2a2218', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#3d3530',
  },
  logoIcon: { color: C.dotLit, fontSize: 22, fontWeight: '700' },
  sideDots: { position: 'absolute', gap: 4, flexDirection: 'row' },
  sideDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.dot },

  // Headings
  headline: { fontSize: 22, fontWeight: '700', color: C.text, marginBottom: 6 },
  subRow: { flexDirection: 'row', marginBottom: 22 },
  subText: { fontSize: 13, color: C.muted },
  subLink: { fontSize: 13, color: C.text, fontWeight: '700' },

  // Inputs
  inputRow: {
    width: '100%', flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#eeeae4', borderRadius: 8, borderWidth: 1,
    borderColor: C.border, paddingHorizontal: 12, marginBottom: 12,
  },
  inputRowFocused: { borderColor: C.borderFocus, backgroundColor: '#ebe6de' },
  inputIcon: { fontSize: 14, marginRight: 8, color: C.muted },
  input: { flex: 1, paddingVertical: 13, fontSize: 14, color: C.text },

  error: { color: '#c0392b', fontSize: 12, marginBottom: 10, textAlign: 'center' },

  // Login btn
  loginBtn: {
    width: '100%', backgroundColor: C.blue, borderRadius: 8,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
    shadowColor: C.blue, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  loginBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
