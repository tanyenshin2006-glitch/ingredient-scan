import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Text } from '@/components/ui/text';

const SEVERITY_COLORS ={
    safe: 'bg-green-500',
    note: 'bg-yellow-500',
    avoid: 'bg-red-500'
};

type IngredientCardProps = {
    ingredient: string;
    purpose: string;
    severity: 'safe' | 'note' | 'avoid';
    is_common_allergen: boolean;
    description: string;
    category: string | null;
    bioavailability: string | null;
    bioavailability_notes: string | null;
    safety_notes: string | null;
    matched_to: string | null;
    suggestion: string | null;
}

export function IngredientCard(props: IngredientCardProps) {
    return(
        <Pressable onPress={() => router.push({ pathname: '/ingredient-details', params: { ...props, is_common_allergen: String(props.is_common_allergen) } })}>

        <Card className="mb-3">
            <CardHeader className="flex-row items-center gap-2">
            <View className={`h-2.5 w-2.5 rounded-full ${SEVERITY_COLORS[props.severity]}`} />
            <CardTitle className="flex-1">{props.ingredient}</CardTitle>
            {props.is_common_allergen && (
                <Text className="text-xs font-medium text-red-600">Allergen</Text>
            )}
            </CardHeader>
            <CardContent>
            <Text className="text-sm text-gray-600">{props.purpose}</Text>
            </CardContent>
        </Card>
        </Pressable>
    )
}