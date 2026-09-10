import { Stack } from "expo-router";

export default function TrainingLogLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[moduleId]/index" options={{ headerShown: false }} />
      <Stack.Screen
        name="[moduleId]/[shiftId]/index"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
