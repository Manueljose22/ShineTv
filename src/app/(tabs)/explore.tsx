import { useEffect, useMemo, useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppScreen, ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { theme } from "../../constants/theme";
import { useChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";
import { translateCategory } from "../../features/channels";

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ category?: string; search?: string }>();
  const [search, setSearch] = useState(params.search ?? "");
  const [selected, setSelected] = useState(params.category ?? "Todas");
  useEffect(() => {
    setSearch(params.search ?? "");
    setSelected(params.category ?? "Todas");
  }, [params.search, params.category]);

  const query = useChannels();
  const favoritesQuery = useFavoriteIds();
  const toggle = useToggleFavorite();
  const channels = query.data ?? [];
  const favoriteIds = useMemo(() => new Set(favoritesQuery.data ?? []), [favoritesQuery.data]);
  const categories = useMemo(() => ["Todas", ...new Set(channels.flatMap(c => c.categories.map(translateCategory)))].slice(0, 18), [channels]);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return channels.filter(channel => {
      const matchesText = !term || channel.name.toLocaleLowerCase().includes(term) || channel.countries.some(v => v.toLocaleLowerCase().includes(term)) || channel.categories.some(v => translateCategory(v).toLocaleLowerCase().includes(term));
      const matchesCategory = selected === "Todas" || channel.categories.some(v => translateCategory(v).toLowerCase() === selected.toLowerCase());
      return matchesText && matchesCategory;
    });
  }, [channels, search, selected]);

  return (
    <AppScreen>
      <ScreenHeading eyebrow="Catálogo global" title="Explorar canais" subtitle="Pesquisa canais pelo nome ou filtra por categoria." />
      <View className="mb-4 min-h-[50px] flex-row items-center rounded-[14px] border border-[#24324A] bg-shinetv-surface px-3.5">
        <Text className="mr-2 text-[23px] text-shinetv-accent">⌕</Text>
        <TextInput value={search} onChangeText={setSearch} placeholder="Pesquisar canal, país ou categoria" placeholderTextColor={theme.colors.subtle} className="flex-1 py-3 text-[13px] text-shinetv-text" returnKeyType="search" autoCapitalize="none" />
        {search.length > 0 ? <Text className="px-1 text-[23px] text-shinetv-muted" onPress={() => setSearch("")}>×</Text> : null}
      </View>
      <FlatList horizontal data={categories} keyExtractor={v => v} showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-[18px]" renderItem={({ item }) => (
        <Text onPress={() => setSelected(item)} className={`overflow-hidden rounded-full border px-[13px] py-2 text-[11px] font-bold ${selected === item ? "border-shinetv-primary bg-shinetv-primary text-white" : "border-[#24324A] bg-shinetv-surface text-shinetv-muted"}`}>{item}</Text>
      )} />
      <View className="mb-[13px] flex-row items-center justify-between">
        <Text className="text-[13px] font-extrabold text-shinetv-text">{filtered.length.toLocaleString("pt-PT")} canais</Text>
        <Text className="text-[9px] font-extrabold tracking-widest text-[#5F6D84]">LISTA GLOBAL</Text>
      </View>
      {query.isLoading ? <LoadingState /> : null}
      {query.isError && !channels.length ? <EmptyState title="Catálogo indisponível" message="Liga-te à internet e volta a tentar carregar os canais." /> : null}
      {!query.isLoading && !filtered.length ? <EmptyState title="Nenhum canal encontrado" message="Experimenta outra pesquisa ou remove o filtro selecionado." /> : null}
      {filtered.slice(0, 250).map(channel => <ChannelCard key={channel.id} channel={channel} isFavorite={favoriteIds.has(channel.id)} onToggleFavorite={id => toggle.mutate(id)} />)}
      {filtered.length > 250 ? <Text className="py-3.5 text-center text-[11px] text-shinetv-muted">A mostrar os primeiros 250 resultados. Refina a pesquisa para encontrar outros canais.</Text> : null}
    </AppScreen>
  );
}
