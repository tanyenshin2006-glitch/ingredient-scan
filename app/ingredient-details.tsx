import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { X } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

export default function IngredientDetailsScreen() {
  const params = useLocalSearchParams<{
    ingredient: string;
    description: string;
    purpose: string;
    is_common_allergen: string;
    category: string;
    bioavailability: string;
    bioavailability_notes: string;
    safety_notes: string;
    matched_to: string;
    suggestion: string;
  }>();

  return (
    <View className="flex-1 bg-white pt-6 px-6">
      <Button
        onPress={() => router.back()}
        className="absolute right-4 top-4 z-10 h-10 w-10 items-center justify-center rounded-full bg-gray-100">
        <X size={16} />
      </Button>

      <ScrollView contentContainerClassName="pb-10 pt-12">
        <Text className="mb-2 text-2xl font-bold">{params.ingredient}</Text>

        {params.matched_to && params.matched_to !== 'null' && (
          <Text className="mb-4 text-xs text-green-600">✓ Verified in our database</Text>
        )}

        {params.purpose && (
          <View className="mb-3">
            <Text className="font-semibold">Purpose</Text>
            <Text className="text-gray-600">{params.purpose}</Text>
          </View>
        )}

        {params.safety_notes && params.safety_notes !== 'null' && (
          <View className="mb-3">
            <Text className="font-semibold">Safety Notes</Text>
            <Text className="text-gray-600">{params.safety_notes}</Text>
          </View>
        )}

        {params.description && (
          <View className="mb-4">
            <Text className="font-semibold">Description</Text>
            <Text className="text-base text-gray-700">{params.description}</Text>
          </View>
        )}

        {params.category && params.category !== 'null' && (
          <View className="mb-3">
            <Text className="font-semibold">Category</Text>
            <Text className="text-gray-600">{params.category}</Text>
          </View>
        )}

        {params.bioavailability && params.bioavailability !== 'null' && (
          <View className="mb-3">
            <Text className="font-semibold">Bioavailability: {params.bioavailability}</Text>
            {params.bioavailability_notes && (
              <Text className="text-gray-600">{params.bioavailability_notes}</Text>
            )}
          </View>
        )}

        {params.suggestion && params.suggestion !== 'null' && (
          <View className="mb-3">
            <Text className="font-semibold">Suggestion</Text>
            <Text className="text-gray-600">{params.suggestion}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
