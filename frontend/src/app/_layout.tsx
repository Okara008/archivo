import { useEffect, useState } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Slot } from "expo-router";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { queryClient, queryPersister } from "@/lib/data/queryClient";
import { database } from "@/lib/database/client";
import { ensureSingletonRows } from "@/lib/database/initialize";
import migrations from "../../drizzle/migrations";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { success: migrationsReady, error: migrationError } = useMigrations(database, migrations);
  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseInitializationError, setDatabaseInitializationError] = useState<unknown>(null);
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    if (!migrationsReady) return;
    let mounted = true;
    void ensureSingletonRows().then(() => {
      if (mounted) setDatabaseReady(true);
    }).catch((error: unknown) => {
      if (mounted) setDatabaseInitializationError(error);
    });
    return () => { mounted = false; };
  }, [migrationsReady]);

  if (migrationError) throw migrationError;
  if (databaseInitializationError) throw databaseInitializationError;

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if ((!fontsLoaded && !fontError) || !databaseReady) {
    return null;
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: queryPersister, buster: "archievo-local-db-v2", maxAge: 1000 * 60 * 60 * 24 * 30 }}
    >
      <Slot />
    </PersistQueryClientProvider>
  );
}
