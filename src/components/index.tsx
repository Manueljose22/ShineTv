import type { PropsWithChildren } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { theme } from "../constants/theme";
import type { Channel } from "../features/channels";

export function AppScreen({ children, contentClassName }: PropsWithChildren<{ contentClassName?: string }>) {
  return (
    <SafeAreaView className="flex-1 bg-shinetv-background" edges={["top", "left", "right"]}>
      <ScrollView className="flex-1 bg-shinetv-background" contentContainerClassName={`px-5 pb-7 pt-3.5 ${contentClassName ?? ""}`} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ScreenHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <View className="mb-[22px]">
      {eyebrow ? <Text className="mb-2 text-[10px] font-extrabold tracking-[2px] text-shinetv-accent">{eyebrow.toUpperCase()}</Text> : null}
      <Text className="text-[27px] font-extrabold tracking-tight text-shinetv-text">{title}</Text>
      {subtitle ? <Text className="mt-2 text-[13px] leading-5 text-shinetv-muted">{subtitle}</Text> : null}
    </View>
  );
}

export function LoadingState({ label = "A preparar os canais..." }: { label?: string }) {
  return (
    <View className="min-h-[220px] items-center justify-center gap-3.5">
      <ActivityIndicator size="large" color={theme.colors.accent} />
      <Text className="mt-2 text-[13px] leading-5 text-shinetv-muted">{label}</Text>
    </View>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View className="items-center px-[22px] py-12">
      <Text className="mb-3.5 text-[34px] text-shinetv-accent">▣</Text>
      <Text className="mb-1 text-center text-base font-bold text-shinetv-text">{title}</Text>
      <Text className="mt-2 text-center text-[13px] leading-5 text-shinetv-muted">{message}</Text>
    </View>
  );
}

export function ChannelCard({ channel, isFavorite = false, onToggleFavorite }: { channel: Channel; isFavorite?: boolean; onToggleFavorite?: (id: string) => void }) {
  return (
    <Pressable onPress={() => router.push({ pathname: "/player/[id]", params: { id: channel.id } })} className="mb-2.5 min-h-[76px] flex-row items-center rounded-2xl border border-[#24324A] bg-shinetv-surface p-3" style={({ pressed }) => pressed ? { opacity: 0.72 } : undefined}>
      <View className="h-[50px] w-[50px] items-center justify-center overflow-hidden rounded-xl bg-shinetv-elevated">
        {channel.logo ? <Image source={{ uri: channel.logo }} className="h-[42px] w-[42px]" resizeMode="contain" /> : <Text className="text-sm font-extrabold text-shinetv-accent">TV</Text>}
      </View>
      <View className="ml-[13px] mr-2 flex-1">
        <Text numberOfLines={1} className="text-sm font-bold text-shinetv-text">{channel.name}</Text>
        <Text numberOfLines={1} className="mt-1 text-xs text-shinetv-muted">{channel.categories[0] || channel.countries[0] || "Canal ao vivo"}</Text>
      </View>
      {onToggleFavorite ? (
        <Pressable hitSlop={10} onPress={event => { event.stopPropagation(); onToggleFavorite(channel.id); }} className="px-1 py-2">
          <Text className={`text-[23px] ${isFavorite ? "text-[#FF647C]" : "text-shinetv-muted"}`}>{isFavorite ? "♥" : "♡"}</Text>
        </Pressable>
      ) : <Text className="px-1 text-sm text-shinetv-accent">▶</Text>}
    </Pressable>
  );
}
