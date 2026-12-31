import { useEffect } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Slot } from "expo-router";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { TaskStoreProvider } from "@/features/tasks/store/TaskStoreProvider";
import { GoalStoreProvider } from "@/features/goals/store/GoalStoreProvider";
import { HabitStoreProvider } from "@/features/habits/store/HabitStoreProvider";
import { CalendarStoreProvider } from "@/features/calendar/store/CalendarStoreProvider";
import { SettingsStoreProvider } from "@/features/settings/store/SettingsStoreProvider";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <TaskStoreProvider>
      <GoalStoreProvider>
        <HabitStoreProvider>
          <CalendarStoreProvider>
            <SettingsStoreProvider>
              <Slot />
            </SettingsStoreProvider>
          </CalendarStoreProvider>
        </HabitStoreProvider>
      </GoalStoreProvider>
    </TaskStoreProvider>
  );
}
