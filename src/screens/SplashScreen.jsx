import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    setTimeout(() => {
      navigation.replace('authSelect')
    }, 1000)
  }, [navigation])

  return (
    <LinearGradient
      colors={['#350573', '#5F0480']}
      style={styles.container}
    >
      <Text style={styles.welcomeText}>Welcome to</Text>
      <Text style={styles.logo}>stizi</Text>
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          A <Text style={styles.brandName}>Marsh Tech</Text> Product
        </Text>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeText: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 8,
  },
  logo: {
    color: '#B4FFC0',
    fontSize: 48,
    fontWeight: 'bold',
    fontStyle: 'italic',
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    color: '#fff',
    fontSize: 14,
  },
  brandName: {
    fontWeight: 'bold',
  },
})