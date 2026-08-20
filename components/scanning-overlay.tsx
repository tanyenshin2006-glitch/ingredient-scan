import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const OVERLAY_HEIGHT = 340;
const CORNER_SIZE = 80;
const SCAN_PADDING = 30;

type ScanFrameProps = {
  scanning?: boolean;
};

export function ScanFrame({ scanning = false }: ScanFrameProps) {
  const translateY = useSharedValue(SCAN_PADDING);

  useEffect(() => {
    if (scanning) {
      translateY.value = withRepeat(
        withTiming(OVERLAY_HEIGHT - SCAN_PADDING, { duration: 1400, easing: Easing.linear }),
        -1,
        true
      );
    } else {
      translateY.value = SCAN_PADDING;
    }
  }, [scanning, translateY]);

  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View pointerEvents="none" style={{ height: OVERLAY_HEIGHT }} className="w-80 overflow-hidden">
      {/* corner brackets */}
      <View
        style={{ width: CORNER_SIZE, height: CORNER_SIZE }}
        className="absolute left-0 top-0 rounded-tl-3xl border-l-8 border-t-8 border-white/90"
      />
      <View
        style={{ width: CORNER_SIZE, height: CORNER_SIZE }}
        className="absolute right-0 top-0 rounded-tr-3xl border-r-8 border-t-8 border-white/90"
      />
      <View
        style={{ width: CORNER_SIZE, height: CORNER_SIZE }}
        className="absolute bottom-0 left-0 rounded-bl-3xl border-b-8 border-l-8 border-white/90"
      />
      <View
        style={{ width: CORNER_SIZE, height: CORNER_SIZE }}
        className="absolute bottom-0 right-0 rounded-br-3xl border-b-8 border-r-8 border-white/90"
      />

      {scanning && (
        <Animated.View
          style={[lineStyle, { width: 300 }]}
          className="h-1 self-center bg-white shadow-lg shadow-white"
        />
      )}
    </View>
  );
}
