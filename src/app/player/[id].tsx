import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import { useVideoPlayer, VideoView } from "expo-video";
import { Text, View } from "react-native";
import { LoadingState } from "../../components";
import { getChannelById } from "../../features/channels";

function ChannelPlayer({ url, title }: { url: string; title: string }) {
  const player = useVideoPlayer(url, instance => { instance.play(); });

  const enterFullscreen = () => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
      .catch(error => console.warn("[ShineTv] Não foi possível mudar para horizontal.", error));
  };

  const exitFullscreen = () => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
      .catch(error => console.warn("[ShineTv] Não foi possível voltar para vertical.", error));
  };

  return (
    <View className="flex-1 bg-shinetv-background pt-4">
      <VideoView
        player={player}
        style={{ width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000" }}
        contentFit="contain"
        nativeControls
        onFullscreenEnter={enterFullscreen}
        onFullscreenExit={exitFullscreen}
      />
      <Text className="mx-5 mt-[22px] text-xl font-extrabold text-shinetv-text">{title}</Text>
      <Text className="mx-5 mt-2 text-xs leading-[18px] text-shinetv-muted">A transmissão depende da disponibilidade e das permissões do emissor.</Text>
    </View>
  );
}

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ["channel", id], queryFn: () => getChannelById(id), enabled: Boolean(id) });
  if (query.isLoading) return <LoadingState label="A abrir o canal..." />;
  if (!query.data) return (
    <View className="flex-1 items-center justify-center bg-shinetv-background p-6">
      <Text className="text-xl font-extrabold text-shinetv-text">Canal não encontrado</Text>
      <Text className="mt-2 text-xs leading-[18px] text-shinetv-muted">Volta ao catálogo e seleciona outro canal.</Text>
    </View>
  );
  return <ChannelPlayer url={query.data.streamUrl} title={query.data.name} />;
}
