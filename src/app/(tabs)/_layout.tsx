import { Tabs } from "expo-router";
import { GlobeIcon, HeartIcon, HouseSimpleIcon, MagnifyingGlassIcon } from "phosphor-react-native";
import { theme } from "../../constants/theme";



export default function TabLayout() {
  return <Tabs screenOptions={{
    headerShown:false,tabBarActiveTintColor:theme.colors.accent,tabBarInactiveTintColor:theme.colors.subtle,
    tabBarStyle:{backgroundColor:theme.colors.surface,borderTopColor:theme.colors.border,height:64,paddingTop:8,paddingBottom:8},
    tabBarLabelStyle:{fontSize:10,fontWeight:"700"}
  }}>
    <Tabs.Screen 
      name="index" 
      options={{title:"Início", tabBarIcon: ({ color, size }) => <HouseSimpleIcon color={"#FFF"} size={size}/>}}
    />

    <Tabs.Screen 
      name="explore" 
      options={{title:"Explorar",tabBarIcon: ({ color, size }) => <MagnifyingGlassIcon color={"#FFF"} size={size}/>}}
    />

    {/* <Tabs.Screen 
      name="countries" 
      options={{title:"Países",tabBarIcon: ({ color, size }) => <GlobeIcon color={"#FFF"} size={size}/>}}
    /> */}

    <Tabs.Screen 
      name="favorites" 
      options={{title:"Favoritos",tabBarIcon: ({ color, size }) => <HeartIcon color={"#FFF"} size={size}/>}}
    />
  </Tabs>;
}