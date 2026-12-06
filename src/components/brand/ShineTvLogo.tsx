
import { View, Text } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Path,
  Circle,
} from "react-native-svg";

type ShineTvIconProps = {
  size?: number;
};

type ShineTvLogoProps = {
  size?: number;
  showTagline?: boolean;
};

export function ShineTvIcon({ size = 112 }: ShineTvIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient
          id="shineTvGradient"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <Stop offset="0%" stopColor="#45C7FF" />
          <Stop offset="100%" stopColor="#1765FF" />
        </LinearGradient>
      </Defs>

      {/* Corpo da televisão */}
      <Rect
        x="12"
        y="25"
        width="96"
        height="69"
        rx="19"
        fill="#0B1730"
        stroke="url(#shineTvGradient)"
        strokeWidth="7"
      />

      {/* Ecrã interior */}
      <Rect
        x="20"
        y="33"
        width="80"
        height="53"
        rx="12"
        fill="#102544"
      />

      {/* Botão Play */}
      <Path
        d="M49 42 L49 77 L79 59.5 Z"
        fill="#45C7FF"
      />

      {/* Brilho */}
      <Path
        d="M91 9 L95 19 L105 23 L95 27 L91 37 L87 27 L77 23 L87 19 Z"
        fill="#FFFFFF"
      />

      {/* Base da televisão */}
      <Path
        d="M44 103 H76"
        stroke="url(#shineTvGradient)"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <Circle cx="91" cy="77" r="2" fill="#45C7FF" />
    </Svg>
  );
}

export function ShineTvLogo({
  size = 112,
  showTagline = true,
}: ShineTvLogoProps) {
  return (
    <View className="items-center">
      <ShineTvIcon size={size} />

      <Text className="mt-3 text-4xl font-extrabold tracking-tight text-white">
        Shine<Text className="text-[#258BFF]">Tv</Text>
      </Text>

      {showTagline && (
        <Text className="mt-2 text-xs font-semibold tracking-[3px] text-[#8DBBFF]">
          SUA TV NO BOLSO
        </Text>
      )}
    </View>
  );
}
