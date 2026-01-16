import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { signup } from '../services/authService';

export default function SignupScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSignup = async () => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Please enter phone number');
      return;
    }

    const response = await signup(phoneNumber);
    if (response.success) {
      Alert.alert('OTP', `Your OTP is: ${response.data.otp}`);
      navigation.navigate('otp', { phoneNumber, type: 'signup' });
    } else {
      Alert.alert('Error', response.message);
    }
  };

  return (
    <LinearGradient colors={['#350573', '#5F0480']} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Welcome to</Text>
        <Image
          source={require('../assets/images/stizi-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.inputWrapper}>
          <Text style={styles.countryCode}>+92</Text>
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            keyboardType="phone-pad"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
          />
        </View>
      </View>

      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.button} onPress={handleSignup}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    alignItems: 'center',
  },
  welcomeText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 8,
  },
  logo: {
    width: 150,
    height: 60,
    marginBottom: 40,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 16,
    width: '100%',
    height: 50,
  },
  countryCode: {
    color: '#fff',
    fontSize: 16,
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  button: {
    backgroundColor: '#B4FFC0',
    paddingVertical: 16,
    borderRadius: 40,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#7B61FF',
    fontSize: 16,
    fontWeight: '600',
  },
});
