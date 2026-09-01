import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useCallback, useRef, useState } from 'react';
import { Button, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import axios from 'axios';
import { recognizeText } from "@infinitered/react-native-mlkit-text-recognition";
import { toast } from 'sonner-native';
import { CameraShutterButton } from '@/components/camera-shutter-button';
import { FlipCameraButton } from '@/components/flip-camera-button';
import { ImportPhotoButton } from '@/components/import-photo-button';
import { ScanFrame } from '@/components/scanning-overlay';
import { useScanStore } from '@/lib/scan-store';
import { router, useFocusEffect } from 'expo-router';

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const setProduct = useScanStore((state) => state.setProduct);
  const [scanError, setScanError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      setCapturedUri(null);
      setScanError(null);
    }, [])
  );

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
    setScanError(null);
  }

  async function analyzeImage(uri: string) {
    setCapturedUri(uri);
    setScanError(null);
    setLoading(true);
    const toastId = toast.loading('Extracting text...');

    try {
      const { text } = await recognizeText(uri);
      console.log('OCR extracted text:', text);

      if (!text || text.trim().length < 20) {
        toast.error('Could not read the label clearly. Try again with better lighting and focus.', { id: toastId });
        setScanError('Could not read the label clearly.');
        return;
      }

      toast.loading('Analysing ingredients...', { id: toastId, duration: Infinity });
      const response = await axios.post(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/analyse-ingredients`, { text });
      console.log('API response:', JSON.stringify(response.data));

      toast.loading('Finalising...', { id: toastId });
      await new Promise(resolve => setTimeout(resolve, 700));

      setProduct(response.data);
      toast.success('Done!', { id: toastId });
      router.push('/results');
    } catch (error) {
      toast.error('Something went wrong. Please try again.', { id: toastId });
      setScanError('Something went wrong.');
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

      {scanError && (
        <View className="absolute bottom-40 w-full items-center">
          <TouchableOpacity onPress={scanAgain} className="rounded-full bg-white px-6 py-3">
            <Text className="font-semibold text-black">Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      <View className="absolute inset-0 items-center justify-center pb-32 ">
        <View className="w-80">
          <ScanFrame scanning={loading} />
          <Text className="absolute left-0 top-full mt-12 w-full text-center text-base font-medium text-white">
            Take a photo of the ingredients
          </Text>
        </View>
      </View>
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
});

