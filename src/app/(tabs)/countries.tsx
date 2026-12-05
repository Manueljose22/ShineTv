import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { AppScreen, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { useChannels } from "../../hooks";

export default function CountriesScreen() {
  const query = useChannels();
  const countries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const channel of query.data ?? []) for (const country of channel.countries) counts.set(country, (counts.get(country) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [query.data]);

  return (
    <AppScreen>
      <ScreenHeading eyebrow="Descobre o mundo" title="Por países" subtitle="Encontra canais organizados pelo país de origem, com base nos metadados do catálogo." />
      {query.isLoading ? <LoadingState label="A organizar os países..." /> : null}
      {!query.isLoading && !countries.length ? <EmptyState title="Informação de país indisponível" message="Não foi possível associar países aos canais carregados. Verifica a ligação e tenta novamente." /> : null}
      {countries.map(([country, count]) => (
        <Pressable key={country} onPress={() => router.push({ pathname: "/(tabs)/explore", params: { search: country } })} className="mb-2.5 flex-row items-center rounded-[15px] border border-[#24324A] bg-shinetv-surface p-3.5" style={({ pressed }) => pressed ? { opacity: 0.7 } : undefined}>
          <View className="h-[42px] w-[42px] items-center justify-center rounded-[13px] bg-shinetv-elevated">
            <Text className="text-[23px] text-shinetv-accent">◎</Text>
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-sm font-bold text-shinetv-text">{country}</Text>
            <Text className="mt-1 text-[11px] text-shinetv-muted">{count} {count === 1 ? "canal" : "canais"}</Text>
          </View>
          <Text className="text-2xl text-shinetv-muted">›</Text>
        </Pressable>
      ))}
    </AppScreen>
  );
}
