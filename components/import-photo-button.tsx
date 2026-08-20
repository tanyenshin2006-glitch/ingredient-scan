import * as ImagePicker from 'expo-image-picker';
import { ImagePlus } from 'lucide-react-native';
import { Alert, Pressable } from 'react-native';

type ImportPhotoButtonProps = {
  onImagePicked: (uri: string) => void;
};

export function ImportPhotoButton({ onImagePicked }: ImportPhotoButtonProps) {
  async function pickImage() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Permission to access the media library is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });

    if (!result.canceled) {
      onImagePicked(result.assets[0].uri);
    }
  }

  return (
    <Pressable
      onPress={pickImage}
      className="h-12 w-12 items-center justify-center rounded-full bg-black/40 active:opacity-70">
      <ImagePlus color="white" size={22} />
    </Pressable>
  );
}
