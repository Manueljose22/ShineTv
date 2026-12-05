import { memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { FlatList, ListRenderItemInfo, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { theme } from "../../constants/theme";
import { useChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";
import { translateCategory, type Channel } from "../../features/channels";

const CategoryChip = memo(function CategoryChip({
  item,
  selected,
  onSelect,
}: {
  item: string;
  selected: boolean;
  onSelect: (value: string) => void;
}) {
  return (
    <Text
      onPress={() => onSelect(item)}
      className={`overflow-hidden rounded-full border px-[13px] py-2 text-[11px] font-bold ${selected ? "border-shinetv-primary bg-shinetv-primary text-white" : "border-[#24324A] bg-shinetv-surface text-shinetv-muted"}`}
    >
      {item}
    </Text>
  );
});

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ category?: string; search?: string }>();
  const [search, setSearch] = useState(params.search ?? "");
  const [selected, setSelected] = useState(params.category ?? "Todas");
  const deferredSearch = useDeferredValue(search.trim().toLocaleLowerCase());
  const deferredSelected = useDeferredValue(selected);

  useEffect(() => {
    setSearch(params.search ?? "");
    setSelected(params.category ?? "Todas");
  }, [params.search, params.category]);

  const query = useChannels();
  const favoritesQuery = useFavoriteIds();
  const toggle = useToggleFavorite();
  const channels = query.data ?? [];
  const favoriteIds = useMemo(() => new Set(favoritesQuery.data ?? []), [favoritesQuery.data]);

  const indexedChannels = useMemo(
    () => channels.map(channel => ({
      channel,
      normalizedName: channel.name.toLocaleLowerCase(),
      normalizedCountries: channel.countries.map(value => value.toLocaleLowerCase()),
      normalizedCategories: channel.categories.map(value => ({
        original: value.toLocaleLowerCase(),
        translated: translateCategory(value).toLocaleLowerCase(),
      })),
    })),
    [channels]
  );

  const categories = useMemo(
    () => ["Todas", ...new Set(channels.flatMap(channel => channel.categories.map(translateCategory)))].slice(0, 18),
    [channels]
  );

  const filtered = useMemo(() => indexedChannels
    .filter(({ normalizedName, normalizedCountries, normalizedCategories }) => {
      const matchesText = !deferredSearch
        || normalizedName.includes(deferredSearch)
        || normalizedCountries.some(value => value.includes(deferredSearch))
        || normalizedCategories.some(value => value.translated.includes(deferredSearch) || value.original.includes(deferredSearch));
      const matchesCategory = deferredSelected === "Todas"
        || normalizedCategories.some(value => value.translated === deferredSelected.toLocaleLowerCase());
      return matchesText && matchesCategory;
    })
    .map(item => item.channel),
    [indexedChannels, deferredSearch, deferredSelected]
  );

  const handleSelectCategory = useCallback((value: string) => {
    setSelected(value);
  }, []);

  const renderCategory = useCallback(({ item }: ListRenderItemInfo<string>) => (
    <CategoryChip item={item} selected={selected === item} onSelect={handleSelectCategory} />
  ), [selected, handleSelectCategory]);

  const renderChannel = useCallback(({ item }: ListRenderItemInfo<Channel>) => (
    <ChannelCard
      channel={item}
      isFavorite={favoriteIds.has(item.id)}
      onToggleFavorite={id => toggle.mutate(id)}
    />
  ), [favoriteIds, toggle]);

  const listHeader = (
    <View>
      <ScreenHeading eyebrow="Catálogo global" title="Explorar canais" subtitle="Pesquisa canais pelo nome ou filtra por categoria." />
      <View className="mb-4 min-h-[50px] flex-row items-center rounded-[14px] border border-[#24324A] bg-shinetv-surface px-3.5">
        <Text className="mr-2 text-[23px] text-shinetv-accent">⌕</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Pesquisar canal, país ou categoria"
          placeholderTextColor={theme.colors.subtle}
          className="flex-1 py-3 text-[13px] text-shinetv-text"
          returnKeyType="search"
          autoCapitalize="none"
        />
        {search.length > 0 ? <Text className="px-1 text-[23px] text-shinetv-muted" onPress={() => setSearch("")}>×</Text> : null}
      </View>
      <FlatList
        horizontal
        data={categories}
        keyExtractor={value => value}
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 pb-[18px]"
        renderItem={renderCategory}
        extraData={selected}
      />
      <View className="mb-[13px] flex-row items-center justify-between">
        <Text className="text-[13px] font-extrabold text-shinetv-text">{filtered.length.toLocaleString("pt-PT")} canais</Text>
        <Text className="text-[9px] font-extrabold tracking-widest text-[#5F6D84]">LISTA GLOBAL</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-shinetv-background" edges={["top", "left", "right"]}>
      {query.isLoading && !channels.length ? (
        <View className="flex-1 px-5 pt-3.5">
          {listHeader}
          <LoadingState />
        </View>
      ) : query.isError && !channels.length ? (
        <View className="flex-1 px-5 pt-3.5">
          {listHeader}
          <EmptyState title="Catálogo indisponível" message="Liga-te à internet e volta a tentar carregar os canais." />
        </View>
      ) : (
        <FlatList
          className="flex-1 bg-shinetv-background"
          contentContainerClassName="px-5 pb-7 pt-3.5"
          data={filtered.slice(0, 250)}
          keyExtractor={channel => channel.id}
          renderItem={renderChannel}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={<EmptyState title="Nenhum canal encontrado" message="Experimenta outra pesquisa ou remove o filtro selecionado." />}
          ListFooterComponent={filtered.length > 250 ? (
            <Text className="py-3.5 text-center text-[11px] text-shinetv-muted">A mostrar os primeiros 250 resultados. Refina a pesquisa para encontrar outros canais.</Text>
          ) : undefined}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={7}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
}
