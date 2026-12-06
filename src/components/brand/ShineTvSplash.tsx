
import { View } from "react-native";
import { ShineTvLogo } from "./ShineTvLogo";

export default function ShineTvSplash() {
  return (
    <View className="flex-1 items-center justify-center overflow-hidden bg-[#080D18]">

      {/* Iluminação superior */}
      <View className="absolute -left-36 -top-40 h-96 w-96 rounded-full border-[20px] border-blue-600/20" />

      {/* Iluminação inferior */}
      <View className="absolute -bottom-40 -right-36 h-96 w-96 rounded-full border-[20px] border-blue-600/20" />

      {/* Identidade ShineTv */}
      <ShineTvLogo size={124} />

    </View>
  );
}
