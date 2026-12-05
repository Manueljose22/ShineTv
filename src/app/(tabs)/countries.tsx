import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppScreen, EmptyState, LoadingState, ScreenHeading } from "../../components";
import { theme } from "../../constants/theme";
import { useChannels } from "../../hooks";

export default function CountriesScreen() {
  const query=useChannels();
  const countries=useMemo(()=>{
    const counts=new Map<string,number>();
    for(const channel of query.data??[]) for(const country of channel.countries) counts.set(country,(counts.get(country)??0)+1);
    return [...counts.entries()].sort((a,b)=>b[1]-a[1]);
  },[query.data]);
  return <AppScreen>
    <ScreenHeading eyebrow="Descobre o mundo" title="Por países" subtitle="Encontra transmissões organizadas pela área de emissão indicada na playlist."/>
    {query.isLoading?<LoadingState label="A organizar os países..."/>:null}
    {!query.isLoading&&!countries.length?<EmptyState title="Informação de país indisponível" message="A playlist atual não identificou países nos metadados. Continua a explorar o catálogo global."/>:null}
    {countries.map(([country,count])=><Pressable key={country} onPress={()=>router.push({pathname:"/(tabs)/explore",params:{search:country}})} style={({pressed})=>[styles.card,pressed&&{opacity:.7}]}>
      <View style={styles.globe}><Text style={styles.globeText}>◎</Text></View>
      <View style={styles.info}><Text style={styles.name}>{country}</Text><Text style={styles.count}>{count} {count===1?"canal":"canais"}</Text></View>
      <Text style={styles.arrow}>›</Text>
    </Pressable>)}
  </AppScreen>;
}
const styles=StyleSheet.create({
  card:{flexDirection:"row",alignItems:"center",padding:14,marginBottom:10,borderRadius:15,backgroundColor:theme.colors.surface,borderWidth:1,borderColor:theme.colors.border},
  globe:{width:42,height:42,borderRadius:13,backgroundColor:theme.colors.surfaceElevated,alignItems:"center",justifyContent:"center"},globeText:{color:theme.colors.accent,fontSize:23},
  info:{flex:1,marginLeft:12},name:{color:theme.colors.text,fontSize:14,fontWeight:"700"},count:{color:theme.colors.muted,fontSize:11,marginTop:4},arrow:{color:theme.colors.muted,fontSize:24}
});