import { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';

const cylinderImage = require('../../assets/images/Cylinder.png');
const markerIcon = require('../../assets/images/marker.png');
const cameraIcon = require('../../assets/images/camera.png');

export default function ARCameraScreen({ navigation, route }) {
  const { pointA, pointB, capturedImage: passedImage, capturedPoint } = route.params || {};

  const [cameraType, setCameraType] = useState(CameraType.Back);
  const [hasPermission, setHasPermission] = useState(null);
  const [capturedImage, setCapturedImage] = useState(passedImage || null);
  const [currentPoint, setCurrentPoint] = useState(capturedPoint || null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const cameraRef = useRef(null);

  const handleCapture = async () => {
    if (cameraRef.current) {
      try {
        const image = await cameraRef.current.capture();
        // Navigate back to MapScreen with captured image
        navigation.navigate('mapScreen', {
          capturedImage: image.uri,
          capturedPoint: 'capture',
        });
      } catch (error) {
        console.warn('Capture error:', error);
      }
    }
  };

  const handleClosePreview = () => {
    setCapturedImage(null);
    setCurrentPoint(null);
  };

  // Get point info for display
  const getPointInfo = () => {
    if (currentPoint === 'A' && pointA) {
      return { title: 'Point A', location: pointA.name || 'Start Location' };
    } else if (currentPoint === 'B' && pointB) {
      return { title: 'Point B', location: pointB.name || 'Destination' };
    }
    return { title: 'Captured', location: 'Photo' };
  };

  // Request camera permission on mount
  useEffect(() => {
    const requestPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: 'Camera Permission',
              message: 'This app needs camera access to show AR content',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            },
          );
          setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
        } catch (err) {
          console.warn(err);
          setHasPermission(false);
        }
      } else {
        setHasPermission(true);
      }
    };

    requestPermission();
  }, []);

  // Pulse animation for the stamp
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,

        }),
      ])
    ).start();
  }, [pulseAnim]);

  const handleClose = () => {
    navigation.goBack();
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#7B61FF" />
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Camera permission is required</Text>
        <TouchableOpacity style={styles.backButton} onPress={handleClose}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera View */}
      <Camera
        ref={cameraRef}
        style={styles.camera}
        cameraType={cameraType}
        flashMode="auto"
        onError={(event) => console.warn('Camera error:', event.nativeEvent.errorMessage)}
      />

      {/* AR Stamp Overlay - Purple Cylinder */}
      <View style={styles.stampContainer}>
        <Animated.View
          style={[
            styles.stampWrapper,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          <Image source={cylinderImage} style={styles.stamp} resizeMode="contain" />
        </Animated.View>
      </View>

      {/* Bottom UI Overlay */}
      <View style={styles.bottomOverlay}>
        {/* Captured Image Preview */}
        {capturedImage && (
          <View style={styles.previewCard}>
            <Image source={{ uri: capturedImage }} style={styles.previewImage} />
            <View style={styles.previewContent}>
              <Text style={styles.previewTitle}>{getPointInfo().title}</Text>
              <View style={styles.previewLocation}>
                <Text style={styles.locationIcon}>📍</Text>
                <Text style={styles.previewLocationText}>{getPointInfo().location}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.previewClose} onPress={handleClosePreview}>
              <Text style={styles.previewCloseIcon}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Instruction Card */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionText}>
            Walk into the{'\n'}stamp to collect it
          </Text>
        </View>

        {/* Bottom Action Bar */}
        <View style={styles.actionBar}>
          {/* Location Button */}
          <TouchableOpacity style={styles.actionButton}>
            <Image source={markerIcon} style={styles.buttonIcon} resizeMode="contain" />
          </TouchableOpacity>

          {/* AR View Button */}
          <TouchableOpacity style={styles.actionButton}>
            <Image source={cameraIcon} style={styles.buttonIcon} resizeMode="contain" />
          </TouchableOpacity>

          {/* Capture Button */}
          <TouchableOpacity style={styles.captureButton} onPress={handleCapture}>
            <View style={styles.captureInner} />
          </TouchableOpacity>

          {/* Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  permissionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#7B61FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pointAContainer: {
    position: 'absolute',
    top: 80,
    alignSelf: 'center',
    alignItems: 'center',
  },
  pointMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7B61FF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  pointText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  pointLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pointBMarker: {
    alignItems: 'center',
    marginBottom: 10,
  },
  stampContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 150,
  },
  stampWrapper: {
    alignItems: 'center',
  },
  stamp: {
    width: 120,
    height: 300,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  previewCard: {
    flexDirection: 'row',
    backgroundColor: '#7B61FF',
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  previewImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  previewContent: {
    flex: 1,
    marginLeft: 12,
  },
  previewTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  previewLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  previewLocationText: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.9,
  },
  previewClose: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseIcon: {
    color: '#fff',
    fontSize: 16,
    opacity: 0.8,
  },
  instructionCard: {
    backgroundColor: '#7B61FF',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  instructionText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionButton: {
    width: 48,
    height: 48,
    backgroundColor: '#FBFBFB',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIcon: {
    width: 24,
    height: 24,
  },
  captureButton: {
    width: 48,
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#7B61FF',
  },
  captureInner: {
    width: 36,
    height: 36,
    backgroundColor: '#7B61FF',
    borderRadius: 18,
  },
  closeButton: {
    width: 48,
    height: 48,
    backgroundColor: '#333333',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  closeIcon: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
