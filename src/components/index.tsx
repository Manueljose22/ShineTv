import type { PropsWithChildren } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { theme } from "../constants/theme";
import type { Channel } from "../features/channels";

export function AppScreen({ children, contentStyle }: PropsWithChildren<{ contentStyle?: object }>) {
  return (
    <SafeAreaView style={styles.safe} edges={["top","left","right"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content,contentStyle]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export function ScreenHeading({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return <View style={styles.heading}>
    {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
    <Text style={styles.headingTitle}>{title}</Text>
    {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
  </View>;
}
export function LoadingState({ label = "A preparar os canais..." }: { label?: string }) {
  return <View style={styles.loading}><ActivityIndicator size="large" color={theme.colors.accent}/><Text style={styles.subtitle}>{label}</Text></View>;
}
export function EmptyState({ title, message }: { title: string; message: string }) {
  return <View style={styles.empty}><Text style={styles.emptyIcon}>▣</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.subtitle}>{message}</Text></View>;
}
export function ChannelCard({ channel, isFavorite = false, onToggleFavorite }: { channel: Channel; isFavorite?: boolean; onToggleFavorite?: (id: string) => void }) {
  return <Pressable onPress={() => router.push({ pathname: "/player/[id]", params: { id: channel.id } })} style={({pressed}) => [styles.channel,pressed && {opacity:0.72}]}>
    <View style={styles.logoBox}>{channel.logo ? <Image source={{uri:channel.logo}} style={styles.logo} resizeMode="contain"/> : <Text style={styles.logoFallback}>TV</Text>}</View>
    <View style={styles.channelInfo}><Text numberOfLines={1} style={styles.channelName}>{channel.name}</Text><Text numberOfLines={1} style={styles.channelMeta}>{channel.categories[0] || channel.countries[0] || "Canal ao vivo"}</Text></View>
    {onToggleFavorite ? <Pressable hitSlop={10} onPress={(event) => { event.stopPropagation(); onToggleFavorite(channel.id); }} style={styles.heart}><Text style={[styles.heartText,isFavorite && styles.heartActive]}>{isFavorite ? "♥" : "♡"}</Text></Pressable> : <Text style={styles.play}>▶</Text>}
  </Pressable>;
}
const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:theme.colors.background},scroll:{flex:1,backgroundColor:theme.colors.background},content:{paddingHorizontal:20,paddingTop:14,paddingBottom:28},
  heading:{marginBottom:22},eyebrow:{color:theme.colors.accent,fontSize:10,fontWeight:"800",letterSpacing:2,marginBottom:8},
  headingTitle:{color:theme.colors.text,fontSize:27,fontWeight:"800",letterSpacing:-0.6},subtitle:{color:theme.colors.muted,fontSize:13,lineHeight:20,marginTop:7},
  loading:{minHeight:220,alignItems:"center",justifyContent:"center",gap:14},empty:{paddingHorizontal:22,paddingVertical:48,alignItems:"center"},
  emptyIcon:{color:theme.colors.accent,fontSize:34,marginBottom:14},emptyTitle:{color:theme.colors.text,fontSize:16,fontWeight:"700",textAlign:"center",marginBottom:4},
  channel:{minHeight:76,flexDirection:"row",alignItems:"center",padding:12,marginBottom:10,borderRadius:16,backgroundColor:theme.colors.surface,borderWidth:1,borderColor:theme.colors.border},
  logoBox:{width:50,height:50,borderRadius:12,alignItems:"center",justifyContent:"center",backgroundColor:theme.colors.surfaceElevated,overflow:"hidden"},
  logo:{width:42,height:42},logoFallback:{color:theme.colors.accent,fontWeight:"800",fontSize:14},channelInfo:{flex:1,marginLeft:13,marginRight:8},
  channelName:{color:theme.colors.text,fontSize:14,fontWeight:"700"},channelMeta:{color:theme.colors.muted,fontSize:12,marginTop:5},
  play:{color:theme.colors.accent,fontSize:14,paddingHorizontal:5},heart:{paddingHorizontal:5,paddingVertical:7},heartText:{color:theme.colors.muted,fontSize:23},heartActive:{color:theme.colors.danger}
});