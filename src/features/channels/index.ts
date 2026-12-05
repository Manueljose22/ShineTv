import axios from "axios";
import * as SQLite from "expo-sqlite";

export interface Channel {
  id: string;
  name: string;
  logo: string | null;
  countries: string[];
  categories: string[];
  languages: string[];
  streamUrl: string;
  tvgId: string | null;
}

interface IptvOrgChannel {
  id: string;
  country: string | null;
}

interface IptvOrgCountry {
  code: string;
  name: string;
}

const PLAYLIST_URL = "https://iptv-org.github.io/iptv/index.m3u";
const CHANNELS_METADATA_URL = "https://iptv-org.github.io/api/channels.json";
const COUNTRIES_METADATA_URL = "https://iptv-org.github.io/api/countries.json";
const ATTRIBUTE_PATTERN = /([\w-]+)="([^"]*)"/g;
let databasePromise: ReturnType<typeof SQLite.openDatabaseAsync> | null = null;

function parseAttributes(line: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const match of line.matchAll(ATTRIBUTE_PATTERN)) attributes[match[1].toLowerCase()] = match[2].trim();
  return attributes;
}
function splitValues(value?: string): string[] {
  return value ? [...new Set(value.split(/[;,]/).map((v) => v.trim()).filter(Boolean))] : [];
}

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  news: "Notícias",
  sports: "Desporto",
  sport: "Desporto",
  movies: "Filmes",
  movie: "Filmes",
  kids: "Infantil",
  children: "Infantil",
  child: "Infantil",
  music: "Música",
  documentary: "Documentários",
  documentaries: "Documentários",
  entertainment: "Entretenimento",
  lifestyle: "Estilo de vida",
  religious: "Religião",
  religion: "Religião",
  business: "Negócios",
  education: "Educação",
  travel: "Viagens",
  tourism: "Turismo",
  weather: "Meteorologia",
  cooking: "Culinária",
  food: "Culinária",
  series: "Séries",
  general: "Geral",
  animation: "Animação",
  classic: "Clássicos",
  comedy: "Comédia",
  culture: "Cultura",
  family: "Família",
  gaming: "Jogos",
  health: "Saúde",
  history: "História",
  local: "Local",
  outdoor: "Ar livre",
  public: "Público",
  science: "Ciência",
  shop: "Compras",
  technology: "Tecnologia",
  xxx: "Adulto",
};

function translateCategory(value: string): string {
  const key = value.trim().toLowerCase();
  return CATEGORY_TRANSLATIONS[key] ?? value.trim();
}
function slug(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "channel";
}
function hash(value: string): string {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++) result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return (result >>> 0).toString(36);
}

/**
 * Resolves IPTV-org channel IDs (tvg-id) to readable country names.
 * The metadata lookup is optional: the M3U catalog remains usable if it fails.
 */
async function loadChannelCountryMap(): Promise<Map<string, string>> {
  try {
    const [channelsResponse, countriesResponse] = await Promise.all([
      axios.get<IptvOrgChannel[]>(CHANNELS_METADATA_URL, {
        timeout: 60000,
        headers: { Accept: "application/json" }
      }),
      axios.get<IptvOrgCountry[]>(COUNTRIES_METADATA_URL, {
        timeout: 60000,
        headers: { Accept: "application/json" }
      })
    ]);

    const countryNames = new Map<string, string>(
      countriesResponse.data.map((country) => [country.code.toUpperCase(), country.name] as const)
    );
    const channelCountries = new Map<string, string>();

    for (const channel of channelsResponse.data) {
      if (!channel.id || !channel.country) continue;
      const code = channel.country.toUpperCase();
      channelCountries.set(channel.id, countryNames.get(code) ?? code);
    }

    return channelCountries;
  } catch (error) {
    console.warn("[ShineTv] Não foi possível carregar os metadados de países.", error);
    return new Map();
  }
}

function addCountryMetadata(
  channels: Channel[],
  countryByChannelId: Map<string, string>
): Channel[] {
  return channels.map((channel) => {
    const country = channel.tvgId
      ? countryByChannelId.get(channel.tvgId)
      : undefined;

    return country ? { ...channel, countries: [country] } : channel;
  });
}

export function parseM3U(content: string): Channel[] {
  const channels: Channel[] = [];
  const seen = new Set<string>();
  let pending: { attributes: Record<string, string>; name: string } | null = null;

  for (const raw of content.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF:")) {
      const comma = line.indexOf(",");
      pending = {
        attributes: parseAttributes(comma < 0 ? line : line.slice(0, comma)),
        name: comma < 0 ? "" : line.slice(comma + 1).trim()
      };
      continue;
    }
    if (!pending || line.startsWith("#")) continue;
    const current = pending;
    pending = null;
    if (!/^https?:\/\//i.test(line) || !current.name) continue;

    const tvgId = current.attributes["tvg-id"] || null;
    const id = tvgId || `${slug(current.name)}-${hash(line)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    channels.push({
      id,
      name: current.name,
      logo: current.attributes["tvg-logo"] || null,
      countries: splitValues(current.attributes["tvg-country"] || current.attributes.country),
      categories: splitValues(current.attributes["group-title"] || current.attributes.category).map(translateCategory),
      languages: splitValues(current.attributes["tvg-language"] || current.attributes.language),
      streamUrl: line,
      tvgId
    });
  }
  return channels;
}

async function database() {
  if (!databasePromise) databasePromise = SQLite.openDatabaseAsync("nexatv.db");
  const db = await databasePromise;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS channels (
      id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, logo TEXT,
      countries TEXT NOT NULL DEFAULT '[]', categories TEXT NOT NULL DEFAULT '[]',
      languages TEXT NOT NULL DEFAULT '[]', stream_url TEXT NOT NULL,
      tvg_id TEXT, updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS favorites (
      channel_id TEXT PRIMARY KEY NOT NULL, created_at TEXT NOT NULL
    );
  `);
  return db;
}
function decodeArray(value: string): string[] {
  try { const result: unknown = JSON.parse(value); return Array.isArray(result) ? result.filter((v): v is string => typeof v === "string") : []; }
  catch { return []; }
}
function fromRow(row: any): Channel {
  return {
    id: row.id, name: row.name, logo: row.logo,
    countries: decodeArray(row.countries), categories: decodeArray(row.categories),
    languages: decodeArray(row.languages), streamUrl: row.stream_url, tvgId: row.tvg_id
  };
}
export async function saveChannels(channels: Channel[]) {
  const db = await database();
  const timestamp = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM channels");
    for (const channel of channels) {
      await db.runAsync(
        "INSERT OR REPLACE INTO channels (id,name,logo,countries,categories,languages,stream_url,tvg_id,updated_at) VALUES (?,?,?,?,?,?,?,?,?)",
        channel.id, channel.name, channel.logo, JSON.stringify(channel.countries),
        JSON.stringify(channel.categories), JSON.stringify(channel.languages),
        channel.streamUrl, channel.tvgId, timestamp
      );
    }
  });
}
export async function getCachedChannels(): Promise<Channel[]> {
  const db = await database();
  const rows = await db.getAllAsync<any>("SELECT * FROM channels ORDER BY name COLLATE NOCASE");
  return rows.map(fromRow);
}
export async function getChannelById(id: string): Promise<Channel | null> {
  const db = await database();
  const row = await db.getFirstAsync<any>("SELECT * FROM channels WHERE id = ? LIMIT 1", id);
  return row ? fromRow(row) : null;
}
export async function getFavoriteChannels(): Promise<Channel[]> {
  const db = await database();
  const rows = await db.getAllAsync<any>(
    "SELECT channels.* FROM channels INNER JOIN favorites ON favorites.channel_id = channels.id ORDER BY favorites.created_at DESC"
  );
  return rows.map(fromRow);
}
export async function getFavoriteIds(): Promise<string[]> {
  const db = await database();
  const rows = await db.getAllAsync<{ channel_id: string }>("SELECT channel_id FROM favorites");
  return rows.map((row) => row.channel_id);
}
export async function toggleFavorite(id: string): Promise<boolean> {
  const db = await database();
  const existing = await db.getFirstAsync<{ channel_id: string }>("SELECT channel_id FROM favorites WHERE channel_id = ?", id);
  if (existing) {
    await db.runAsync("DELETE FROM favorites WHERE channel_id = ?", id);
    return false;
  }
  await db.runAsync("INSERT OR IGNORE INTO favorites (channel_id,created_at) VALUES (?,?)", id, new Date().toISOString());
  return true;
}
export async function loadChannelCatalog(): Promise<Channel[]> {
  try {
    const [response, countryByChannelId] = await Promise.all([
      axios.get<string>(PLAYLIST_URL, {
        responseType: "text", timeout: 90000,
        headers: { Accept: "application/vnd.apple.mpegurl, text/plain, */*" }
      }),
      loadChannelCountryMap()
    ]);

    const parsedChannels = parseM3U(response.data);
    if (!parsedChannels.length) throw new Error("A playlist não contém canais válidos.");

    // Preserve previously resolved countries if the metadata API is temporarily unavailable.
    if (!countryByChannelId.size) {
      const cachedChannels = await getCachedChannels();
      for (const cachedChannel of cachedChannels) {
        const country = cachedChannel.countries[0];
        if (cachedChannel.tvgId && country) {
          countryByChannelId.set(cachedChannel.tvgId, country);
        }
      }
    }

    const channels = addCountryMetadata(parsedChannels, countryByChannelId);
    await saveChannels(channels);
    return channels;
  } catch (error) {
    const cached = await getCachedChannels();
    if (cached.length) return cached;
    throw error;
  }
}