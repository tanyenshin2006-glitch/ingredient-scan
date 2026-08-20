import { Pressable, View } from 'react-native';

type CameraShutterButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

export function CameraShutterButton({ onPress, disabled }: CameraShutterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className="h-20 w-20 items-center justify-center rounded-full border-4 border-white/80 active:opacity-70">
      <View className="h-16 w-16 rounded-full bg-white" />
    </Pressable>
  );
}
