import { Tabs } from "expo-router";
import { Text } from "react-native";
import { theme } from "../../constants/theme";

const icon = (symbol: string) => ({color}: {color:string}) => <Text style={{color,fontSize:19,fontWeight:"700"}}>{symbol}</Text>;
export default function TabLayout() {
  return <Tabs screenOptions={{
    headerShown:false,tabBarActiveTintColor:theme.colors.accent,tabBarInactiveTintColor:theme.colors.subtle,
    tabBarStyle:{backgroundColor:theme.colors.surface,borderTopColor:theme.colors.border,height:64,paddingTop:8,paddingBottom:8},
    tabBarLabelStyle:{fontSize:10,fontWeight:"700"}
  }}>
    <Tabs.Screen name="index" options={{title:"Início",tabBarIcon:icon("⌂")}}/>
    <Tabs.Screen name="explore" options={{title:"Explorar",tabBarIcon:icon("⌕")}}/>
    <Tabs.Screen name="countries" options={{title:"Países",tabBarIcon:icon("◎")}}/>
    <Tabs.Screen name="favorites" options={{title:"Favoritos",tabBarIcon:icon("♡")}}/>
  </Tabs>;
}