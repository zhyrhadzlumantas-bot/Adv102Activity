import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView, Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { auth } from '../../firebase';

const { width, height } = Dimensions.get('window');

// ── Field must be defined OUTSIDE the screen component ─────────────────
// If defined inside, React treats it as a new type on every render and
// unmounts/remounts the TextInput, causing it to lose focus after each keystroke.
function Field({ id, placeholder, value, onChangeText, secure, keyboard, focused, setFocused }) {
  return (
    <View style={[styles.inputRow, focused === id && styles.inputRowFocused]}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#a89f96"
        value={value}
        onChangeText={onChangeText}
        autoCapitalize={secure ? 'none' : keyboard === 'email-address' ? 'none' : 'words'}
        keyboardType={keyboard || 'default'}
        secureTextEntry={!!secure}
        onFocus={() => setFocused(id)}
        onBlur={() => setFocused(null)}
      />
    </View>
  );
}

// ── Corner decoration (reused from login) ────────────────────────────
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

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(null);
  const router = useRouter();

  const register = async () => {
    if (!name || !email || !password || !confirm) {
      setError('Please fill in all fields.'); return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.'); return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }
    setLoading(true); setError('');
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
    } catch (e) {
      setError(friendlyError(e.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code) => {
    switch (code) {
      case 'auth/email-already-in-use': return 'An account with this email already exists.';
      case 'auth/invalid-email': return 'Please enter a valid email.';
      case 'auth/weak-password': return 'Password should be at least 6 characters.';
      default: return 'Something went wrong. Please try again.';
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#ede8e0" />

      {/* Circuit lines */}
      <View style={styles.lineTop} />
      <View style={styles.lineBottom} />
      <View style={styles.lineLeft} />
      <View style={styles.lineRight} />

      {/* Corner decorations */}
      <CornerDecor style={styles.cornerTL} />
      <CornerDecor style={styles.cornerTR} />
      <CornerDecor style={styles.cornerBL} />
      <CornerDecor style={styles.cornerBR} />

      <KeyboardAvoidingView
        style={styles.center}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            {/* Logo */}
            <View style={styles.logoWrap}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>◎</Text>
              </View>
              <View style={[styles.sideDots, { left: -28 }]}>
                {[...Array(5)].map((_, i) => <View key={i} style={styles.sideDot} />)}
              </View>
              <View style={[styles.sideDots, { right: -28 }]}>
                {[...Array(5)].map((_, i) => <View key={i} style={styles.sideDot} />)}
              </View>
            </View>

            <Text style={styles.headline}>Create Account</Text>
            <View style={styles.subRow}>
              <Text style={styles.subText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.subLink}>Sign in</Text>
              </TouchableOpacity>
            </View>

            <Field
              id="name" placeholder="Full name"
              value={name} onChangeText={setName}
              focused={focused} setFocused={setFocused}
            />
            <Field
              id="email" placeholder="Email address"
              value={email} onChangeText={setEmail} keyboard="email-address"
              focused={focused} setFocused={setFocused}
            />
            <Field
              id="password" placeholder="Password (min. 6 chars)"
              value={password} onChangeText={setPassword} secure
              focused={focused} setFocused={setFocused}
            />
            <Field
              id="confirm" placeholder="Confirm password"
              value={confirm} onChangeText={setConfirm} secure
              focused={focused} setFocused={setFocused}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={[styles.registerBtn, loading && { opacity: 0.7 }]}
              onPress={register}
              disabled={loading}
              activeOpacity={0.88}
            >
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.registerBtnText}>Create Account</Text>
              }
            </TouchableOpacity>

          </View>
        </ScrollView>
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

const CARD_W = Math.min(width * 0.88, 380);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1 },
  scrollContent: {
    flexGrow: 1, justifyContent: 'center', alignItems: 'center',
    paddingVertical: 40,
  },

  // Circuit lines
  lineTop: {
    position: 'absolute', top: height * 0.12, left: 0, right: 0,
    height: 1, backgroundColor: C.line,
  },
  lineBottom: {
    position: 'absolute', bottom: height * 0.12, left: 0, right: 0,
    height: 1, backgroundColor: C.line,
  },
  lineLeft: {
    position: 'absolute', top: 0, bottom: 0, left: width * 0.12,
    width: 1, backgroundColor: C.line,
  },
  lineRight: {
    position: 'absolute', top: 0, bottom: 0, right: width * 0.12,
    width: 1, backgroundColor: C.line,
  },

  // Corners
  cornerWrap: { position: 'absolute', alignItems: 'center' },
  cornerTL: { top: height * 0.04, left: width * 0.05 },
  cornerTR: { top: height * 0.04, right: width * 0.05 },
  cornerBL: { bottom: height * 0.04, left: width * 0.05 },
  cornerBR: { bottom: height * 0.04, right: width * 0.05 },
  cornerBlock: {
    backgroundColor: '#2a2218', borderRadius: 6, padding: 8, gap: 4,
  },
  cornerDotRow: { flexDirection: 'row', gap: 4 },
  cornerDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#4a4035' },
  cornerDotLit: { backgroundColor: C.dotLit },
  cornerGlow: {
    marginTop: 6, width: 8, height: 8, borderRadius: 4,
    backgroundColor: C.dotLit, opacity: 0.9,
  },

  // Card
  card: {
    width: CARD_W, backgroundColor: C.card,
    borderRadius: 16, padding: 28,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#8b7355', shadowOpacity: 0.12, shadowRadius: 20,
    elevation: 8, alignItems: 'center',
  },

  // Logo
  logoWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 20, position: 'relative',
  },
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
  input: { flex: 1, paddingVertical: 13, fontSize: 14, color: C.text },

  error: { color: '#c0392b', fontSize: 12, marginBottom: 10, textAlign: 'center' },

  // Register button
  registerBtn: {
    width: '100%', backgroundColor: C.blue, borderRadius: 8,
    paddingVertical: 14, alignItems: 'center', marginTop: 4,
    shadowColor: C.blue, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  registerBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
