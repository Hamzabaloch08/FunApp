import { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { launchCamera } from 'react-native-image-picker';

export default function MapScreen({ navigation, route }) {
  const webViewRef = useRef(null);

  const [pointA, setPointA] = useState({
    latitude: null,
    longitude: null,
    name: 'Tap map to set Point A',
    image: null,
  });

  const [pointB, setPointB] = useState({
    latitude: null,
    longitude: null,
    name: 'Tap map to set Point B',
    image: null,
  });

  const [selectingPoint, setSelectingPoint] = useState('A');
  const [previewImage, setPreviewImage] = useState(null);

  // Handle captured image from ARCameraScreen
  useEffect(() => {
    if (route.params?.capturedImage) {
      setPreviewImage(route.params.capturedImage);
    }
  }, [route.params?.capturedImage]);

  // Default center (Karachi)
  const defaultCenter = { lat: 24.8607, lon: 67.0011 };

  // Request camera permission
  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // Open camera to capture image for a point
  const handleCaptureImage = async (point) => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: false,
      },
      (response) => {
        if (response.didCancel || response.errorCode) return;

        const imageUri = response.assets?.[0]?.uri;
        if (imageUri) {
          const updatedPointA = point === 'A'
            ? { ...pointA, image: imageUri }
            : pointA;
          const updatedPointB = point === 'B'
            ? { ...pointB, image: imageUri }
            : pointB;

          if (point === 'A') {
            setPointA(updatedPointA);
          } else {
            setPointB(updatedPointB);
          }

          // Navigate to AR Camera with captured image
          navigation.navigate('arCamera', {
            pointA: updatedPointA,
            pointB: updatedPointB,
            capturedImage: imageUri,
            capturedPoint: point,
          });
        }
      },
    );
  };

  // Handle message from WebView when user taps on map
  const handleMapMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'mapClick') {
        const { lat, lng } = data;
        const locationName = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        if (selectingPoint === 'A') {
          setPointA((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            name: locationName,
          }));
          setSelectingPoint('B');
        } else {
          setPointB((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            name: locationName,
          }));
          setSelectingPoint('A');
        }
      }
    } catch (e) {
      console.warn('Error parsing map message:', e);
    }
  };

  // Check if both points are set
  const bothPointsSet = pointA.latitude !== null && pointB.latitude !== null;

  // Calculate center and path data
  const centerLat = bothPointsSet
    ? (pointA.latitude + pointB.latitude) / 2
    : defaultCenter.lat;
  const centerLon = bothPointsSet
    ? (pointA.longitude + pointB.longitude) / 2
    : defaultCenter.lon;

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { width: 100%; height: 100vh; }
        .point-marker {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
          color: white;
        }
        .point-a { background: #22c55e; }
        .point-b { background: #ef4444; }
        .tap-instruction {
          position: absolute;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0,0,0,0.8);
          color: white;
          padding: 10px 20px;
          border-radius: 20px;
          font-size: 14px;
          z-index: 1000;
          white-space: nowrap;
        }
      </style>
    </head>
    <body>
      <div id="instruction" class="tap-instruction">Tap to set Point ${selectingPoint}</div>
      <div id="map"></div>
      <script>
        var map = L.map('map', {
          zoomControl: false
        }).setView([${centerLat}, ${centerLon}], ${bothPointsSet ? 14 : 13});

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: ''
        }).addTo(map);

        // Map click handler
        map.on('click', function(e) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'mapClick',
            lat: e.latlng.lat,
            lng: e.latlng.lng
          }));
        });

        ${pointA.latitude !== null ? `
        var iconA = L.divIcon({
          className: 'custom-marker',
          html: '<div class="point-marker point-a">A</div>',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        L.marker([${pointA.latitude}, ${pointA.longitude}], {icon: iconA}).addTo(map);
        ` : ''}

        ${pointB.latitude !== null ? `
        var iconB = L.divIcon({
          className: 'custom-marker',
          html: '<div class="point-marker point-b">B</div>',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        L.marker([${pointB.latitude}, ${pointB.longitude}], {icon: iconB}).addTo(map);
        ` : ''}

        ${bothPointsSet ? `
        var midLat = (${pointA.latitude} + ${pointB.latitude}) / 2;
        var midLon = (${pointA.longitude} + ${pointB.longitude}) / 2;

        var path = L.polyline([
          [${pointA.latitude}, ${pointA.longitude}],
          [midLat + 0.002, midLon - 0.001],
          [${pointB.latitude}, ${pointB.longitude}]
        ], {
          color: '#7B61FF',
          weight: 4,
          dashArray: '10, 10'
        }).addTo(map);

        var bounds = L.latLngBounds([
          [${pointA.latitude}, ${pointA.longitude}],
          [${pointB.latitude}, ${pointB.longitude}]
        ]);
        map.fitBounds(bounds, { padding: [50, 50] });

        document.getElementById('instruction').style.display = 'none';
        ` : ''}
      </script>
    </body>
    </html>
  `;

  // Reset points
  const handleReset = () => {
    setPointA({ latitude: null, longitude: null, name: 'Tap map to set Point A', image: null });
    setPointB({ latitude: null, longitude: null, name: 'Tap map to set Point B', image: null });
    setSelectingPoint('A');
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <WebView
        ref={webViewRef}
        style={styles.map}
        source={{ html: mapHtml }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scrollEnabled={false}
        onMessage={handleMapMessage}
      />

      {/* Centered Preview Card - Shows captured image from AR Camera */}
      {previewImage && (
        <View style={styles.previewCardCenter}>
          <Image source={{ uri: previewImage }} style={styles.previewImageLarge} />
          <View style={styles.previewContent}>
            <Text style={styles.previewTitleLarge}>Brown Mountains</Text>
            <View style={styles.previewLocation}>
              <Text style={styles.locationIconGreen}>📍</Text>
              <Text style={styles.previewLocationTextLight}>10 Mtr Left</Text>
            </View>
          </View>
        </View>
      )}

      {/* Bottom Card */}
      <View style={styles.card}>
        {/* Selection Mode Indicator */}
        <View style={styles.selectionInfo}>
          <Text style={styles.selectionText}>
            {bothPointsSet ? 'Route ready!' : `Selecting: Point ${selectingPoint}`}
          </Text>
        </View>

        {/* Points Display */}
        <View style={styles.inputsContainer}>
          {/* Point A */}
          <TouchableOpacity
            style={[
              styles.inputRow,
              selectingPoint === 'A' && !bothPointsSet && styles.inputRowActive,
            ]}
            onPress={() => setSelectingPoint('A')}
          >
            {/* Show image if captured, else show dot */}
            {pointA.image ? (
              <Image source={{ uri: pointA.image }} style={styles.pointImage} />
            ) : (
              <View style={styles.dotGreen} />
            )}
            <View style={styles.locationInfo}>
              <Text style={styles.pointLabel}>Point A (Start)</Text>
              <Text style={styles.locationText}>{pointA.name}</Text>
            </View>
            {/* Clear button */}
            {pointA.latitude && (
              <TouchableOpacity
                onPress={() => {
                  setPointA({ latitude: null, longitude: null, name: 'Tap map to set Point A', image: null });
                  setSelectingPoint('A');
                }}
              >
                <Text style={styles.clearBtn}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Point B */}
          <TouchableOpacity
            style={[
              styles.inputRow,
              selectingPoint === 'B' && !bothPointsSet && styles.inputRowActive,
            ]}
            onPress={() => setSelectingPoint('B')}
          >
            {/* Show image if captured, else show dot */}
            {pointB.image ? (
              <Image source={{ uri: pointB.image }} style={styles.pointImage} />
            ) : (
              <View style={styles.dotRed} />
            )}
            <View style={styles.locationInfo}>
              <Text style={styles.pointLabel}>Point B (Destination)</Text>
              <Text style={styles.locationText}>{pointB.name}</Text>
            </View>
            {/* Clear button */}
            {pointB.latitude && (
              <TouchableOpacity
                onPress={() => {
                  setPointB({ latitude: null, longitude: null, name: 'Tap map to set Point B', image: null });
                  setSelectingPoint('B');
                }}
              >
                <Text style={styles.clearBtn}>✕</Text>
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.arButton, !bothPointsSet && styles.arButtonDisabled]}
            onPress={() => bothPointsSet && navigation.navigate('arCamera', { pointA, pointB })}
            disabled={!bothPointsSet}
          >
            <Text style={styles.arButtonText}>
              {bothPointsSet ? 'Open AR Camera' : 'Set both points first'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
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
    backgroundColor: '#f0f0f0',
  },
  map: {
    flex: 1,
  },
  resetButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 50,
    height: 50,
    backgroundColor: '#7B61FF',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  resetIcon: {
    color: '#fff',
    fontSize: 24,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },
  selectionInfo: {
    marginBottom: 12,
  },
  selectionText: {
    color: '#7B61FF',
    fontSize: 16,
    fontWeight: '600',
  },
  inputsContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  inputRowActive: {
    backgroundColor: 'rgba(123, 97, 255, 0.2)',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 8,
  },
  dotGreen: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
    marginRight: 12,
  },
  dotRed: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ef4444',
    marginRight: 12,
  },
  pointImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 12,
  },
  locationInfo: {
    flex: 1,
  },
  pointLabel: {
    color: '#999',
    fontSize: 12,
    marginBottom: 2,
  },
  locationText: {
    color: '#fff',
    fontSize: 14,
  },
  cameraBtn: {
    padding: 8,
    marginRight: 4,
  },
  cameraBtnText: {
    fontSize: 18,
  },
  clearBtn: {
    color: '#999',
    fontSize: 16,
    padding: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  arButton: {
    flex: 1,
    backgroundColor: '#7B61FF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  arButtonDisabled: {
    backgroundColor: '#4a4a5a',
  },
  arButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    width: 50,
    height: 50,
    backgroundColor: '#333',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    color: '#fff',
    fontSize: 18,
  },
  previewCard: {
    position: 'absolute',
    top: 60,
    flexDirection: 'row',
    backgroundColor: '#7B61FF',
    borderRadius: 16,
    padding: 10,
    alignItems: 'center',
    maxWidth: '45%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  previewCardLeft: {
    left: 16,
  },
  previewCardRight: {
    right: 16,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  previewContent: {
    flex: 1,
    marginLeft: 10,
  },
  previewTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  previewLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  previewLocationText: {
    color: '#fff',
    fontSize: 11,
    opacity: 0.9,
    flexShrink: 1,
  },
  previewClose: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewCloseIcon: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
  },
  previewCardCenter: {
    position: 'absolute',
    bottom: 310,
    left: 20,
    right: 20,
    flexDirection: 'row',
    backgroundColor: '#7B61FF',
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  previewImageLarge: {
    width: 80,
    height: 80,
    borderRadius: 14,
  },
  previewTitleLarge: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  locationIconGreen: {
    fontSize: 14,
    marginRight: 4,
  },
  previewLocationTextLight: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.9,
  },
});
