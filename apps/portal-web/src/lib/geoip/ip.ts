import "server-only";

import fs from "node:fs";
import path from "node:path";

import { Reader } from "@maxmind/geoip2-node";
import { Reader as MmdbReader } from "mmdb-lib";

import type { City, ReaderModel } from "@maxmind/geoip2-node";
import type { Response } from "mmdb-lib";

type GeoCnRecord = Response & {
  province?: string;
  city?: string;
  district?: string;
  country?: string;
};

type GeoReaders = {
  geoCn: MmdbReader<GeoCnRecord> | null;
  geoliteCity: ReaderModel | null;
};

let readers: GeoReaders = { geoCn: null, geoliteCity: null };
let readersInitialized = false;

function resolveLocalDbPath(filename: "GeoCN.mmdb" | "GeoLite2-City.mmdb") {
  // Keep mmdb under repo code so Turbopack/Next won't try to "bundle" it as a module.
  // We also rely on `outputFileTracingIncludes` to ensure these files exist in standalone runtime.
  const candidates = [
    // dev: apps/portal-web (cwd = .../apps/portal-web)
    path.join(process.cwd(), "src/lib/geoip/data", filename),
    // repo root (cwd = repo root)
    path.join(process.cwd(), "apps/portal-web/src/lib/geoip/data", filename),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function getReaders(): Promise<typeof readers> {
  if (readersInitialized) return readers;
  readersInitialized = true;

  const openGeolite = (p: string | null) => {
    if (!p) return null;
    try {
      return Reader.openBuffer(fs.readFileSync(p));
    } catch (err) {
      console.error("Failed to open geoip mmdb", { path: p, err });
      return null;
    }
  };

  const geoCnPath = resolveLocalDbPath("GeoCN.mmdb");
  const geoliteCityPath = resolveLocalDbPath("GeoLite2-City.mmdb");

  readers = {
    geoCn: geoCnPath
      ? new MmdbReader(fs.readFileSync(geoCnPath))
      : null,
    geoliteCity: openGeolite(geoliteCityPath),
  };

  // At least one should exist; otherwise geoip just returns {ip}.
  if (!readers.geoCn && !readers.geoliteCity) {
    console.error("GeoIP mmdb not found in src/lib/geoip/data");
  }

  return readers;
}

type LocalePref = "zh-CN" | "en";

function hasZhName(names: unknown) {
  const n = names as { "zh-CN"?: unknown } | undefined;
  return typeof n?.["zh-CN"] === "string" && !!n["zh-CN"].trim();
}

/**
 * Pick a name by locale preference.
 *
 * Important: This function does NOT fallback to another locale.
 * We decide the locale once per lookup to avoid mixed-language output.
 */
function pickName(names: unknown, locale: LocalePref) {
  const n = names as { en?: unknown; "zh-CN"?: unknown } | undefined;
  const v = locale === "zh-CN" ? n?.["zh-CN"] : n?.en;
  return typeof v === "string" && v.trim() ? v : undefined;
}

function isCnByCountryName(country?: string) {
  return country === "中国";
}

function mergePreferGeoCnForCn(
  base: IpLocationInfo,
  geoliteInfo: Partial<IpLocationInfo>,
  geoCnInfo: Partial<IpLocationInfo>,
) {
  const cn =
    geoCnInfo.province ||
    geoCnInfo.city ||
    isCnByCountryName(geoCnInfo.country) ||
    isCnByCountryName(geoliteInfo.country);

  // Non-CN: prefer GeoLite2, but if it's empty and GeoCN has something, return GeoCN.
  if (!cn) {
    const hasGeolite =
      !!geoliteInfo.country ||
      !!geoliteInfo.province ||
      !!geoliteInfo.city ||
      geoliteInfo.latitude !== undefined ||
      geoliteInfo.longitude !== undefined;
    const hasGeoCn =
      !!geoCnInfo.country ||
      !!geoCnInfo.province ||
      !!geoCnInfo.city ||
      geoCnInfo.latitude !== undefined ||
      geoCnInfo.longitude !== undefined;
    return { ...base, ...(hasGeolite ? geoliteInfo : hasGeoCn ? geoCnInfo : {}) };
  }

  // CN: use GeoLite2 as baseline, then overlay GeoCN's non-empty fields.
  const merged: IpLocationInfo = { ...base, ...geoliteInfo };
  for (const [k, v] of Object.entries(geoCnInfo) as Array<
    [keyof IpLocationInfo, IpLocationInfo[keyof IpLocationInfo]]
  >) {
    if (k === "ip") continue;
    if (v === undefined || v === null || v === "") continue;
    (merged[k] as typeof v) = v;
  }

  // Avoid mixed-language output: if GeoCN provided CN-specific fields but GeoLite2
  // only has English country name, force country to Chinese.
  if ((geoCnInfo.province || geoCnInfo.city) && merged.country === "China") {
    merged.country = "中国";
  }
  return merged;
}

export interface IpLocationInfo {
  ip: string;
  country?: string;
  province?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timeZone?: string;
  network?: string;
}

/**
 * Get geographic location info by IP address
 * @param ip IP address
 * @returns Location info, returns object with only IP if query fails
 */
export async function getIpLocation(ip: string): Promise<IpLocationInfo> {
  const result: IpLocationInfo = { ip };

  if (!ip) return result;

  const { geoCn, geoliteCity } = await getReaders();
  if (!geoCn && !geoliteCity) return result;

  const geoCnInfo: Partial<IpLocationInfo> = (() => {
    if (!geoCn) return {};
    try {
      const r = geoCn.get(ip) as
        | { province?: string; city?: string; district?: string }
        | undefined;
      return {
        // GeoCN is CN-only; don't force country if not present.
        province: r?.province || undefined,
        city: r?.city || undefined,
      };
    } catch {
      return {};
    }
  })();

  let geoliteInfo: Partial<IpLocationInfo> = {};

  // If GeoLite2 is truly a City db, calling city() is still the most accurate (e.g. traits.network).
  try {
    if (geoliteCity) {
      const rec: City = geoliteCity.city(ip);
      const locale: LocalePref =
        hasZhName(rec.country?.names) ||
        hasZhName(rec.subdivisions?.[0]?.names) ||
        hasZhName(rec.city?.names)
          ? "zh-CN"
          : "en";
      geoliteInfo = {
        country: pickName(rec.country?.names, locale),
        province: pickName(rec.subdivisions?.[0]?.names, locale),
        city: pickName(rec.city?.names, locale),
        latitude: rec.location?.latitude,
        longitude: rec.location?.longitude,
        timeZone: rec.location?.timeZone,
        network: rec.traits?.network,
      };
    }
  } catch {
    // ignore
  }

  const merged = mergePreferGeoCnForCn(result, geoliteInfo, geoCnInfo);
  return merged;
}

/**
 * Get province/city string for an IP
 * @param ip IP address
 * @returns e.g. "浙江省宁波市", returns IP itself if query fails
 */
export async function getIpCityString(ip: string): Promise<string> {
  if (!ip) return "--";

  const info = await getIpLocation(ip);

  const hasCjk = (s: string) => /[\u4e00-\u9fff]/.test(s);

  const normalizeCnRegion = (
    input: string | undefined,
    kind: "province" | "city",
  ) => {
    if (!input) return undefined;
    const s = input.trim();
    if (!s) return undefined;

    // Only apply suffix normalization for Chinese strings.
    const isCn = info.country === "中国";
    if (!isCn || !hasCjk(s)) return s;

    const hasCnSuffix =
      s.endsWith("省") ||
      s.endsWith("市") ||
      s.endsWith("自治区") ||
      s.endsWith("特别行政区");

    if (hasCnSuffix) return s;

    if (kind === "province") {
      // Municipalities should end with 市
      if (["北京", "上海", "天津", "重庆"].includes(s)) return `${s}市`;
      return `${s}省`;
    }

    // kind === "city"
    return `${s}市`;
  };

  const province = normalizeCnRegion(info.province, "province");
  const city = normalizeCnRegion(info.city, "city");
  const country = info.country;

  if (info.province || info.city) {
    let region = "";
    if (province && city && province === city) {
      region = city;
    } else {
      // Prefer no separator for CJK, but add a separator for latin strings like "Zhejiang, Hangzhou".
      const needsSep = province && city && !hasCjk(province) && !hasCjk(city);
      region = needsSep ? `${province}, ${city}` : `${province || ""}${city || ""}`;
    }

    // If not China, always prepend country to avoid ambiguous output (e.g. only "California").
    if (country && country !== "中国") {
      const needsSep = !hasCjk(country) && !hasCjk(region);
      return needsSep ? `${country}, ${region}` : `${country}${region}`;
    }

    return region;
  }

  // Some IPs may only have country-level info in GeoLite2.
  if (info.country) return info.country;

  return ip;
}
