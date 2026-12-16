import type { Locale } from "@/i18n/config";

/**
 * Countries under comprehensive EU, US and UK sanctions. Kadi Global does not offer them
 * as a trade destination or origin, so they are left out of every country field.
 */
const SANCTIONED = new Set(["BY", "IR", "KP", "RU"]);

/** ISO 3166-1 alpha-2 codes, Türkiye excluded: the country field names the other side of the trade. */
const ALL_CODES =
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(
    " ",
  );

const CODES = ALL_CODES.filter((code) => !SANCTIONED.has(code));

export const countryCodes: readonly string[] = CODES;

export interface CountryOption {
  code: string;
  name: string;
}

const cache = new Map<Locale, CountryOption[]>();

export function getCountries(locale: Locale): CountryOption[] {
  const hit = cache.get(locale);
  if (hit) return hit;
  const tag = locale === "tr" ? "tr-TR" : "en-GB";
  const names = new Intl.DisplayNames([tag], { type: "region" });
  const list = CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
    a.name.localeCompare(b.name, tag),
  );
  cache.set(locale, list);
  return list;
}

export function isCountryCode(value: string): boolean {
  return CODES.includes(value);
}
