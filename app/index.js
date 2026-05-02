import { View, ActivityIndicator } from 'react-native';

// This route is the default entry. The root _layout.js auth guard
// will immediately redirect to either /(auth)/login or /(dashboard)/home
// based on the user's auth state.
export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f0f1a' }}>
      <ActivityIndicator size="large" color="#7c3aed" />
    </View>
  );
}
