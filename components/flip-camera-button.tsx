import { RefreshCw } from 'lucide-react-native';
import { Pressable } from 'react-native';

type FlipCameraButtonProps = {
  onPress: () => void;
};

export function FlipCameraButton({ onPress }: FlipCameraButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full bg-black/40 active:opacity-70">
      <RefreshCw color="white" size={22} />
    </Pressable>
  );
}
