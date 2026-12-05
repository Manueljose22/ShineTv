import { AppScreen, ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { useFavoriteChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";

export default function FavoritesScreen() {
  const query=useFavoriteChannels();
  const idsQuery=useFavoriteIds();
  const toggle=useToggleFavorite();
  const channels=query.data??[];
  const ids=new Set(idsQuery.data??[]);
  return <AppScreen>
    <ScreenHeading eyebrow="A tua coleção" title="Favoritos" subtitle="Os canais que guardaste para encontrares rapidamente."/>
    {query.isLoading?<LoadingState label="A carregar favoritos..."/>:null}
    {!query.isLoading&&!channels.length?<EmptyState title="Ainda não tens favoritos" message="Explora o catálogo e toca no coração de um canal para o guardar aqui."/>:null}
    {channels.map(channel=><ChannelCard key={channel.id} channel={channel} isFavorite={ids.has(channel.id)} onToggleFavorite={id=>toggle.mutate(id)}/>)}
  </AppScreen>;
}