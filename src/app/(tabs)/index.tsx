import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppScreen, ChannelCard, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { theme } from "../../constants/theme";
import { useChannels, useFavoriteIds, useToggleFavorite } from "../../hooks";

const categories=["News","Sports","Movies","Kids","Music","Documentary"];
export default function HomeScreen() {
  const query=useChannels();
  const favoritesQuery=useFavoriteIds();
  const toggle=useToggleFavorite();
  const channels=query.data??[];
  const favoriteIds=useMemo(()=>new Set(favoritesQuery.data??[]),[favoritesQuery.data]);
  const first=channels[0];

  return <AppScreen>
    <View style={styles.topBar}>
      <View style={styles.brandRow}><View style={styles.brandMark}><Text style={styles.brandMarkText}>N</Text></View><Text style={styles.brand}>Shine<Text style={styles.brandAccent}>TV</Text></Text></View>
      <View style={styles.livePill}><View style={styles.liveDot}/><Text style={styles.liveText}>LIVE TV</Text></View>
    </View>
    <ScreenHeading eyebrow="Televisão sem fronteiras" title="O mundo na tua tela." subtitle="Descobre canais gratuitos de diferentes países e acompanha transmissões ao vivo."/>
    <View style={styles.hero}>
      <Text style={styles.heroEyebrow}>NEXATV • GLOBAL</Text>
      <Text style={styles.heroTitle}>O que queres ver hoje?</Text>
      <Text style={styles.heroDescription}>Explora notícias, desporto, filmes, música e muito mais.</Text>
      <Pressable style={styles.heroButton} onPress={()=>first&&router.push({pathname:"/player/[id]",params:{id:first.id}})}><Text style={styles.heroButtonText}>▶  Começar a assistir</Text></Pressable>
      <Text style={styles.heroFootnote}>{channels.length? `${channels.length.toLocaleString("pt-PT")} canais no catálogo`:"Catálogo global de canais"}</Text>
    </View>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Explorar por categoria</Text><Text style={styles.sectionHint}>CATEGORIAS</Text></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
      {categories.map(category=><Pressable key={category} style={styles.categoryChip} onPress={()=>router.push({pathname:"/(tabs)/explore",params:{category}})}><Text style={styles.categoryText}>{category}</Text></Pressable>)}
    </ScrollView>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Canais em destaque</Text><Text onPress={()=>router.push("/(tabs)/explore")} style={styles.seeAll}>Ver todos</Text></View>
    {query.isLoading?<LoadingState/>:null}
    {query.isError&&!channels.length?<EmptyState title="Não foi possível carregar o catálogo" message="Verifica a tua ligação à internet e tenta novamente."/>:null}
    {channels.slice(0,5).map(channel=><ChannelCard key={channel.id} channel={channel} isFavorite={favoriteIds.has(channel.id)} onToggleFavorite={id=>toggle.mutate(id)}/>)}
    <Text style={styles.footer}>ShineTv · Entretenimento global, gratuito.</Text>
  </AppScreen>;
}
const styles=StyleSheet.create({
  topBar:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:28},
  brandRow:{flexDirection:"row",alignItems:"center",gap:9},brandMark:{width:34,height:34,borderRadius:11,backgroundColor:theme.colors.primary,alignItems:"center",justifyContent:"center"},
  brandMarkText:{color:"#fff",fontSize:20,fontWeight:"900"},brand:{color:theme.colors.text,fontSize:20,fontWeight:"800",letterSpacing:-.5},brandAccent:{color:theme.colors.accent},
  livePill:{flexDirection:"row",alignItems:"center",gap:6,paddingHorizontal:10,paddingVertical:7,borderRadius:99,backgroundColor:theme.colors.surfaceElevated},
  liveDot:{width:6,height:6,borderRadius:99,backgroundColor:theme.colors.success},liveText:{color:theme.colors.text,fontSize:9,fontWeight:"800",letterSpacing:1},
  hero:{overflow:"hidden",borderRadius:22,padding:22,marginBottom:28,backgroundColor:"#112B52",borderWidth:1,borderColor:"#1D4D85"},
  heroEyebrow:{color:"#79C9FF",fontSize:10,fontWeight:"800",letterSpacing:1.8},heroTitle:{color:"#fff",fontSize:25,fontWeight:"900",marginTop:14,maxWidth:260,lineHeight:31},
  heroDescription:{color:"#C2D7F1",fontSize:13,lineHeight:20,marginTop:8,maxWidth:280},heroButton:{alignSelf:"flex-start",backgroundColor:theme.colors.primary,paddingHorizontal:17,paddingVertical:12,borderRadius:12,marginTop:19},
  heroButtonText:{color:"#fff",fontSize:12,fontWeight:"800"},heroFootnote:{color:"#9DB9D9",fontSize:10,marginTop:14},
  sectionHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:13,marginTop:3},sectionTitle:{color:theme.colors.text,fontSize:16,fontWeight:"800"},
  sectionHint:{color:theme.colors.muted,fontSize:10,fontWeight:"800",letterSpacing:1},seeAll:{color:theme.colors.accent,fontSize:12,fontWeight:"700"},
  categoryList:{gap:9,paddingBottom:25},categoryChip:{paddingHorizontal:15,paddingVertical:10,borderRadius:99,backgroundColor:theme.colors.surface,borderWidth:1,borderColor:theme.colors.border},
  categoryText:{color:theme.colors.text,fontSize:12,fontWeight:"700"},footer:{color:theme.colors.subtle,fontSize:10,textAlign:"center",paddingTop:20}
});