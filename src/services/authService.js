import axios from 'axios';

// Android Emulator ke liye 10.0.2.2 use karo
// Physical device ke liye apna computer ka IP address use karo (e.g., 192.168.x.x)
const BASE_URL = 'https://fun-app-backend.vercel.app/api/auth';

export const login = async (phone) => {
  try {
    console.log('Login API call:', `${BASE_URL}/login`, { phone });
    const response = await axios.post(`${BASE_URL}/login`, { phone });
    console.log('Login response:', response.data);
    return response.data;
  } catch (error) {
    console.log('Login error:', error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || error.message };
  }
};

export const signup = async (phone) => {
  try {
    console.log('Signup API call:', `${BASE_URL}/signup`, { phone });
    const response = await axios.post(`${BASE_URL}/signup`, { phone });
    console.log('Signup response:', response.data);
    return response.data;
  } catch (error) {
    console.log('Signup error:', error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || error.message };
  }
};

export const verifyOtp = async (phone, otp) => {
  try {
    console.log('VerifyOtp API call:', `${BASE_URL}/verify-otp`, { phone, otp });
    const response = await axios.post(`${BASE_URL}/verify-otp`, { phone, otp });
    console.log('VerifyOtp response:', response.data);
    return response.data;
  } catch (error) {
    console.log('VerifyOtp error:', error.response?.data || error.message);
    return { success: false, message: error.response?.data?.message || error.message };
  }
};
