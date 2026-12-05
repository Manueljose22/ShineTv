import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { AppScreen, ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { useChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";

const categories = ["Notícias", "Desporto", "Filmes", "Infantil", "Música", "Documentários"];

export default function HomeScreen() {
  const query = useChannels();
  const favoritesQuery = useFavoriteIds();
  const toggle = useToggleFavorite();
  const channels = query.data ?? [];
  const favoriteIds = useMemo(() => new Set(favoritesQuery.data ?? []), [favoritesQuery.data]);
  const first = channels[0];

  return (
    <AppScreen>
      <View className="mb-7 flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          {/* <View className="h-[34px] w-[34px] items-center justify-center rounded-[11px] bg-shinetv-primary">
            <Text className="text-xl font-black text-white">S</Text>
          </View> */}
          <Text className="text-xl font-extrabold tracking-tight text-shinetv-text">
            Shine<Text className="text-shinetv-accent">TV</Text>
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5 rounded-full bg-shinetv-elevated px-2.5 py-2">
          <View className="h-1.5 w-1.5 rounded-full bg-[#35C98A]" />
          <Text className="text-[9px] font-extrabold tracking-widest text-shinetv-text">LIVE TV</Text>
        </View>
      </View>

      <ScreenHeading eyebrow="Televisão sem fronteiras" title="O mundo na tua tela." subtitle="Descobre canais gratuitos de diferentes países e acompanha transmissões ao vivo." />

      <View className="mb-7 overflow-hidden rounded-[22px] border border-[#1D4D85] bg-[#112B52] p-[22px]">
        <Text className="text-[10px] font-extrabold tracking-[1.8px] text-[#79C9FF]">SHINETV • GLOBAL</Text>
        <Text className="mt-3.5 max-w-[260px] text-[25px] font-black leading-[31px] text-white">O que queres ver hoje?</Text>
        <Text className="mt-2 max-w-[280px] text-[13px] leading-5 text-[#C2D7F1]">Explora notícias, desporto, filmes, música e muito mais.</Text>
        <Pressable className="mt-5 self-start rounded-xl bg-shinetv-primary px-[17px] py-3" onPress={() => first && router.push({ pathname: "/player/[id]", params: { id: first.id } })}>
          <Text className="text-xs font-extrabold text-white">▶  Começar a assistir</Text>
        </Pressable>
        <Text className="mt-3.5 text-[10px] text-[#9DB9D9]">{channels.length ? `${channels.length.toLocaleString("pt-PT")} canais no catálogo` : "Catálogo global de canais"}</Text>
      </View>

      <View className="mb-[13px] mt-1 flex-row items-center justify-between">
        <Text className="text-base font-extrabold text-shinetv-text">Explorar por categoria</Text>
        <Text className="text-[10px] font-extrabold tracking-wider text-shinetv-muted">CATEGORIAS</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 pb-6">
        {categories.map(category => (
          <Pressable key={category} className="rounded-full border border-[#24324A] bg-shinetv-surface px-[15px] py-2.5" onPress={() => router.push({ pathname: "/(tabs)/explore", params: { category } })}>
            <Text className="text-xs font-bold text-shinetv-text">{category}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View className="mb-[13px] mt-1 flex-row items-center justify-between">
        <Text className="text-base font-extrabold text-shinetv-text">Canais em destaque</Text>
        <Text className="text-xs font-bold text-shinetv-accent" onPress={() => router.push("/(tabs)/explore")}>Ver todos</Text>
      </View>
      {query.isLoading ? <LoadingState /> : null}
      {query.isError && !channels.length ? <EmptyState title="Não foi possível carregar o catálogo" message="Verifica a tua ligação à internet e tenta novamente." /> : null}
      {channels.slice(0, 5).map(channel => <ChannelCard key={channel.id} channel={channel} isFavorite={favoriteIds.has(channel.id)} onToggleFavorite={id => toggle.mutate(id)} />)}
      <Text className="pt-5 text-center text-[10px] text-[#5F6D84]">ShineTv · Entretenimento global, gratuito.</Text>
    </AppScreen>
  );
}
