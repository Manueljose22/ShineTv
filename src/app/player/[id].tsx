import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { StyleSheet, Text, View } from "react-native";
import { LoadingState } from "../../components";
import { getChannelById } from "../../features/channels";
import { theme } from "../../constants/theme";

function ChannelPlayer({url,title}:{url:string;title:string}) {
  const player=useVideoPlayer(url,instance=>{instance.play();});
  return <View style={styles.container}>
    <VideoView player={player} style={styles.video} contentFit="contain" nativeControls allowsPictureInPicture/>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.helper}>A transmissão depende da disponibilidade e das permissões do emissor.</Text>
  </View>;
}
export default function PlayerScreen() {
  const {id}=useLocalSearchParams<{id:string}>();
  const query=useQuery({queryKey:["channel",id],queryFn:()=>getChannelById(id),enabled:Boolean(id)});
  if(query.isLoading) return <LoadingState label="A abrir o canal..."/>;
  if(!query.data) return <View style={styles.center}><Text style={styles.title}>Canal não encontrado</Text><Text style={styles.helper}>Volta ao catálogo e seleciona outro canal.</Text></View>;
  return <ChannelPlayer url={query.data.streamUrl} title={query.data.name}/>;
}
const styles=StyleSheet.create({
  container:{flex:1,backgroundColor:theme.colors.background,paddingTop:16},video:{width:"100%",aspectRatio:16/9,backgroundColor:"#000"},
  title:{color:theme.colors.text,fontSize:20,fontWeight:"800",marginHorizontal:20,marginTop:22},
  helper:{color:theme.colors.muted,fontSize:12,lineHeight:18,marginHorizontal:20,marginTop:8},
  center:{flex:1,backgroundColor:theme.colors.background,alignItems:"center",justifyContent:"center",padding:24}
});