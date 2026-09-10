import { Stack } from "expo-router";

export default function TeamTrainingLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]/index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]/[moduleId]/index" options={{ headerShown: false }} />
      <Stack.Screen
        name="[id]/[moduleId]/[shiftId]/index"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="[id]/assign-module" options={{ headerShown: false, presentation: "modal" }} />
    </Stack>
  );
}
