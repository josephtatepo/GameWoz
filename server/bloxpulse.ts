import { db } from "./db";
import { robloxGames, robloxCcuHistory } from "@shared/schema";
import { eq, desc, sql, gte, and } from "drizzle-orm";
import { log } from "./index";

const ROBLOX_GAMES_API = "https://games.roblox.com/v1/games";
const ROBLOX_THUMBNAILS_API = "https://thumbnails.roblox.com/v1/games/icons";
const ROBLOX_SORTS_API = "https://games.roblox.com/v1/games/sorts";
const ROBLOX_LIST_API = "https://games.roblox.com/v1/games/list";
const BATCH_SIZE = 100;

async function fetchJson(url: string): Promise<any> {
  const res = await fetch(url, {
    headers: {
      "Accept": "application/json",
      "User-Agent": "BloxPulse/1.0",
    },
  });
  if (!res.ok) {
    throw new Error(`Roblox API ${res.status}: ${url}`);
  }
  return res.json();
}

export async function fetchGamesBatch(universeIds: string[]): Promise<any[]> {
  const results: any[] = [];
  for (let i = 0; i < universeIds.length; i += BATCH_SIZE) {
    const batch = universeIds.slice(i, i + BATCH_SIZE);
    try {
      const data = await fetchJson(`${ROBLOX_GAMES_API}?universeIds=${batch.join(",")}`);
      if (data?.data) results.push(...data.data);
    } catch (err: any) {
      log(`fetchGamesBatch error: ${err.message}`, "bloxpulse");
    }
  }
  return results;
}

export async function fetchGameIcons(universeIds: string[]): Promise<Map<string, string>> {
  const iconMap = new Map<string, string>();
  for (let i = 0; i < universeIds.length; i += BATCH_SIZE) {
    const batch = universeIds.slice(i, i + BATCH_SIZE);
    try {
      const data = await fetchJson(
        `${ROBLOX_THUMBNAILS_API}?universeIds=${batch.join(",")}&size=512x512&format=Png&isCircular=false`
      );
      if (data?.data) {
        for (const item of data.data) {
          if (item.imageUrl) {
            iconMap.set(String(item.targetId), item.imageUrl);
          }
        }
      }
    } catch (err: any) {
      log(`fetchGameIcons error: ${err.message}`, "bloxpulse");
    }
  }
  return iconMap;
}

export async function fetchGameServers(placeId: string): Promise<any[]> {
  try {
    const data = await fetchJson(
      `${ROBLOX_GAMES_API}/${placeId}/servers/Public?limit=25&sortOrder=Desc`
    );
    return data?.data || [];
  } catch (err: any) {
    log(`fetchGameServers error: ${err.message}`, "bloxpulse");
    return [];
  }
}

export async function searchGames(keyword: string): Promise<any[]> {
  try {
    const autocompleteUrl = `https://apis.roblox.com/games-autocomplete/v1/get-suggestion/${encodeURIComponent(keyword)}`;
    const autoData = await fetchJson(autocompleteUrl);
    const entries = autoData?.entries || [];

    const universeIds: string[] = entries
      .filter((e: any) => e.universeId && e.universeId > 0)
      .map((e: any) => String(e.universeId));

    if (universeIds.length > 0) {
      return await fetchGamesBatch(universeIds);
    }

    const allGames = await db.select().from(robloxGames)
      .where(sql`LOWER(${robloxGames.name}) LIKE ${'%' + keyword.toLowerCase() + '%'}`)
      .orderBy(desc(robloxGames.currentPlaying))
      .limit(20);

    return allGames;
  } catch (err: any) {
    log(`searchGames error: ${err.message}`, "bloxpulse");
    try {
      const allGames = await db.select().from(robloxGames)
        .where(sql`LOWER(${robloxGames.name}) LIKE ${'%' + keyword.toLowerCase() + '%'}`)
        .orderBy(desc(robloxGames.currentPlaying))
        .limit(20);
      return allGames;
    } catch {
      return [];
    }
  }
}

const SEED_UNIVERSE_IDS = [
  "383310974",  // Adopt Me!
  "1686885941", // Brookhaven RP
  "994732206",  // Blox Fruits
  "66654135",   // Murder Mystery 2
  "245662005",  // Jailbreak
  "703124385",  // Tower of Hell
  "321778215",  // Royale High
  "65241",      // Natural Disaster Survival
  "111958650",  // Arsenal
  "210851291",  // Build A Boat For Treasure
  "88070565",   // Welcome to Bloxburg
  "5750914919", // Fisch
  "2316994223", // Pet Simulator X
  "1335695570", // Ninja Legends
  "115797356",  // Counter Blox
  "1659645941", // Islands
  "3721175516", // Doors
  "6069100074", // Toilet Tower Defense
  "3376641498", // BedWars (duplicate check)
  "4817735500", // Murder Party
  "2549984708", // Anime Fighters Simulator
  "3282915569", // Sonic Speed Simulator
  "2407852034", // Shindo Life
  "2964556499", // Da Hood
  "2184151436", // Creatures of Sonaria
  "3219012620", // Bee Swarm Simulator
  "2985271956", // King Legacy
  "4801608809", // Blade Ball
  "6461027181", // The Strongest Battlegrounds
  "3376641498", // BedWars
  "114541078",  // Vehicle Simulator
  "1600503",    // MeepCity
  "3003754248", // Kaiju Paradise
  "4407619860", // Anime Adventures
  "2539365718", // Piggy
  "2251397923", // Loomian Legacy
  "3403816116", // Ability Wars
  "189965217",  // Phantom Forces
  "379862590",  // Work at a Pizza Place
  "3540023402", // Five Nights TD
  "2950983967", // Military Tycoon
  "2124581803", // All Star Tower Defense
  "3110510083", // Evade
  "3204745389", // Clover Retribution
  "5285549880", // Type Soul
  "3378462966", // Slap Battles
  "4805381657", // Combat Warriors
  "5595920836", // Sakura Stand
  "3389781226", // Deepwoken
  "3410818622", // A One Piece Game
];

export async function discoverTopGames(): Promise<string[]> {
  const universeIds = new Set<string>(SEED_UNIVERSE_IDS);

  const searchTerms = ["simulator", "tycoon", "obby", "roleplay", "fighting", "anime"];
  for (const term of searchTerms) {
    try {
      const results = await searchGames(term);
      for (const g of results) {
        universeIds.add(String(g.id));
      }
    } catch (err: any) {
      log(`discoverTopGames search error for "${term}": ${err.message}`, "bloxpulse");
    }
  }

  return Array.from(universeIds);
}

export async function upsertGames(games: any[], iconMap?: Map<string, string>) {
  for (const g of games) {
    const uid = String(g.id);
    const iconUrl = iconMap?.get(uid) || "";
    try {
      await db.insert(robloxGames).values({
        universeId: uid,
        placeId: g.rootPlaceId ? String(g.rootPlaceId) : null,
        name: g.name || "Unknown",
        creatorName: g.creator?.name || "",
        creatorType: g.creator?.type || "User",
        genre: g.genre || "",
        description: (g.description || "").substring(0, 500),
        iconUrl,
        currentPlaying: g.playing || 0,
        visits: g.visits || 0,
        favorites: g.favoritedCount || 0,
        upVotes: g.upVotes || 0,
        downVotes: g.downVotes || 0,
        lastUpdated: new Date(),
      }).onConflictDoUpdate({
        target: robloxGames.universeId,
        set: {
          name: sql`EXCLUDED.name`,
          placeId: sql`EXCLUDED.place_id`,
          creatorName: sql`EXCLUDED.creator_name`,
          creatorType: sql`EXCLUDED.creator_type`,
          genre: sql`EXCLUDED.genre`,
          description: sql`EXCLUDED.description`,
          iconUrl: iconUrl ? sql`EXCLUDED.icon_url` : robloxGames.iconUrl,
          currentPlaying: sql`EXCLUDED.current_playing`,
          visits: sql`EXCLUDED.visits`,
          favorites: sql`EXCLUDED.favorites`,
          upVotes: sql`EXCLUDED.up_votes`,
          downVotes: sql`EXCLUDED.down_votes`,
          lastUpdated: sql`EXCLUDED.last_updated`,
        },
      });
    } catch (err: any) {
      log(`upsertGame error for ${uid}: ${err.message}`, "bloxpulse");
    }
  }
}

export async function insertCcuSnapshots(games: any[]) {
  const values = games.map((g) => ({
    universeId: String(g.id),
    playing: g.playing || 0,
  }));

  if (values.length === 0) return;

  try {
    await db.insert(robloxCcuHistory).values(values);
  } catch (err: any) {
    log(`insertCcuSnapshots error: ${err.message}`, "bloxpulse");
  }
}

export async function getOverview() {
  const games = await db.select().from(robloxGames)
    .orderBy(desc(robloxGames.currentPlaying))
    .limit(20);

  const statsResult = await db.select({
    totalGames: sql<number>`count(*)`,
    totalPlayers: sql<number>`sum(${robloxGames.currentPlaying})`,
  }).from(robloxGames);

  const stats = statsResult[0] || { totalGames: 0, totalPlayers: 0 };
  const mostPopular = games[0] || null;

  return {
    topGames: games,
    totalGames: Number(stats.totalGames),
    totalPlayers: Number(stats.totalPlayers),
    mostPopular,
    lastUpdated: games[0]?.lastUpdated || new Date(),
  };
}

export async function getRankings(sort: string = "ccu", page: number = 1, limit: number = 20) {
  const offset = (page - 1) * limit;

  let orderCol;
  switch (sort) {
    case "visits": orderCol = desc(robloxGames.visits); break;
    case "favorites": orderCol = desc(robloxGames.favorites); break;
    case "ratio": orderCol = desc(robloxGames.upVotes); break;
    default: orderCol = desc(robloxGames.currentPlaying);
  }

  const games = await db.select().from(robloxGames)
    .orderBy(orderCol)
    .limit(limit)
    .offset(offset);

  const countResult = await db.select({
    count: sql<number>`count(*)`,
  }).from(robloxGames);

  return {
    games,
    total: Number(countResult[0]?.count || 0),
    page,
    limit,
  };
}

export async function getGameDetail(universeId: string) {
  const games = await db.select().from(robloxGames)
    .where(eq(robloxGames.universeId, universeId))
    .limit(1);

  if (games.length === 0) {
    const freshData = await fetchGamesBatch([universeId]);
    if (freshData.length > 0) {
      const icons = await fetchGameIcons([universeId]);
      await upsertGames(freshData, icons);
      await insertCcuSnapshots(freshData);
      return freshData[0];
    }
    return null;
  }

  return games[0];
}

export async function getCcuHistory(universeId: string, range: string = "24h") {
  let since: Date;
  const now = new Date();

  switch (range) {
    case "2h": since = new Date(now.getTime() - 2 * 60 * 60 * 1000); break;
    case "7d": since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
    case "30d": since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
    default: since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }

  const history = await db.select().from(robloxCcuHistory)
    .where(and(
      eq(robloxCcuHistory.universeId, universeId),
      gte(robloxCcuHistory.recordedAt, since),
    ))
    .orderBy(robloxCcuHistory.recordedAt);

  return history;
}

export async function getTrending() {
  const games = await db.select().from(robloxGames)
    .orderBy(desc(robloxGames.currentPlaying))
    .limit(200);

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
  const historyRows = await db.select().from(robloxCcuHistory)
    .where(gte(robloxCcuHistory.recordedAt, twoHoursAgo))
    .orderBy(robloxCcuHistory.recordedAt);

  const historyByGame = new Map<string, number[]>();
  for (const row of historyRows) {
    const arr = historyByGame.get(row.universeId) || [];
    arr.push(row.playing);
    historyByGame.set(row.universeId, arr);
  }

  const scored = games.map((g) => {
    const history = historyByGame.get(g.universeId) || [];
    const currentCcu = g.currentPlaying;

    let delta30min = 0;
    let deltaHour = 0;
    if (history.length >= 2) {
      const recent = history[history.length - 1];
      const older = history[0];
      deltaHour = recent - older;
      const midIdx = Math.max(0, history.length - Math.floor(history.length / 2));
      delta30min = recent - (history[midIdx] || older);
    }

    const pctGrowth = currentCcu > 0 ? (delta30min / currentCcu) * 100 : 0;
    const highCcuDecay = currentCcu > 100000 ? 0.5 : 1;

    const trendScore = (
      (currentCcu * 0.4) +
      (pctGrowth * 3) +
      (deltaHour * 1.5) +
      Math.log(Math.abs(delta30min) + 1) * 10
    ) * highCcuDecay;

    return {
      ...g,
      trendScore: Math.round(trendScore),
      delta30min,
      deltaHour,
    };
  });

  scored.sort((a, b) => b.trendScore - a.trendScore);
  return scored.slice(0, 50);
}

export async function getPlatformCcuHistory(range: string = "24h") {
  let since: Date;
  const now = new Date();

  switch (range) {
    case "2h": since = new Date(now.getTime() - 2 * 60 * 60 * 1000); break;
    case "7d": since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
    case "30d": since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); break;
    default: since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }

  const history = await db.select({
    recordedAt: robloxCcuHistory.recordedAt,
    totalPlaying: sql<number>`sum(${robloxCcuHistory.playing})`,
  }).from(robloxCcuHistory)
    .where(gte(robloxCcuHistory.recordedAt, since))
    .groupBy(robloxCcuHistory.recordedAt)
    .orderBy(robloxCcuHistory.recordedAt);

  return history;
}

let workerRunning = false;
let trackedUniverseIds: string[] = [];

export async function startBloxPulseWorker() {
  if (workerRunning) return;
  workerRunning = true;
  log("BloxPulse worker starting...", "bloxpulse");

  try {
    trackedUniverseIds = await discoverTopGames();
    log(`Discovered ${trackedUniverseIds.length} games to track`, "bloxpulse");

    if (trackedUniverseIds.length > 0) {
      await pollCcu();
    }
  } catch (err: any) {
    log(`Worker startup error: ${err.message}`, "bloxpulse");
  }

  setInterval(async () => {
    try {
      await pollCcu();
    } catch (err: any) {
      log(`CCU poll error: ${err.message}`, "bloxpulse");
    }
  }, 60 * 1000);

  setInterval(async () => {
    try {
      const newIds = await discoverTopGames();
      const existingSet = new Set(trackedUniverseIds);
      for (const id of newIds) {
        if (!existingSet.has(id)) {
          trackedUniverseIds.push(id);
        }
      }
      log(`Now tracking ${trackedUniverseIds.length} games`, "bloxpulse");
    } catch (err: any) {
      log(`Re-discovery error: ${err.message}`, "bloxpulse");
    }
  }, 10 * 60 * 1000);
}

async function pollCcu() {
  if (trackedUniverseIds.length === 0) return;

  const games = await fetchGamesBatch(trackedUniverseIds);
  if (games.length === 0) return;

  const icons = await fetchGameIcons(trackedUniverseIds);
  await upsertGames(games, icons);
  await insertCcuSnapshots(games);

  log(`Polled ${games.length} games`, "bloxpulse");
}
