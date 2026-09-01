import { useScanStore } from "@/lib/scan-store";
import { router } from "expo-router";
import { View, ScrollView } from "react-native";
import { X } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { IngredientCard } from '@/components/ingredient-card';

const SEVERITY_LABELS = {
  safe: { label: 'Safe', color: 'bg-green-500' },
  note: { label: 'Caution', color: 'bg-yellow-500' },
  avoid: { label: 'Avoid', color: 'bg-red-500' },
};

export default function ResultsScreen() {
    const product = useScanStore((state) => state.product)

    function scanAgain(){
        router.back()
    }

    if (!product){
        return(
            <View className="flex-1 items-center justify-center bg-white">
                <Text>No result to show.</Text>
            </View>
        )
    }

    const verdict = SEVERITY_LABELS[product.overall_severity as keyof typeof SEVERITY_LABELS];

    return(
        <View className="flex-1 bg-white pt-6">
            <Button
                onPress={() => router.back()}
                className="absolute right-4 top-4 z-10 h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <X size={16}/>
            </Button>

            <ScrollView className="px-6" contentContainerClassName="pb-6">
                <Text className="mb-4 text-2xl font-bold">Scan Results</Text>

                {verdict && (
                    <View className={`mb-4 self-start rounded-full px-3 py-1 ${verdict.color}`}>
                        <Text className="text-sm font-semibold text-white">{verdict.label}</Text>
                    </View>
                )}

                {product.warnings?.length > 0 && (
                    <View className="mb-3 rounded-lg bg-red-50 p-3">
                        <Text className="font-semibold text-red-600">⚠️ Warnings</Text>
                        <Text className="text-red-600">{product.warnings.join(', ')}</Text>
                    </View>
                )}

                {product.analysis && (
                    <Text className="mb-4 text-base">{product.analysis}</Text>
                )}

                {product.ingredient_notes?.map((item: any) => (
                    <IngredientCard key={item.ingredient} {...item} />
                ))}
            </ScrollView>

            <Button onPress={scanAgain} className="mx-6 mb-6 items-center rounded-full bg-black py-4">
                <Text className="font-semibold text-white">Scan Again</Text>
            </Button>
        </View>
    )
}