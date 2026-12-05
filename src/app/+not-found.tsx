import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../constants/theme";

export default function NotFoundScreen() {
  return <>
    <Stack.Screen options={{title:"Página não encontrada"}}/>
    <View style={styles.container}>
      <Text style={styles.title}>Esta página não existe.</Text>
      <Link href="/" style={styles.link}>Voltar ao início</Link>
    </View>
  </>;
}
const styles=StyleSheet.create({
  container:{flex:1,alignItems:"center",justifyContent:"center",padding:24,backgroundColor:theme.colors.background},
  title:{color:theme.colors.text,fontSize:18,fontWeight:"700"},link:{color:theme.colors.accent,marginTop:16,fontWeight:"700"}
});