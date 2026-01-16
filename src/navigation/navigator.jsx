import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import SplashScreen from '../screens/SplashScreen';
import AuthSelectScreen from '../screens/AuthSelectScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import OTPScreen from '../screens/OTPScreen';
import MapScreen from '../screens/Home/MapScreen';
import ARCameraScreen from '../screens/Home/ARCameraScreen';

const Stack = createNativeStackNavigator();

export default function Navigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="splashScreen">
          <Stack.Screen name="splashScreen" component={SplashScreen} options={{ headerShown: false }} />
          <Stack.Screen name="authSelect" component={AuthSelectScreen} options={{ headerShown: false }} />
          <Stack.Screen name="login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="signup" component={SignupScreen} options={{ headerShown: false }} />
          <Stack.Screen name="otp" component={OTPScreen} options={{ headerShown: false }} />
          <Stack.Screen name="mapScreen" component={MapScreen} options={{ headerShown: false }} />
          <Stack.Screen name="arCamera" component={ARCameraScreen} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
