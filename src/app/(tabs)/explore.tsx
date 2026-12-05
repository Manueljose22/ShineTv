import { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppScreen, ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { theme } from "../../constants/theme";
import { useChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";

export default function ExploreScreen() {
  const params=useLocalSearchParams<{category?:string;search?:string}>();
  const [search,setSearch]=useState(params.search??"");
  const [selected,setSelected]=useState(params.category??"Todas");
  useEffect(()=>{setSearch(params.search??"");setSelected(params.category??"Todas");},[params.search,params.category]);
  const query=useChannels();
  const favoritesQuery=useFavoriteIds();
  const toggle=useToggleFavorite();
  const channels=query.data??[];
  const favoriteIds=useMemo(()=>new Set(favoritesQuery.data??[]),[favoritesQuery.data]);
  const categories=useMemo(()=>["Todas",...new Set(channels.flatMap(c=>c.categories))].slice(0,18),[channels]);
  const filtered=useMemo(()=>{
    const term=search.trim().toLocaleLowerCase();
    return channels.filter(channel=>{
      const matchesText=!term||channel.name.toLocaleLowerCase().includes(term)||channel.countries.some(v=>v.toLocaleLowerCase().includes(term))||channel.categories.some(v=>v.toLocaleLowerCase().includes(term));
      const matchesCategory=selected==="Todas"||channel.categories.some(v=>v.toLowerCase()===selected.toLowerCase());
      return matchesText&&matchesCategory;
    });
  },[channels,search,selected]);

  return <AppScreen>
    <ScreenHeading eyebrow="Catálogo global" title="Explorar canais" subtitle="Pesquisa canais pelo nome ou filtra por categoria."/>
    <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Pesquisar canal, país ou categoria" placeholderTextColor={theme.colors.subtle} style={styles.input} returnKeyType="search" autoCapitalize="none"/>{search.length>0?<Text onPress={()=>setSearch("")} style={styles.clear}>×</Text>:null}</View>
    <FlatList horizontal data={categories} keyExtractor={v=>v} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} renderItem={({item})=><Text onPress={()=>setSelected(item)} style={[styles.filter,selected===item&&styles.filterActive]}>{item}</Text>}/>
    <View style={styles.resultHeader}><Text style={styles.resultCount}>{filtered.length.toLocaleString("pt-PT")} canais</Text><Text style={styles.resultCaption}>LISTA GLOBAL</Text></View>
    {query.isLoading?<LoadingState/>:null}
    {query.isError&&!channels.length?<EmptyState title="Catálogo indisponível" message="Liga-te à internet e volta a tentar carregar os canais."/>:null}
    {!query.isLoading&&!filtered.length?<EmptyState title="Nenhum canal encontrado" message="Experimenta outra pesquisa ou remove o filtro selecionado."/>:null}
    {filtered.slice(0,250).map(channel=><ChannelCard key={channel.id} channel={channel} isFavorite={favoriteIds.has(channel.id)} onToggleFavorite={id=>toggle.mutate(id)}/>)}
    {filtered.length>250?<Text style={styles.limitNote}>A mostrar os primeiros 250 resultados. Refina a pesquisa para encontrar outros canais.</Text>:null}
  </AppScreen>;
}
const styles=StyleSheet.create({
  searchBox:{minHeight:50,flexDirection:"row",alignItems:"center",paddingHorizontal:14,borderRadius:14,backgroundColor:theme.colors.surface,borderWidth:1,borderColor:theme.colors.border,marginBottom:16},
  searchIcon:{color:theme.colors.accent,fontSize:23,marginRight:9},input:{flex:1,color:theme.colors.text,fontSize:13,paddingVertical:12},clear:{color:theme.colors.muted,fontSize:23,paddingHorizontal:4},
  filters:{gap:8,paddingBottom:18},filter:{overflow:"hidden",color:theme.colors.muted,backgroundColor:theme.colors.surface,borderRadius:99,borderWidth:1,borderColor:theme.colors.border,paddingHorizontal:13,paddingVertical:8,fontSize:11,fontWeight:"700"},
  filterActive:{color:"#fff",backgroundColor:theme.colors.primary,borderColor:theme.colors.primary},resultHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:13},
  resultCount:{color:theme.colors.text,fontSize:13,fontWeight:"800"},resultCaption:{color:theme.colors.subtle,fontSize:9,fontWeight:"800",letterSpacing:1},limitNote:{color:theme.colors.muted,fontSize:11,textAlign:"center",paddingVertical:14}
});