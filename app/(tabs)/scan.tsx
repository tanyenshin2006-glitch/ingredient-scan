import { CameraView, CameraType, useCameraPermissions } from 'expo-camera'; 
import { useRef, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import axios from 'axios';
import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="grant permission" />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  function scanAgain() {
    setScanned(false);
    setProduct(null);
  }

    async function takePicture() {
    if (!cameraRef.current) return;
    setLoading(true);

    try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
        const { text } = await recognizeText(photo.uri);
        console.log('OCR extracted text:', text);

        if (!text || text.trim().length < 20) {
        setProduct({ error: 'Could not read the label clearly. Please try again with better lighting and focus.' });
        setLoading(false);
        return;
        }

        const response = await axios.post(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/analyse-ingredients`, { text });
        console.log('API response:', JSON.stringify(response.data));
        setProduct(response.data);
    } catch (error) {
        setProduct({ error: String(error) });
    } finally {
        setLoading(false);
    }
    }

  return (
    <View style={styles.container}>
    <CameraView
      ref={cameraRef}
      style={styles.camera}
      facing={facing}
    />

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
          <Text style={styles.text}>Flip Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={takePicture}>
          <Text style={styles.text}>Capture</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator style={styles.overlay} size="large" color="#fff" />}
      {product && (
        <View style={styles.resultBox}>
          <ScrollView style={{ maxHeight: 300 }}>
            {product.error ? (
              <Text style={styles.resultText}>Error: {product.error}</Text>
            ) : (
              <>
                <Text style={styles.resultText}>Ingredients: {product.ingredients}</Text>
                {product.warnings?.length > 0 && (
                  <Text style={styles.resultText}>⚠️ Warnings: {product.warnings.join(', ')}</Text>
                )}
                {product.analysis && (
                  <Text style={styles.resultText}>{product.analysis}</Text>
                )}
                {product.ingredient_notes?.map((item: { ingredient: string; note: string }) => (
                  <Text key={item.ingredient} style={styles.resultText}>
                    {item.ingredient}: {item.note}
                  </Text>
                ))}
              </>
            )}
            <TouchableOpacity onPress={scanAgain}>
              <Text style={[styles.text, { color: '#4af' }]}>Scan Again</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 64,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    width: '100%',
    paddingHorizontal: 64,
  },
  button: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  overlay: { 
    position: 'absolute', 
    top: '50%', 
    left: '50%', 
    marginLeft: -18, 
    marginTop: -18 
  },
  resultBox: { 
    position: 'absolute', 
    top: 40, 
    left: 16, 
    right: 16, 
    backgroundColor: 'rgba(0,0,0,0.8)', 
    padding: 16, 
    borderRadius: 8 
  },
  resultText: { 
    color: '#fff', 
    fontSize: 14, 
    marginBottom: 8 
  },
});

