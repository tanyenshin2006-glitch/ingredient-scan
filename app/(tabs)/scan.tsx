import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Button, Image, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import axios from 'axios';
import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";
import { toast } from 'sonner-native';
import { CameraShutterButton } from '@/components/camera-shutter-button';
import { FlipCameraButton } from '@/components/flip-camera-button';
import { ImportPhotoButton } from '@/components/import-photo-button';
import { ScanFrame } from '@/components/scanning-overlay';

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const cameraRef = useRef<CameraView>(null);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);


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
    setCapturedUri(null);
  }

  async function analyzeImage(uri: string) {
    setCapturedUri(uri);
    setLoading(true);
    const toastId = toast.loading('Extracting text...');

    try {
      const { text } = await recognizeText(uri);
      console.log('OCR extracted text:', text);

      if (!text || text.trim().length < 20) {
        toast.error('Could not read the label clearly. Try again with better lighting and focus.', { id: toastId });
        setProduct({ error: 'Could not read the label clearly. Please try again with better lighting and focus.' });
        return;
      }

      toast.loading('Analysing ingredients...', { id: toastId, duration: Infinity });
      const response = await axios.post(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/analyse-ingredients`, { text });
      console.log('API response:', JSON.stringify(response.data));

      toast.loading('Finalising...', { id: toastId });
      await new Promise(resolve => setTimeout(resolve, 700));

      setProduct(response.data);
      toast.success('Done!', { id: toastId });
    } catch (error) {
      toast.error('Something went wrong. Please try again.', { id: toastId });
      setProduct({ error: String(error) });
    } finally {
      setLoading(false);
    }
  }

  async function takePicture() {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
    await analyzeImage(photo.uri);
  }

  return (
    <View style={styles.container}>
    {capturedUri ? (
      <Image source={{ uri: capturedUri }} style={styles.camera} resizeMode="cover" />
    ) : (
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
      />
    )}

      <View className="absolute bottom-16 w-full flex-row items-center justify-between px-10">
        <ImportPhotoButton onImagePicked={analyzeImage} />
        <CameraShutterButton onPress={takePicture} disabled={loading} />
        <FlipCameraButton onPress={toggleCameraFacing} />
      </View>

      <View className="absolute inset-0 items-center justify-center pb-32 ">
        <View className="w-80">
          <ScanFrame scanning={loading} />
          <Text className="absolute left-0 top-full mt-12 w-full text-center text-base font-medium text-white">
            Take a photo of the ingredients
          </Text>
        </View>
      </View>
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
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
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

