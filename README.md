# ShineTv - App Mobile

Aplicação Android gratuita para descobrir e reproduzir canais de televisão online de diferentes países.

## Stack

- React Native + Expo SDK 58
- Expo Router e TypeScript
- expo-video e expo-sqlite
- TanStack Query e Axios
- NativeWind (configuração preparada)

## Fonte inicial do catálogo

O catálogo é carregado a partir da playlist pública do projeto [iptv-org/iptv](https://github.com/iptv-org/iptv):

`https://iptv-org.github.io/iptv/index.m3u`

A aplicação interpreta metadados M3U, guarda o catálogo localmente em SQLite e permite consultar os canais quando a ligação está temporariamente indisponível. A disponibilidade do vídeo continua dependente do servidor de origem.

## MVP implementado

- Navegação por Início, Explorar, Países e Favoritos
- Leitura e normalização da playlist M3U
- Pesquisa por nome, país e categoria
- Filtro por categoria
- Cache local do catálogo com SQLite
- Favoritos persistentes
- Reprodução de streams com expo-video

## Executar

```bash
npm install
npx expo start
```

Verificações:

```bash
npx tsc --noEmit
npx expo-doctor
```

## Direitos de transmissão

A presença de um stream numa playlist pública não significa, por si só, que exista autorização para redistribuí-lo ou incluí-lo numa aplicação comercial. Antes de publicar o ShineTv, devem ser verificados os direitos e as condições de utilização de cada emissor. A aplicação não deve retransmitir nem fazer proxy dos streams.
