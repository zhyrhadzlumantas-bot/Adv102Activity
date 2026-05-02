import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
} from 'firebase/auth';
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { auth } from './firebase';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const signup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setMessage('Account created!');
    } catch (e) { setMessage(e.message); }
  };

  const login = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setMessage('Logged in!');
    } catch (e) { setMessage(e.message); }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Auth</Text>
      <TextInput style={styles.input} placeholder="Email"
        value={email} onChangeText={setEmail} autoCapitalize="none"/>
      <TextInput style={styles.input} placeholder="Password"
        value={password} onChangeText={setPassword} secureTextEntry/>
      <Button title="Sign Up" onPress={signup}/>
      <View style={{height:8}}/>
      <Button title="Login" onPress={login}/>
      {message ? <Text style={styles.msg}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent:'center', padding:24 },
  title: { fontSize:22, fontWeight:'500', marginBottom:16 },
  input: { borderWidth:1, borderColor:'#ccc', borderRadius:8,
    padding:10, marginBottom:12, fontSize:14 },
  msg: { marginTop:12, textAlign:'center', color:'#555' }
});