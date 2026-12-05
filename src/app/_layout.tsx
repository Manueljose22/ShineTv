import { useState } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { theme } from "../constants/theme";
import "../../global.css";

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } }
  }));

  return <QueryClientProvider client={queryClient}>
    <StatusBar style="light" />
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: {
        backgroundColor: theme.colors.background
      },
      animation: "fade_from_bottom"
    }
    }>

      <Stack.Screen name="(tabs)" />
      
      <Stack.Screen name="player/[id]"
        options={{
          headerShown: true, title: "A reproduzir",
          headerTintColor: theme.colors.text,
          headerStyle: {
            backgroundColor: theme.colors.background
          }
        }
        } />
    </Stack>
  </QueryClientProvider>;
}