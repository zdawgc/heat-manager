import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "heat-manager-leagues";

const EXPANSIONS = ["BG", "HRE", "TVE", "RRE", "FUTURE"] as const;
type ExpansionCode = (typeof EXPANSIONS)[number];

const APP_SCREEN_KEY = "heat-app-screen";
const ACTIVE_VIEW_KEY = "heat-active-view";
const SELECTED_LEAGUE_KEY = "heat-selected-league";

const TRACKS = [
  { name: "USA", expansion: "BG" as ExpansionCode },
  { name: "France", expansion: "BG" as ExpansionCode },
  { name: "Great Britain", expansion: "BG" as ExpansionCode },
  { name: "Italy", expansion: "BG" as ExpansionCode },
  { name: "Japan", expansion: "HRE" as ExpansionCode },
  { name: "Mexico", expansion: "HRE" as ExpansionCode },
  { name: "Spain", expansion: "TVE" as ExpansionCode },
  { name: "Netherlands", expansion: "TVE" as ExpansionCode },
  { name: "South Africa", expansion: "RRE" as ExpansionCode },
  { name: "Germany", expansion: "RRE" as ExpansionCode },
];

const EVENT_CARDS = [
  { id: "gb_61", label: "GB '61", track: "Great Britain", expansion: "BG" as ExpansionCode, year: 1961, order: 1 },
  { id: "us_61", label: "US '61", track: "USA", expansion: "BG" as ExpansionCode, year: 1961, order: 2 },
  { id: "itl_61", label: "ITL '61", track: "Italy", expansion: "BG" as ExpansionCode, year: 1961, order: 3 },

  { id: "itl_62", label: "ITL '62", track: "Italy", expansion: "BG" as ExpansionCode, year: 1962, order: 1 },
  { id: "gb_62", label: "GB '62", track: "Great Britain", expansion: "BG" as ExpansionCode, year: 1962, order: 2 },
  { id: "fr_62", label: "FR '62", track: "France", expansion: "BG" as ExpansionCode, year: 1962, order: 3 },

  { id: "us_63", label: "US '63", track: "USA", expansion: "BG" as ExpansionCode, year: 1963, order: 1 },
  { id: "gb_63", label: "GB '63", track: "Great Britain", expansion: "BG" as ExpansionCode, year: 1963, order: 2 },
  { id: "fr_63", label: "FR '63", track: "France", expansion: "BG" as ExpansionCode, year: 1963, order: 3 },
  { id: "itl_63", label: "ITL '63", track: "Italy", expansion: "BG" as ExpansionCode, year: 1963, order: 4 },

  { id: "jp_64_1", label: "JP '64(1)", track: "Japan", expansion: "HRE" as ExpansionCode, year: 1964, order: 1 },
  { id: "fr_64", label: "FR '64", track: "France", expansion: "HRE" as ExpansionCode, year: 1964, order: 2 },
  { id: "mx_64", label: "MX '64", track: "Mexico", expansion: "HRE" as ExpansionCode, year: 1964, order: 3 },
  { id: "jp_64_4", label: "JP '64(4)", track: "Japan", expansion: "HRE" as ExpansionCode, year: 1964, order: 4 },

  { id: "gb_65", label: "GB '65", track: "Great Britain", expansion: "TVE" as ExpansionCode, year: 1965, order: 1 },
  { id: "us_65", label: "US '65", track: "USA", expansion: "TVE" as ExpansionCode, year: 1965, order: 2 },
  { id: "esp_65", label: "ESP '65", track: "Spain", expansion: "TVE" as ExpansionCode, year: 1965, order: 3 },
  { id: "nl_65", label: "NL '65", track: "Netherlands", expansion: "TVE" as ExpansionCode, year: 1965, order: 4 },

  { id: "fr_66", label: "FR '66", track: "France", expansion: "RRE" as ExpansionCode, year: 1966, order: 1 },
  { id: "grm_66", label: "GRM '66", track: "Germany", expansion: "RRE" as ExpansionCode, year: 1966, order: 2 },
  { id: "itl_66", label: "ITL '66", track: "Italy", expansion: "RRE" as ExpansionCode, year: 1966, order: 3 },
  { id: "sa_66", label: "SA '66", track: "South Africa", expansion: "RRE" as ExpansionCode, year: 1966, order: 4 },
];

const SPONSORS:  SponsorCard [] = [
  { id: "aperault_rpm_cie", name: "APERAULT RPM C(IE)", maxCopies: 7, expansion: "BG" as ExpansionCode, image: "/cards/sponsors/aperault_rpm_cie.jpg" },
  { id: "dramdo_brakes_tm", name: "DRAMDO BRAKES (TM)", maxCopies: 7, expansion: "BG" as ExpansionCode, image: "/cards/sponsors/dramdo_brakes_tm.jpg" },
  { id: "de_angeli_wings_inc", name: "DE ANGELI WINGS Inc.", maxCopies: 7, expansion: "BG" as ExpansionCode, image: "/cards/sponsors/de_angeli_wings_inc.jpg" },
  { id: "fredo_and_f_llo_cs", name: "FREDO & F. (LLO) C.S.", maxCopies: 7, expansion: "BG" as ExpansionCode, image: "/cards/sponsors/fredo_and_f_llo_cs.jpg" },
  { id: "lord_and_co_tb", name: "LORD & Co. T.B.", maxCopies: 7, expansion: "BG" as ExpansionCode, image: "/cards/sponsors/lord_and_co_tb.jpg" },
  { id: "e_mercury_air_system", name: "E.MERCURY AIR SYSTEM", maxCopies: 7, expansion: "HRE" as ExpansionCode, image: "/cards/sponsors/e_mercury_air_system.jpg" },
  { id: "eole_wings_industries", name: "EOLE WINGS INDUSTRIES", maxCopies: 7, expansion: "TVE" as ExpansionCode, image: "/cards/sponsors/eole_wings_industries.jpg" },
  { id: "thunder_valley_aero", name: "THUNDER VALLEY AERO", maxCopies: 7, expansion: "RRE" as ExpansionCode, image: "/cards/sponsors/thunder_valley_aero.jpg" },
];

const HISTORICAL_SEASONS: Record<string, string[]> = {
  "1961": ["Great Britain", "USA", "Italy"],
  "1962": ["Italy", "Great Britain", "France"],
  "1963": ["USA", "Great Britain", "France", "Italy"],
  "1964": ["Japan", "France", "Mexico", "Japan"],
  "1965": ["Great Britain", "USA", "Spain", "Netherlands"],
  "1966": ["France", "Germany", "Italy", "South Africa"],
};

const HISTORICAL_SEASON_EXPANSIONS: Record<string, ExpansionCode> = {
  "1961": "BG",
  "1962": "BG",
  "1963": "BG",
  "1964": "HRE",
  "1965": "TVE",
  "1966": "RRE",
};

const UPGRADE_CARDS: UpgradeCard[] = [
  { number: 1, name: "4 Wheel Drive", expansion: "BG", category: "Basic", speed: "4", abilities: ["1 Boost"], copies: 2,  image: "/cards/upgrades/1.jpg" },
  { number: 2, name: "4 Wheel Drive", expansion: "BG", category: "Basic", speed: null, abilities: ["3 Boost"], copies: 2,  image: "/cards/upgrades/2.jpg" },
  { number: 3, name: "4 Wheel Drive", expansion: "BG", category: "Basic", speed: null, abilities: ["1 Boost", "3 Cooldown"], copies: 2,  image: "/cards/upgrades/3.jpg" },
  { number: 4, name: "Body", expansion: "BG", category: "Basic", speed: "3", abilities: ["2 Reduce Stress"], copies: 2, image: "/cards/upgrades/4.jpg" },
  { number: 5, name: "Body", expansion: "BG", category: "Basic", speed: "5", abilities: ["1 Reduce Stress"], copies: 2, image: "/cards/upgrades/5.jpg" },
  { number: 6, name: "Body", expansion: "BG", category: "Basic", speed: "1", abilities: ["3 Reduce Stress"], copies: 2, image: "/cards/upgrades/6.jpg" },
  { number: 7, name: "Brakes", expansion: "BG", category: "Basic", speed: "1/2/3/4", abilities: ["1 Immediate Heat Cost"], copies: 2, image: "/cards/upgrades/7.jpg" },
  { number: 8, name: "Brakes", expansion: "BG", category: "Basic", speed: "1/3", abilities: [], copies: 2, image: "/cards/upgrades/8.jpg" },
  { number: 9, name: "Brakes", expansion: "BG", category: "Basic", speed: "2/4", abilities: [], copies: 2, image: "/cards/upgrades/9.jpg" },
  { number: 10, name: "Brakes", expansion: "BG", category: "Basic", speed: "1/5", abilities: [], copies: 2, image: "/cards/upgrades/10.jpg" },
  { number: 11, name: "Cooling System", expansion: "BG", category: "Basic", speed: "6", abilities: ["1 Immediate Heat Cost", "1 Cooldown"], copies: 2, image: "/cards/upgrades/11.jpg" },
  { number: 12, name: "Cooling System", expansion: "BG", category: "Basic", speed: "1", abilities: ["2 Cooldown"], copies: 2, image: "/cards/upgrades/12.jpg" },
  { number: 13, name: "Cooling System", expansion: "BG", category: "Basic", speed: "3", abilities: ["1 Cooldown"], copies: 2, image: "/cards/upgrades/13.jpg" },
  { number: 14, name: "R.P.M.", expansion: "BG", category: "Basic", speed: "1", abilities: ["+2 Slipstream Boost"], copies: 2, image: "/cards/upgrades/14.jpg" },
  { number: 15, name: "R.P.M.", expansion: "BG", category: "Basic", speed: "2", abilities: ["+2 Slipstream Boost"], copies: 2, image: "/cards/upgrades/15.jpg" },
  { number: 16, name: "R.P.M.", expansion: "BG", category: "Basic", speed: "3", abilities: ["+2 Slipstream Boost"], copies: 2, image: "/cards/upgrades/16.jpg" },
  { number: 17, name: "Heat Card", expansion: "BG", category: "Basic", speed: null, abilities: ["No Discard"], copies: 2, image: "/cards/upgrades/17.jpg" },

  { number: 18, name: "Body", expansion: "BG", category: "Advanced", speed: "6", abilities: ["3 Reduce Stress", "1 Immediate Heat Cost"], copies: 2 },
  { number: 19, name: "Body", expansion: "BG", category: "Advanced", speed: "2", abilities: ["1 Reduce Stress", "1 Cooldown", "2 Immediate Discard Cards"], copies: 2 },
  { number: 20, name: "Body", expansion: "BG", category: "Advanced", speed: "2", abilities: ["1 Reduce Stress", "+1 Slipstream Boost"], copies: 2 },
  { number: 21, name: "Cooling System", expansion: "BG", category: "Advanced", speed: "4", abilities: ["2 Immediate Discard Cards", "1 Cooldown"], copies: 2 },
  { number: 22, name: "Fuel", expansion: "BG", category: "Advanced", speed: "2", abilities: ["2 Salvage"], copies: 2 },
  { number: 23, name: "Fuel", expansion: "BG", category: "Advanced", speed: "1 Boost", abilities: ["2 Salvage", "1 Cooldown"], copies: 2 },
  { number: 24, name: "Gas Pedal", expansion: "BG", category: "Advanced", speed: "1", abilities: ["Direct Play", "1 Immediate Discard Card"], copies: 2 },
  { number: 25, name: "Gas Pedal", expansion: "BG", category: "Advanced", speed: "2", abilities: ["Direct Play", "2 Immediate Discard Cards"], copies: 2 },
  { number: 26, name: "Gas Pedal", expansion: "BG", category: "Advanced", speed: "3", abilities: ["Direct Play", "3 Immediate Discard Cards"], copies: 2 },
  { number: 27, name: "Gas Pedal", expansion: "BG", category: "Advanced", speed: "4", abilities: ["Direct Play", "1 Immediate Heat Cost", "1 Cooldown"], copies: 2 },
  { number: 28, name: "Gas Pedal", expansion: "BG", category: "Advanced", speed: "1", abilities: ["Direct Play", "Accelerate", "5 Immediate Discard Cards"], copies: 2 },
  { number: 29, name: "R.P.M.", expansion: "BG", category: "Advanced", speed: "1 Boost", abilities: ["+3 Slipstream Boost"], copies: 2 },
  { number: 30, name: "R.P.M.", expansion: "BG", category: "Advanced", speed: "1", abilities: ["1 Immediate Heat Cost", "+3 Slipstream Boost"], copies: 2 },
  { number: 31, name: "R.P.M.", expansion: "BG", category: "Advanced", speed: "1/2", abilities: ["+1 Slipstream Boost"], copies: 2 },
  { number: 32, name: "Suspension", expansion: "BG", category: "Advanced", speed: "2", abilities: ["Refresh", "1 Reduce Stress"], copies: 2 },
  { number: 33, name: "Suspension", expansion: "BG", category: "Advanced", speed: "2", abilities: ["Refresh", "1 Cooldown"], copies: 2 },
  { number: 34, name: "Suspension", expansion: "BG", category: "Advanced", speed: "4", abilities: ["Refresh"], copies: 2 },
  { number: 35, name: "Suspension", expansion: "BG", category: "Advanced", speed: "1", abilities: ["Refresh", "+1 Slipstream Boost"], copies: 2 },
  { number: 36, name: "Tires", expansion: "BG", category: "Advanced", speed: "2", abilities: ["-1 Adjust Speed Limit", "3 Cooldown"], copies: 2 },
  { number: 37, name: "Tires", expansion: "BG", category: "Advanced", speed: "1", abilities: ["2 Immediate Discard Cards", "+1 Adjust Speed Limit"], copies: 2 },
  { number: 38, name: "Tires", expansion: "BG", category: "Advanced", speed: "2", abilities: ["2 Immediate Discard Cards", "+1 Adjust Speed Limit"], copies: 2 },
  { number: 39, name: "Tires", expansion: "BG", category: "Advanced", speed: "3", abilities: ["-1 Adjust Speed Limit", "2 Cooldown"], copies: 2 },
  { number: 40, name: "Tires", expansion: "BG", category: "Advanced", speed: "1 Boost", abilities: ["+1 Adjust Speed Limit", "+1 Slipstream Boost", "1 Cooldown"], copies: 2 },
  { number: 41, name: "Tires", expansion: "BG", category: "Advanced", speed: "2 Boost", abilities: ["+2 Adjust Speed Limit"], copies: 2 },
  { number: 42, name: "Turbo Charger", expansion: "BG", category: "Advanced", speed: "7", abilities: ["2 Immediate Heat Cost", "3 Cooldown"], copies: 2 },
  { number: 43, name: "Turbo Charger", expansion: "BG", category: "Advanced", speed: "8", abilities: ["1 Immediate Heat Cost", "6 Immediate Discard Cards"], copies: 2 },
  { number: 44, name: "Wings", expansion: "BG", category: "Advanced", speed: "4", abilities: ["1 Immediate Heat Cost", "2 Immediate Discard Cards", "+2 Adjust Speed Limit"], copies: 2 },
  { number: 45, name: "Wings", expansion: "BG", category: "Advanced", speed: "3", abilities: ["1 Immediate Heat Cost", "2 Immediate Discard Cards", "+2 Adjust Speed Limit"], copies: 2 },
  { number: 46, name: "Wings", expansion: "BG", category: "Advanced", speed: "6", abilities: ["2 Immediate Heat Cost", "+3 Adjust Speed Limit"], copies: 2 },
  { number: 47, name: "4 Wheel Drive", expansion: "BG", category: "Advanced", speed: "1 Boost", abilities: ["Accelerate"], copies: 2 },
  { number: 48, name: "Heat Card", expansion: "BG", category: "Advanced", speed: null, abilities: ["No Discard"], copies: 2 },

  { number: 49, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "1", abilities: ["1 Super Cool", "4 Salvage", "-1 Adjust Speed Limit"], copies: 2 },
  { number: 50, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "0", abilities: ["1 Super Cool", "+1 Slipstream Boost", "1 Reduce Stress"], copies: 2 },
  { number: 51, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "1", abilities: ["1 Super Cool", "1 Cooldown", "1 Immediate Discard Card"], copies: 2 },
  { number: 52, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "3", abilities: ["1 Super Cool", "3 Immediate Discard Cards"], copies: 2 },
  { number: 53, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "4", abilities: ["1 Super Cool", "4 Immediate Discard Cards"], copies: 2 },
  { number: 54, name: "Air Intake", expansion: "HRE", category: "Advanced", speed: "1 Boost", abilities: ["1 Super Cool", "Refresh", "-1 Adjust Speed Limit"], copies: 2 },

  { number: 55, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "1 Boost", abilities: ["3 Draft"], copies: 2 },
  { number: 56, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "0", abilities: ["1 Draft", "Direct Play", "Refresh"], copies: 2 },
  { number: 57, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "2", abilities: ["2 Draft", "2 Salvage", "5 Immediate Discard Cards"], copies: 2 },
  { number: 58, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "3", abilities: ["1 Draft", "+1 Adjust Speed Limit", "3 Immediate Discard Cards"], copies: 2 },
  { number: 59, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "4", abilities: ["1 Draft", "Refresh", "4 Immediate Discard Cards"], copies: 2 },
  { number: 60, name: "Front Wing", expansion: "TVE", category: "Advanced", speed: "6", abilities: ["2 Draft", "1 Immediate Heat Cost"], copies: 2 },

  { number: 61, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "1 Boost", abilities: ["Extra Slipstream", "+1 Adjust Speed Limit", "1 Reduce Stress"], copies: 2 },
  { number: 62, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "1", abilities: ["Extra Slipstream", "+1 Slipstream Boost"], copies: 2 },
  { number: 63, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "1", abilities: ["Extra Slipstream", "Refresh"], copies: 2 },
  { number: 64, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "2", abilities: ["Extra Slipstream", "Direct Play"], copies: 2 },
  { number: 65, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "2/3", abilities: ["Extra Slipstream"], copies: 2 },
  { number: 66, name: "Sliding Skirts", expansion: "RRE", category: "Advanced", speed: "4/6", abilities: ["Extra Slipstream", "1 Immediate Heat Cost"], copies: 2 },
];

const HEAT_SCORING = [9, 6, 4, 3, 2, 1];

const PLAYER_COLORS = [
  { name: "Black", source: "BG" as ExpansionCode },
  { name: "Green", source: "BG" as ExpansionCode },
  { name: "Blue", source: "BG" as ExpansionCode },
  { name: "Red", source: "BG" as ExpansionCode },
  { name: "Grey", source: "BG" as ExpansionCode },
  { name: "Yellow", source: "BG" as ExpansionCode },
  { name: "Orange", source: "HRE" as ExpansionCode },
  { name: "Purple", source: "TVE" as ExpansionCode },
  { name: "White", source: "RRE" as ExpansionCode },
  { name: "Pink", source: "FUTURE" as ExpansionCode },
{ name: "Beige", source: "FUTURE" as ExpansionCode },
{ name: "Cyan", source: "FUTURE" as ExpansionCode },
];

const WELCOME_CAR_COLORS = [
  "#111111", // Black
  "#16a34a", // Green
  "#2563eb", // Blue
  "#dc2626", // Red
  "#6b7280", // Grey
  "#eab308", // Yellow
  "#f97316", // Orange
  "#9333ea", // Purple
  "#f8fafc", // White
  "#ec4899", // Pink
  "#d6c29a", // Beige
  "#06b6d4", // Cyan
];

const INTRO_CAR_COLORS = [
  "#22c55e", // Green
  "#3b82f6", // Blue
  "#ef4444", // Red
  "#9ca3af", // Grey
  "#eab308", // Yellow
  "#000000", // Black
  "#f97316", // Orange
  "#a855f7", // Purple
  "#ffffff", // White
  "#ec4899", // Pink
  "#d6c2a1", // Beige
  "#06b6d4", // Cyan
];

type SponsorCard = {
  id: string;
  name: string;
  maxCopies: number;
  expansion: ExpansionCode;
  image?: string;
};

type UpgradeCard = {
  number: number;
  name: string;
  expansion: ExpansionCode;
  category: "Basic" | "Advanced" | "Starting Package";
  speed: string | null;
  abilities: string[];
  copies: number;
  image?: string;
};

type Player = {
  id: string;
  name: string;
  color: string;
  colorSource: string;
  points: number;
  sponsors: Record<string, number>;
  upgrades: Record<number, number>;
  startingUpgrades: {
  heat: boolean;
  fiveSpeed: boolean;
  zeroSpeed: boolean;
};
};

type RaceResult = {
  playerId: string;
  position: number;
  pointsAwarded: number;
};

type RaceSnapshot = {
  playerId: string;
  sponsors: Record<string, number>;
  pointsAfterRace: number;
};

type Race = {
  raceNumber: number;
  track: string;
  eventCard: string;
  isCompleted: boolean;
  results: RaceResult[];
  snapshot: RaceSnapshot[];
};

type League = {
  id: string;
  name: string;
  players: Player[];
  raceCount: number;
  eventMode: "track" | "global";
  races: Race[];
  currentRaceIndex: number;
  createdAt: string;
  expansions: ExpansionCode[];
  startingUpgradesEnabled: boolean;
};

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function getHeatPoints(position: number): number {
  return HEAT_SCORING[position - 1] ?? 0;
}

function createLeagueId() {
  return `league_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

function getDefaultColor(index: number, expansions: ExpansionCode[]) {
  const available = PLAYER_COLORS.filter((color) =>
    expansions.includes(color.source)
  );
  return available[index % available.length]?.name ?? "Red";
}

function getColorSource(colorName: string) {
  return PLAYER_COLORS.find((color) => color.name === colorName)?.source ?? "";
}

function ensureBgIncluded(expansions: ExpansionCode[]) {
  return expansions.includes("BG") ? expansions : (["BG", ...expansions] as ExpansionCode[]);
}

function IntroCarLane({
  color,
  left,
  width,
  delay,
}: {
  color: string;
  left: string;
  width: string;
  delay: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 0,
        width,
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: "-120px",
          width: "100%",
          animation: `introDrive 5.8s linear ${delay} forwards`,
          zIndex: 2,
        }}
      >
        {/* solid stripe, exactly the width of its lane */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: -2200,
            width: "100%",
            height: 2200,
            background: color,
            zIndex: 1,
            boxShadow: `0 0 8px ${color}`,
          }}
        />

        {/* centered car */}
        <div
          style={{
            position: "relative",
            width: 26,
            height: 72,
            margin: "2 auto",
            background: color,
            borderRadius: "12px 12px 8px 8px",
            boxShadow: `0 0 14px ${color}`,
            outline:
              color === "#000000"
                ? "2px solid rgba(255,255,255,0.45)"
                : "2px solid rgba(0,0,0,0.75)",
            zIndex: 3,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 18,
              left: "50%",
              transform: "translateX(-50%)",
              width: 10,
              height: 16,
              background: "#111",
              borderRadius: "50%",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -4,
              left: "50%",
              transform: "translateX(-50%)",
              width: 30,
              height: 5,
              background: color,
              borderRadius: 2,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: -4,
              left: "50%",
              transform: "translateX(-50%)",
              width: 22,
              height: 5,
              background: color,
              borderRadius: 2,
            }}
          />
          <div style={{ position: "absolute", top: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
          <div style={{ position: "absolute", top: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
          <div style={{ position: "absolute", bottom: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
          <div style={{ position: "absolute", bottom: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
}

function AnimatedCar({
  color,
  left,
  delay,
  duration,
}: {
  color: string;
  left: string;
  delay: string;
  duration: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: "-120px",
        animation: `driveDown ${duration} linear ${delay} infinite`,
        zIndex: 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -240,
          left: "50%",
          transform: "translateX(-50%)",
          width: 18,
          height: 260,
          background: `linear-gradient(to bottom, transparent, ${color})`,
          filter: "blur(10px)",
          opacity: 0.8,
          borderRadius: 999,
        }}
      />

      <div
        style={{
          position: "relative",
          width: 26,
          height: 72,
          background: color,
          borderRadius: "12px 12px 8px 8px",
          boxShadow: `0 0 12px ${color}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 18,
            left: "50%",
            transform: "translateX(-50%)",
            width: 10,
            height: 16,
            background: "#111",
            borderRadius: "50%",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: -4,
            left: "50%",
            transform: "translateX(-50%)",
            width: 30,
            height: 5,
            background: color,
            borderRadius: 2,
          }}
        />

        <div
          style={{
            position: "absolute",
            bottom: -4,
            left: "50%",
            transform: "translateX(-50%)",
            width: 22,
            height: 5,
            background: color,
            borderRadius: 2,
          }}
        />

        <div style={{ position: "absolute", top: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
        <div style={{ position: "absolute", top: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
        <div style={{ position: "absolute", bottom: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
        <div style={{ position: "absolute", bottom: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
      </div>
    </div>
  );
}

export default function App() {

 const [appScreen, setAppScreen] = useState<"boot" | "intro" | "welcome" | "login" | "app">(() => {
  const saved = sessionStorage.getItem(APP_SCREEN_KEY);

  if (saved === "login") return "login";
  if (saved === "app") return "app";

  return "boot";
});
const [loginEmail, setLoginEmail] = useState("");
const [loginPassword, setLoginPassword] = useState("");

  function handleLogin() {
  if (!loginEmail.trim() || !loginPassword.trim()) {
    alert("Enter email and password.");
    return;
  }

  setAppHomeView("home");
  setAppScreen("app");
}

  const [appHomeView, setAppHomeView] = useState<"home" | "create" | "join">("home");

  const [createLeagueStep, setCreateLeagueStep] = useState<
  "basics" | "players" | "tracks" | "rules" | "review"
>("basics");
  
 const [activeView, setActiveView] = useState<
  "dashboard" | "schedule" | "sponsors" | "upgrades" | "history" | "cards"
>("dashboard");
(() => {
  const saved = sessionStorage.getItem(ACTIVE_VIEW_KEY);

  if (
  saved === "dashboard" ||
  saved === "schedule" ||
  saved === "sponsors" ||
  saved === "upgrades" ||
  saved === "history" ||
  saved === "cards"
) {
  return saved;
}

  return "dashboard";
});
  const [leagues, setLeagues] = useState<League[]>(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.map((league) => ({
      ...league,
      expansions: Array.isArray(league.expansions)
        ? ensureBgIncluded(league.expansions)
        : ["BG"],
      players: Array.isArray(league.players)
  ? league.players.map((player: Player) => ({
      ...player,
      colorSource: player.colorSource || getColorSource(player.color),
      upgrades: player.upgrades || {},
      startingUpgrades: player.startingUpgrades || {
        heat: false,
        fiveSpeed: false,
        zeroSpeed: false,
      },
    }))
  : [],
    }));
  } catch (error) {
    console.error("Could not load saved leagues.", error);
    return [];
  }
});

const [trackMode, setTrackMode] = useState<"random" | "manual" | "historical">("random");
const [historicalSeasonYear, setHistoricalSeasonYear] = useState<string>("");
const [selectedTracksManual, setSelectedTracksManual] = useState<string[]>([]);

  const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(() => {
  return sessionStorage.getItem(SELECTED_LEAGUE_KEY) || null;
});

  const [leagueName, setLeagueName] = useState("");
  const [playerNames, setPlayerNames] = useState<string[]>(["", ""]);
  const [selectedExpansions, setSelectedExpansions] = useState<ExpansionCode[]>(["BG"]);
  const [startingUpgradesEnabled, setStartingUpgradesEnabled] = useState(true);
  const [playerColors, setPlayerColors] = useState<string[]>([
    getDefaultColor(0, ["BG"]),
    getDefaultColor(1, ["BG"]),
  ]);
  const [raceCount, setRaceCount] = useState(5);
  const [eventMode, setEventMode] = useState<"track" | "global">("track");
  const [eventModeType, setEventModeType] = useState<"random" | "manual">("random");
const [selectedEventsManual, setSelectedEventsManual] = useState<string[]>([]);
const [isEditingLeague, setIsEditingLeague] = useState(false);
const [selectedUpgradeByPlayer, setSelectedUpgradeByPlayer] = useState<
  Record<string, string>
>({});

  const [selectedSponsorByPlayer, setSelectedSponsorByPlayer] = useState<
    Record<string, string>
  >({});
  const [selectedSponsorQtyByPlayer, setSelectedSponsorQtyByPlayer] = useState<
    Record<string, number>
  >({});

  const [finishingOrder, setFinishingOrder] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leagues));
    } catch (error) {
      console.error("Could not save leagues.", error);
    }
  }, [leagues]);

  useEffect(() => {
  if (appScreen !== "intro") return;

  const audio = new Audio("/senna-theme.mp3");
  audio.volume = 0.5;
  audio.play().catch(() => {
    // Ignore autoplay failures for now
  });

  const timer = window.setTimeout(() => {
    audio.pause();
    audio.currentTime = 0;
    setAppScreen("welcome");
  }, 6200);

  return () => {
    window.clearTimeout(timer);
    audio.pause();
    audio.currentTime = 0;
  };
}, [appScreen]);

useEffect(() => {
  sessionStorage.setItem(APP_SCREEN_KEY, appScreen);
}, [appScreen]);

useEffect(() => {
  sessionStorage.setItem(ACTIVE_VIEW_KEY, activeView);
}, [activeView]);

useEffect(() => {
  if (selectedLeagueId) {
    sessionStorage.setItem(SELECTED_LEAGUE_KEY, selectedLeagueId);
  } else {
    sessionStorage.removeItem(SELECTED_LEAGUE_KEY);
  }
}, [selectedLeagueId]);

const [cardsViewPlayerId, setCardsViewPlayerId] = useState<string>("all");

const tableHeaderStyle: React.CSSProperties = {
  border: "1px solid #ccc",
  padding: 8,
  background: "#f3f4f6",
  textAlign: "left",
};

const tableCellStyle: React.CSSProperties = {
  border: "1px solid #ccc",
  padding: 8,
  verticalAlign: "top",
};

  const selectedLeague = useMemo(() => {
    return leagues.find((league) => league.id === selectedLeagueId) ?? null;
  }, [leagues, selectedLeagueId]);

  const currentRace = useMemo(() => {
    if (!selectedLeague) return null;
    return selectedLeague.races[selectedLeague.currentRaceIndex] ?? null;
  }, [selectedLeague]);

  const availableColors = useMemo(() => {
    return PLAYER_COLORS.filter((color) =>
      selectedExpansions.includes(color.source)
    );
  }, [selectedExpansions]);

  const availableTracks = useMemo(() => {
    return TRACKS.filter((track) =>
      selectedExpansions.includes(track.expansion)
    );
  }, [selectedExpansions]);

  const availableEventCards = useMemo(() => {
  return EVENT_CARDS.filter((card) =>
    selectedExpansions.includes(card.expansion)
  );
}, [selectedExpansions]);

const availableUpgrades = useMemo(() => {
  const expansions = selectedLeague
    ? selectedLeague.expansions
    : selectedExpansions;

  return UPGRADE_CARDS.filter((card) => expansions.includes(card.expansion));
}, [selectedLeague, selectedExpansions]);

  const availableSponsors = useMemo(() => {
    const expansions = selectedLeague
      ? selectedLeague.expansions
      : selectedExpansions;

    return SPONSORS.filter((sponsor) =>
      expansions.includes(sponsor.expansion)
    );
  }, [selectedLeague, selectedExpansions]);

  const availableHistoricalYears = useMemo(() => {
  return Object.keys(HISTORICAL_SEASONS).filter((year) => {
    const expansion = HISTORICAL_SEASON_EXPANSIONS[year];
    return selectedExpansions.includes(expansion);
  });
}, [selectedExpansions]);

  function resetPerLeagueUiState(playerIds: string[] = []) {
    setSelectedSponsorByPlayer({});
    setSelectedSponsorQtyByPlayer({});

    const resetFinishingOrder: Record<string, number> = {};
    playerIds.forEach((playerId) => {
      resetFinishingOrder[playerId] = 0;
    });
    setFinishingOrder(resetFinishingOrder);
  }

  function toggleExpansion(expansion: ExpansionCode) {
    if (expansion === "BG") return;

    setSelectedExpansions((prev) => {
      const next = prev.includes(expansion)
        ? prev.filter((e) => e !== expansion)
        : [...prev, expansion];

      return ensureBgIncluded(next);
    });
  }

  function toggleStartingUpgrade(playerId: string, key: "heat" | "fiveSpeed" | "zeroSpeed") {
  if (!selectedLeague) return;

  const updatedPlayers = selectedLeague.players.map((player) => {
    if (player.id !== playerId) return player;

    return {
      ...player,
      startingUpgrades: {
        ...player.startingUpgrades,
        [key]: !player.startingUpgrades[key],
      },
    };
  });

  updateLeague({
    ...selectedLeague,
    players: updatedPlayers,
  });
}

  function addPlayerField() {
    if (playerNames.length < 9) {
      const nextIndex = playerNames.length;
      setPlayerNames([...playerNames, ""]);
      setPlayerColors([
        ...playerColors,
        getDefaultColor(nextIndex, selectedExpansions),
      ]);
    }
  }

  function updatePlayerName(index: number, value: string) {
    const updated = [...playerNames];
    updated[index] = value;
    setPlayerNames(updated);
  }

  function updatePlayerColor(index: number, value: string) {
    const updated = [...playerColors];
    updated[index] = value;
    setPlayerColors(updated);
  }

  function setSelectedSponsor(playerId: string, sponsorId: string) {
    setSelectedSponsorByPlayer((prev) => ({
      ...prev,
      [playerId]: sponsorId,
    }));
  }

  function setSelectedSponsorQty(playerId: string, qty: number) {
    const safeQty = Number.isNaN(qty) ? 0 : Math.max(0, qty);

    setSelectedSponsorQtyByPlayer((prev) => ({
      ...prev,
      [playerId]: safeQty,
    }));
  }

  function updateLeague(updatedLeague: League) {
    setLeagues((prev) =>
      prev.map((league) =>
        league.id === updatedLeague.id ? updatedLeague : league
      )
    );
  }

  function updateSponsor(playerId: string, sponsorId: string, value: number) {
    if (!selectedLeague) return;

    const safeValue = Number.isNaN(value) ? 0 : Math.max(0, value);

    const updatedPlayers = selectedLeague.players.map((player) => {
      if (player.id !== playerId) return player;

      return {
        ...player,
        sponsors: {
          ...player.sponsors,
          [sponsorId]: safeValue,
        },
      };
    });

    updateLeague({
      ...selectedLeague,
      players: updatedPlayers,
    });
  }

  function applySelectedSponsor(playerId: string) {
    const sponsorId = selectedSponsorByPlayer[playerId];
    const qty = selectedSponsorQtyByPlayer[playerId] ?? 0;

    if (!sponsorId) {
      alert("Pick a sponsor first.");
      return;
    }

    updateSponsor(playerId, sponsorId, qty);
  }

  function setSelectedUpgrade(playerId: string, upgradeNumber: string) {
  setSelectedUpgradeByPlayer((prev) => ({
    ...prev,
    [playerId]: upgradeNumber,
  }));
}

function addUpgradeToPlayer(playerId: string) {
  if (!selectedLeague) return;

  const selectedUpgradeNumber = selectedUpgradeByPlayer[playerId];
  if (!selectedUpgradeNumber) {
    alert("Pick an upgrade first.");
    return;
  }

  const upgradeNumber = Number(selectedUpgradeNumber);

  const updatedPlayers = selectedLeague.players.map((player) => {
    if (player.id !== playerId) return player;

    const currentCount = player.upgrades[upgradeNumber] || 0;

    return {
      ...player,
      upgrades: {
        ...player.upgrades,
        [upgradeNumber]: currentCount + 1,
      },
    };
  });

  updateLeague({
    ...selectedLeague,
    players: updatedPlayers,
  });

  setSelectedUpgradeByPlayer((prev) => ({
    ...prev,
    [playerId]: "",
  }));
}

function removeUpgradeFromPlayer(playerId: string, upgradeNumber: number) {
  if (!selectedLeague) return;

  const updatedPlayers = selectedLeague.players.map((player) => {
    if (player.id !== playerId) return player;

    const currentCount = player.upgrades[upgradeNumber] || 0;
    const nextUpgrades = { ...player.upgrades };

    if (currentCount <= 1) {
      delete nextUpgrades[upgradeNumber];
    } else {
      nextUpgrades[upgradeNumber] = currentCount - 1;
    }

    return {
      ...player,
      upgrades: nextUpgrades,
    };
  });

  updateLeague({
    ...selectedLeague,
    players: updatedPlayers,
  });
}

function getUpgradeTotals() {
  if (!selectedLeague) return [];

  return availableUpgrades.map((upgrade) => {
    const holders = selectedLeague.players
      .map((player) => ({
        playerName: player.name,
        count: player.upgrades[upgrade.number] || 0,
      }))
      .filter((entry) => entry.count > 0);

    const totalAssigned = holders.reduce((sum, entry) => sum + entry.count, 0);

    return {
      ...upgrade,
      totalAssigned,
      holders,
      isOverLimit: totalAssigned > upgrade.copies,
    };
  });
}

  function updateFinishingPosition(playerId: string, value: number) {
    const safeValue = Number.isNaN(value) ? 0 : Math.max(0, Math.floor(value));

    setFinishingOrder((prev) => ({
      ...prev,
      [playerId]: safeValue,
    }));
  }

  function createLeague() {
    const enabledExpansions = ensureBgIncluded(selectedExpansions);

    const players: Player[] = playerNames
      .map((name, i) => ({
        name: name.trim(),
        color: playerColors[i] || getDefaultColor(i, enabledExpansions),
        id: `player_${i}`,
      }))
      .filter((player) => player.name !== "")
      .map((player) => ({
        ...player,
        colorSource: getColorSource(player.color),
        points: 0,
        sponsors: {},
        upgrades: {},
        startingUpgrades: {
  heat: startingUpgradesEnabled,
  fiveSpeed: startingUpgradesEnabled,
  zeroSpeed: startingUpgradesEnabled,
},
      }));

    if (players.length < 2) {
      alert("You need at least 2 players.");
      return;
    }

    if (raceCount < 3 || raceCount > 10) {
      alert("Race count must be between 3 and 10.");
      return;
    }

    const chosenColors = players.map((player) => player.color);
    const uniqueColors = new Set(chosenColors);

    if (uniqueColors.size !== chosenColors.length) {
      alert("Each player must have a unique car colour.");
      return;
    }

    const filteredTracks = TRACKS.filter((track) =>
  enabledExpansions.includes(track.expansion)
).map((track) => track.name);

if (filteredTracks.length === 0) {
  alert("No tracks are enabled.");
  return;
}

let selectedTracks: string[] = [];

if (trackMode === "historical") {
  if (!historicalSeasonYear) {
    alert("Choose a historical season.");
    return;
  }

  const historicalTracks = HISTORICAL_SEASONS[historicalSeasonYear];

  const allTracksAreEnabled = historicalTracks.every((track) =>
    filteredTracks.includes(track)
  );

  if (!allTracksAreEnabled) {
    alert("That historical season uses tracks from expansions that are not enabled.");
    return;
  }

  selectedTracks = historicalTracks;
} else if (trackMode === "manual") {
  if (selectedTracksManual.length === 0) {
    alert("Select at least one track.");
    return;
  }

  if (selectedTracksManual.length < raceCount) {
    alert("Not enough tracks selected for the number of races.");
    return;
  }

  selectedTracks = selectedTracksManual.slice(0, raceCount);
} else {
  if (raceCount > filteredTracks.length) {
    alert("Race count is higher than the number of enabled tracks.");
    return;
  }

  const shuffledTracks = shuffleArray(filteredTracks);
  selectedTracks = shuffledTracks.slice(0, raceCount);
}

    const usedCards: string[] = [];
    const filteredEventCards = EVENT_CARDS.filter((card) =>
      enabledExpansions.includes(card.expansion)
    );

    const races: Race[] = selectedTracks.map((track, index) => {
      let availableCards =
        eventMode === "track"
          ? filteredEventCards.filter(
              (card) => card.track === track && !usedCards.includes(card.id)
            )
          : filteredEventCards.filter((card) => !usedCards.includes(card.id));

      if (availableCards.length === 0) {
        if (eventMode === "track") {
          availableCards = filteredEventCards.filter(
            (card) => card.track === track
          );
        } else {
          usedCards.length = 0;
          availableCards = [...filteredEventCards];
        }
      }

      if (trackMode === "historical") {
  const historicalCard = EVENT_CARDS
    .filter((card) => String(card.year) === historicalSeasonYear)
    .sort((a, b) => a.order - b.order)[index];

  return {
    raceNumber: index + 1,
    track,
    eventCard: historicalCard?.label || "Unknown",
    isCompleted: false,
    results: [],
    snapshot: [],
  };
}

      const randomCard =
        availableCards[Math.floor(Math.random() * availableCards.length)];

      usedCards.push(randomCard.id);

      return {
        raceNumber: index + 1,
        track,
        eventCard: randomCard.label,
        isCompleted: false,
        results: [],
        snapshot: [],
      };
    });

    const newLeague: League = {
      id: createLeagueId(),
      name: leagueName || "Unnamed League",
      players,
      raceCount,
      eventMode,
      races,
      currentRaceIndex: 0,
      createdAt: new Date().toISOString(),
      expansions: enabledExpansions,
      startingUpgradesEnabled,
    };

    setLeagues((prev) => [newLeague, ...prev]);
    setSelectedLeagueId(newLeague.id);
    resetPerLeagueUiState(players.map((player) => player.id));

    setLeagueName("");
    setPlayerNames(["", ""]);
    setSelectedExpansions(["BG"]);
    setPlayerColors([getDefaultColor(0, ["BG"]), getDefaultColor(1, ["BG"])]);
    setRaceCount(5);
    setEventMode("track");
    setSelectedTracksManual([]);
setTrackMode("random");
setHistoricalSeasonYear("");
setStartingUpgradesEnabled(true);
  }

  function openLeague(leagueId: string) {
    setSelectedLeagueId(leagueId);
    setActiveView("dashboard");

    const league = leagues.find((item) => item.id === leagueId);
    if (!league) return;

    resetPerLeagueUiState(league.players.map((player) => player.id));
  }

  function deleteLeague(leagueId: string) {
    const confirmed = window.confirm("Delete this league?");
    if (!confirmed) return;

    setLeagues((prev) => prev.filter((league) => league.id !== leagueId));

    if (selectedLeagueId === leagueId) {
      setSelectedLeagueId(null);
      resetPerLeagueUiState();
    }
  }

  function completeGrandPrix() {
    if (!selectedLeague) return;

    const currentRaceEntry = selectedLeague.races[selectedLeague.currentRaceIndex];
    if (!currentRaceEntry || currentRaceEntry.isCompleted) return;

    const positions = selectedLeague.players.map((player) => ({
      playerId: player.id,
      playerName: player.name,
      position: finishingOrder[player.id] ?? 0,
    }));

    const invalidPositions = positions.filter(
      (entry) =>
        entry.position < 1 || entry.position > selectedLeague.players.length
    );

    if (invalidPositions.length > 0) {
      alert("Every player needs a valid finishing position.");
      return;
    }

    const usedPositions = positions.map((entry) => entry.position);
    const uniquePositions = new Set(usedPositions);

    if (uniquePositions.size !== usedPositions.length) {
      alert("Finishing positions must be unique.");
      return;
    }

    const sortedResults: RaceResult[] = [...positions]
      .sort((a, b) => a.position - b.position)
      .map((entry) => ({
        playerId: entry.playerId,
        position: entry.position,
        pointsAwarded: getHeatPoints(entry.position),
      }));

    const updatedPlayers = selectedLeague.players.map((player) => {
      const playerResult = sortedResults.find(
        (result) => result.playerId === player.id
      );

      const addedPoints = playerResult ? playerResult.pointsAwarded : 0;

      return {
        ...player,
        points: player.points + addedPoints,
      };
    });

    const snapshot: RaceSnapshot[] = updatedPlayers.map((player) => ({
      playerId: player.id,
      sponsors: { ...player.sponsors },
      pointsAfterRace: player.points,
    }));

    const updatedRaces = selectedLeague.races.map((race, index) => {
      if (index !== selectedLeague.currentRaceIndex) return race;

      return {
        ...race,
        isCompleted: true,
        results: sortedResults,
        snapshot,
      };
    });

    const nextRaceIndex = Math.min(
      selectedLeague.currentRaceIndex + 1,
      selectedLeague.races.length
    );

    const updatedLeague: League = {
      ...selectedLeague,
      players: updatedPlayers,
      races: updatedRaces,
      currentRaceIndex: nextRaceIndex,
    };

    updateLeague(updatedLeague);
    resetPerLeagueUiState(updatedLeague.players.map((player) => player.id));
  }

  function getSponsorTotals() {
    if (!selectedLeague) return [];

    return availableSponsors.map((sponsor) => {
      const totalAssigned = selectedLeague.players.reduce((sum, player) => {
        return sum + (player.sponsors[sponsor.id] || 0);
      }, 0);

      return {
        ...sponsor,
        totalAssigned,
        isOverLimit: totalAssigned > sponsor.maxCopies,
      };
    });
  }

  if (appScreen === "boot") {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#000",
        color: "white",
      }}
    >
      <button
        onClick={() => setAppScreen("intro")}
        style={{
          padding: "14px 28px",
          fontSize: 18,
          borderRadius: 10,
          border: "none",
          cursor: "pointer",
          background: "#16a34a",
          color: "white",
          fontWeight: 700,
        }}
      >
        Tap to Start
      </button>
    </div>
  );
}

function getAssignedUpgradeCount(upgradeNumber: number) {
  if (!selectedLeague) return 0;

  return selectedLeague.players.reduce((sum, player) => {
    return sum + (player.upgrades[upgradeNumber] || 0);
  }, 0);
}

function getOwnedUpgradeCountForView(playerId: string, upgradeNumber: number) {
  if (!selectedLeague) return 0;
  if (playerId === "all") return getAssignedUpgradeCount(upgradeNumber);

  const player = selectedLeague.players.find((p) => p.id === playerId);
  return player ? player.upgrades[upgradeNumber] || 0 : 0;
}

function getAssignedSponsorCount(sponsorId: string) {
  if (!selectedLeague) return 0;

  return selectedLeague.players.reduce((sum, player) => {
    return sum + (player.sponsors[sponsorId] || 0);
  }, 0);
}

function getOwnedSponsorCountForView(playerId: string, sponsorId: string) {
  if (!selectedLeague) return 0;
  if (playerId === "all") return getAssignedSponsorCount(sponsorId);

  const player = selectedLeague.players.find((p) => p.id === playerId);
  return player ? player.sponsors[sponsorId] || 0 : 0;
}

 if (appScreen === "intro") {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        background: "#70381ab5",
        overflow: "hidden",
      }}
    >
      <style>
        {`
          @keyframes introDrive {
            0% {
              transform: translateY(-140px);
            }
            100% {
              transform: translateY(calc(100vh + 220px));
            }
          }

          @keyframes introFadeOut {
            0% {
              opacity: 1;
            }
            100% {
              opacity: 0;
            }
          }
        `}
      </style>

      {/* stripe lanes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          animation: "introFadeOut 0.9s ease-out 5.4s forwards",
          zIndex: 1,
        }}
      >
        {INTRO_CAR_COLORS.map((color, i) => (
          <div
            key={`lane-${i}`}
            style={{
              position: "relative",
              width: `${100 / INTRO_CAR_COLORS.length}%`,
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: "-120px",
                width: "100%",
                animation: "introDrive 5.8s linear forwards",
              }}
            >
              {/* stripe attached behind the car */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: -2200,
                  width: "100%",
                  height: 2200,
                  background: color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* cars */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          animation: "introFadeOut 0.9s ease-out 5.4s forwards",
          zIndex: 2,
        }}
      >
        {INTRO_CAR_COLORS.map((color, i) => (
          <div
            key={`car-${i}`}
            style={{
              position: "absolute",
              left: `${((i + .1) * 100) / INTRO_CAR_COLORS.length}%`,
              top: "-120px",
              transform: "translateX(-50%)",
              animation: "introDrive 5.8s linear forwards",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 26,
                height: 72,
                background: color,
                borderRadius: "12px 12px 8px 8px",
                boxShadow: `0 0 14px ${color}`,
                outline:
                  color === "#000000"
                    ? "2px solid rgba(255,255,255,0.5)"
                    : "2px solid rgba(0,0,0,0.75)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 18,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 10,
                  height: 16,
                  background: "#111",
                  borderRadius: "50%",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -4,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 30,
                  height: 5,
                  background: color,
                  borderRadius: 2,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: -4,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 22,
                  height: 5,
                  background: color,
                  borderRadius: 2,
                }}
              />
              <div style={{ position: "absolute", top: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
              <div style={{ position: "absolute", top: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
              <div style={{ position: "absolute", bottom: 10, left: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
              <div style={{ position: "absolute", bottom: 10, right: -7, width: 9, height: 12, background: "#111", borderRadius: 2 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

  if (appScreen === "welcome") {
  const randomizedCars = [...WELCOME_CAR_COLORS]
    .map((color) => ({
      color,
      left: `${8 + Math.random() * 84}%`,
      delay: `${Math.random() * 4}s`,
      duration: `${4 + Math.random() * 3}s`,
      sort: Math.random(),
    }))
    .sort((a, b) => a.sort - b.sort);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        textAlign: "center",
        background:
          "linear-gradient(180deg, #0f172a 0%, #111827 45%, #1f2937 100%)",
        color: "white",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>
        {`
          @keyframes driveDown {
            0% {
              transform: translateY(-140px);
              opacity: 0;
            }
            10% {
              opacity: 1;
            }
            100% {
              transform: translateY(calc(100vh + 180px));
              opacity: 1;
            }
          }

          @keyframes titleRise {
            0% {
              opacity: 0;
              transform: translateY(20px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes softPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.03); }
            100% { transform: scale(1); }
          }
        `}
      </style>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {randomizedCars.map((car, i) => (
          <AnimatedCar
            key={i}
            color={car.color}
            left={car.left}
            delay={car.delay}
            duration={car.duration}
          />
        ))}
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: 760,
          backdropFilter: "blur(6px)",
          background: "rgba(17,24,39,0.45)",
          padding: 28,
          borderRadius: 18,
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <h1
          style={{
            fontSize: 30,
            marginBottom: 12,
            animation: "titleRise 0.9s ease-out",
          }}
        >
          Heat: Managers Championship System
        </h1>

        <p
          style={{
            maxWidth: 700,
            marginBottom: 24,
            fontSize: 18,
            lineHeight: 1.4,
            animation: "titleRise 1.2s ease-out",
          }}
        >
          Build your leagues, Win your Grand Prix's, and Manage upgrades and sponsor contracts all while
          keeping your championship alive between game nights!
        </p>

        <button
          onClick={() => setAppScreen("login")}
          style={{
            padding: "12px 24px",
            fontSize: 16,
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            animation: "titleRise 1.4s ease-out, softPulse 2.5s ease-in-out infinite",
          }}
        >
          Enter App
        </button>
      </div>
    </div>
  );
}

if (appScreen === "login") {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        background:
          "linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #334155 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "white",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        }}
      >
        <h2 style={{ marginBottom: 16 }}>Sign In</h2>

        <div style={{ marginBottom: 12 }}>
          <input
            type="email"
            placeholder="Email"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <input
            type="password"
            placeholder="Password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setAppScreen("welcome")}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              border: "1px solid #ccc",
              cursor: "pointer",
            }}
          >
            Back
          </button>

          <button
            onClick={handleLogin}
            style={{
              padding: "10px 16px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

if (appScreen !== "app") {
  return null;
}

  if (!selectedLeague) {
  return (
    <div style={{ padding: 10, maxWidth: 1000, margin: "0 auto" }}>
      <h1>League Dashboard</h1>

      <div style={{ marginBottom: 16 }}>
        <button
          onClick={() => {
            setSelectedLeagueId(null);
            setActiveView("dashboard");
            setAppHomeView("home");
            resetPerLeagueUiState();

            sessionStorage.removeItem(APP_SCREEN_KEY);
            sessionStorage.removeItem(ACTIVE_VIEW_KEY);
            sessionStorage.removeItem(SELECTED_LEAGUE_KEY);

            setAppScreen("intro");
          }}
        >
          Log Out
        </button>
      </div>
            {appHomeView === "home" && (
        <>
          <h2>Welcome</h2>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
            <button
  onClick={() => {
    setCreateLeagueStep("basics");
    setAppHomeView("create");
  }}
>
  Create League
</button>

            <button
              onClick={() => setAppHomeView("join")}
              style={{ padding: "12px 18px" }}
            >
              Join League
            </button>
          </div>

          <h3>Recent Leagues</h3>
          {leagues.length === 0 ? (
            <div>No saved leagues yet.</div>
          ) : (
            leagues.slice(0, 3).map((league) => (
              <div
                key={league.id}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong>{league.name}</strong>
                </div>
                <div>
                  Players: {league.players.length} | Races: {league.raceCount}
                </div>
                <div>Expansions: {(league.expansions ?? ["BG"]).join(", ")}</div>
                <div>
                  Progress: {league.races.filter((race) => race.isCompleted).length} /{" "}
                  {league.races.length} completed
                </div>

                <div style={{ marginTop: 10 }}>
                  <button
                    onClick={() => openLeague(league.id)}
                    style={{ marginRight: 8 }}
                  >
                    Open League
                  </button>
                  <button onClick={() => deleteLeague(league.id)}>
                    Delete League
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

 <div style={{ marginBottom: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
  <button onClick={() => setCreateLeagueStep("basics")}>Basics</button>
  <button onClick={() => setCreateLeagueStep("players")}>Players</button>
  <button onClick={() => setCreateLeagueStep("tracks")}>Tracks</button>
  <button onClick={() => setCreateLeagueStep("rules")}>Rules</button>
  <button onClick={() => setCreateLeagueStep("review")}>Review</button>
</div>

{appHomeView === "create" && (
        <>

        <div style={{ marginBottom: 16 }}>
  <button onClick={() => setAppHomeView("home")}>Back to Home</button>
</div>

<div style={{ marginBottom: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
  <button onClick={() => setCreateLeagueStep("basics")}>Basics</button>
  <button onClick={() => setCreateLeagueStep("players")}>Players</button>
  <button onClick={() => setCreateLeagueStep("tracks")}>Tracks</button>
  <button onClick={() => setCreateLeagueStep("rules")}>Rules</button>
  <button onClick={() => setCreateLeagueStep("review")}>Review</button>
</div>
          <div style={{ marginBottom: 16 }}>
            <button onClick={() => setAppHomeView("home")}>
              Back to Home
            </button>
          </div>

{createLeagueStep === "basics" && (
  <>
        <h2>Create New League</h2>

        <div style={{ marginBottom: 16 }}>
          <input
            placeholder="League Name"
            value={leagueName}
            onChange={(e) => setLeagueName(e.target.value)}
            style={{ padding: 8, width: "100%", maxWidth: 320 }}
          />
        </div>

        <h3>Enabled Expansions</h3>
        <div style={{ marginBottom: 16 }}>
          {EXPANSIONS.filter((exp) => exp !== "FUTURE").map((exp) => (
            <label key={exp} style={{ marginRight: 12 }}>
              <input
                type="checkbox"
                checked={selectedExpansions.includes(exp)}
                disabled={exp === "BG"}
                onChange={() => toggleExpansion(exp)}
              />
              {exp}
            </label>
          ))}
        </div>

        <h3>Starting Upgrade Package</h3>
<label style={{ display: "block", marginBottom: 16 }}>
  <input
    type="checkbox"
    checked={startingUpgradesEnabled}
    onChange={(e) => setStartingUpgradesEnabled(e.target.checked)}
  />
  Enable starting upgrade package
</label>
</>
)}

{createLeagueStep === "players" && (
  <>
        <div style={{ marginBottom: 16 }}>
          <strong>Available Tracks:</strong> {availableTracks.map((t) => t.name).join(", ")}
        </div>

        <h3>Players</h3>
        {playerNames.map((name, i) => (
          <div
            key={i}
            style={{
              marginBottom: 12,
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <input
              placeholder={`Player ${i + 1}`}
              value={name}
              onChange={(e) => updatePlayerName(i, e.target.value)}
              style={{ padding: 8, width: 220 }}
            />

            <select
              value={playerColors[i] || availableColors[0]?.name || "Red"}
              onChange={(e) => updatePlayerColor(i, e.target.value)}
              style={{ padding: 8 }}
            >
              {availableColors.map((color) => (
                <option key={color.name} value={color.name}>
                  {color.name} ({color.source})
                </option>
              ))}
            </select>
          </div>
        ))}

        <button onClick={addPlayerField} style={{ marginBottom: 16 }}>
          Add Player
        </button>
        </>
)}

{createLeagueStep === "tracks" && (
  <>
        <h3>Track Selection Mode</h3>
<select
  value={trackMode}
  onChange={(e) =>
    setTrackMode(e.target.value as "random" | "manual" | "historical")
  }
  style={{ padding: 8, marginBottom: 16 }}
>
  <option value="random">Random Tracks</option>
  <option value="manual">Admin Select Tracks</option>
  <option value="historical">Historical Season Template</option>
</select>

{trackMode === "historical" && (
  <div style={{ marginBottom: 16 }}>
    <strong>Select Historical Season:</strong>
    <div>
      <select
        value={historicalSeasonYear}
        onChange={(e) => {
  const year = e.target.value;
  setHistoricalSeasonYear(year);

  if (year) {
    setRaceCount(HISTORICAL_SEASONS[year].length);
  }
}}
        style={{ padding: 8, marginTop: 8 }}
      >
        {availableHistoricalYears.map((year) => (
  <option key={year} value={year}>
    {year}
  </option>
))}
      </select>
    </div>
  </div>
)}

{trackMode === "historical" && historicalSeasonYear && (
  <div style={{ marginBottom: 16 }}>
    <strong>Season Preview:</strong>
    {HISTORICAL_SEASONS[historicalSeasonYear].map((track, index) => (
      <div key={`${historicalSeasonYear}-${index}`}>
        Race {index + 1}: {track}
      </div>
    ))}
  </div>
)}

<h3>Event Selection Mode</h3>
<select
  value={eventModeType}
  onChange={(e) =>
    setEventModeType(e.target.value as "random" | "manual")
  }
  style={{ padding: 8, marginBottom: 16 }}
>
  <option value="random">Random Events</option>
  <option value="manual">Admin Select Events</option>
</select>

{trackMode === "manual" && (
  <div style={{ marginBottom: 16 }}>
    <strong>Select Tracks (Click in race order):</strong>

    {availableTracks.map((track) => {
      const index = selectedTracksManual.indexOf(track.name);

      return (
        <div key={track.name}>
          <label>
            <input
              type="checkbox"
              checked={index !== -1}
              onChange={() => {
                setSelectedTracksManual((prev) => {
                  if (prev.includes(track.name)) {
                    return prev.filter((t) => t !== track.name);
                  } else {
                    return [...prev, track.name];
                  }
                });
              }}
            />
            {track.name}
            {index !== -1 && (
              <span style={{ marginLeft: 8 }}>
                → Race {index + 1}
              </span>
            )}
          </label>
        </div>
      );
    })}
  </div>
)}

{eventModeType === "manual" && (
  <div style={{ marginBottom: 16 }}>
    <strong>Select Events (Click in race order):</strong>

    {availableEventCards.map((card) => {
      const index = selectedEventsManual.indexOf(card.id);

      return (
        <div key={card.id}>
          <label>
            <input
              type="checkbox"
              checked={index !== -1}
              onChange={() => {
                setSelectedEventsManual((prev) =>
                  prev.includes(card.id)
                    ? prev.filter((id) => id !== card.id)
                    : [...prev, card.id]
                );
              }}
            />
            {card.label} ({card.track})
            {index !== -1 && (
              <span style={{ marginLeft: 8 }}>
                → Race {index + 1}
              </span>
            )}
          </label>
        </div>
      );
    })}
  </div>
)}

        <h3>Number of Races (3–10)</h3>
        <input
          type="number"
          min={3}
          max={10}
          value={raceCount}
          onChange={(e) => setRaceCount(Number(e.target.value))}
          style={{ padding: 8, width: 100, marginBottom: 16 }}
        />

        <h3>Event Mode</h3>
        <select
          value={eventMode}
          onChange={(e) => setEventMode(e.target.value as "track" | "global")}
          style={{ padding: 8, marginBottom: 16 }}
        >
          <option value="track">Track-Matched</option>
          <option value="global">Global Random</option>
        </select>
        </>
)}

{createLeagueStep === "rules" && (
  <>
    <h2>League Rules</h2>
    <p>This is where we’ll add legends, race counts up to 20, season controls, and more admin options.</p>
  </>
)}

{createLeagueStep === "review" && (
  <>
    <h2>Review and Create</h2>

    <div style={{ marginBottom: 12 }}>
      <strong>League Name:</strong> {leagueName || "Unnamed League"}
    </div>

    <div style={{ marginBottom: 12 }}>
      <strong>Players Entered:</strong> {playerNames.filter((name) => name.trim() !== "").length}
    </div>

    <div style={{ marginBottom: 12 }}>
      <strong>Race Count:</strong> {raceCount}
    </div>

    <div style={{ marginBottom: 12 }}>
      <strong>Expansions:</strong> {selectedExpansions.join(", ")}
    </div>

    <div style={{ marginBottom: 32 }}>
      <button onClick={createLeague}>Create League</button>
    </div>
  </>
)}

        <div style={{ marginBottom: 32 }}>
          <button onClick={createLeague}>Create League</button>
        </div>
                </>
      )}

            {appHomeView === "join" && (
        <>
          <div style={{ marginBottom: 16 }}>
            <button onClick={() => setAppHomeView("home")}>
              Back to Home
            </button>
          </div>

          <h2>Join League</h2>
          <p>This page will let players join a league with their own profile later.</p>
        </>
      )}

        <h2>Saved Leagues</h2>
        {leagues.length === 0 ? (
          <div>No saved leagues yet.</div>
        ) : (
          leagues.map((league) => (
            <div
              key={league.id}
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
              }}
            >
              <div>
                <strong>{league.name}</strong>
              </div>
              <div>
                Players: {league.players.length} | Races: {league.raceCount}
              </div>
              <div>Expansions: {(league.expansions ?? ["BG"]).join(", ")}</div>
              <div>
                Progress: {league.races.filter((race) => race.isCompleted).length} /{" "}
                {league.races.length} completed
              </div>

              <div style={{ marginTop: 10 }}>
                <button
                  onClick={() => openLeague(league.id)}
                  style={{ marginRight: 8 }}
                >
                  Open League
                </button>
                <button onClick={() => deleteLeague(league.id)}>
                  Delete League
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  return (
  <div style={{ padding: 20, maxWidth: 1000, margin: "0 auto" }}>
    <button
      onClick={() => {
        setSelectedLeagueId(null);
        setActiveView("dashboard");
        resetPerLeagueUiState();
      }}
      style={{ marginBottom: 16 }}
    >
      Back to Leagues
    </button>

    <button
  onClick={() => {
    setSelectedLeagueId(null);
    setActiveView("dashboard");
    setAppHomeView("home");
    resetPerLeagueUiState();

    sessionStorage.removeItem(APP_SCREEN_KEY);
    sessionStorage.removeItem(ACTIVE_VIEW_KEY);
    sessionStorage.removeItem(SELECTED_LEAGUE_KEY);

    setAppScreen("intro");
  }}
  style={{ marginBottom: 16, marginLeft: 8 }}
>
  Log Out
</button>

    <h1>{selectedLeague.name}</h1>

    <div style={{ marginBottom: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button onClick={() => setActiveView("dashboard")}>Dashboard</button>
      <button onClick={() => setActiveView("schedule")}>Schedule</button>
      <button onClick={() => setActiveView("sponsors")}>Sponsors</button>
      <button onClick={() => setActiveView("upgrades")}>Upgrades</button>
      <button onClick={() => setActiveView("cards")}>Cards</button>
      <button onClick={() => setActiveView("history")}>History</button>
    </div>

    {activeView === "dashboard" && (
      <>
        <div style={{ marginBottom: 12 }}>
          <strong>Enabled Expansions:</strong>{" "}
          {(selectedLeague.expansions ?? ["BG"]).join(", ")}
        </div>

        <button
          onClick={() => setIsEditingLeague((prev) => !prev)}
          style={{ marginBottom: 12 }}
        >
          {isEditingLeague ? "Close Settings" : "Edit League Settings"}
        </button>

        {isEditingLeague && (
          <div
            style={{
              border: "1px solid #ccc",
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <strong>Edit Expansions</strong>

            {EXPANSIONS.filter((exp) => exp !== "FUTURE").map((exp) => (
              <div key={exp}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedLeague.expansions.includes(exp)}
                    disabled={exp === "BG"}
                    onChange={() => {
                      if (!selectedLeague) return;

                      const current = selectedLeague.expansions;

                      const updated = current.includes(exp)
                        ? current.filter((e) => e !== exp)
                        : [...current, exp];

                      const safe: ExpansionCode[] = updated.includes("BG")
                        ? (updated as ExpansionCode[])
                        : (["BG", ...updated] as ExpansionCode[]);

                      updateLeague({
                        ...selectedLeague,
                        expansions: safe,
                      });
                    }}
                  />
                  {exp}
                </label>
              </div>
            ))}
          </div>
        )}

        <h2>Standings</h2>
        {[...selectedLeague.players]
          .sort((a, b) => b.points - a.points)
          .map((player) => (
            <div key={player.id}>
              {player.name} ({player.color} - {player.colorSource}) — {player.points} pts
            </div>
          ))}

        <h3>Event Mode: {selectedLeague.eventMode}</h3>

        <h2 style={{ marginTop: 24 }}>Current Grand Prix</h2>
        {currentRace ? (
          <div
            style={{
              border: "1px solid #ccc",
              borderRadius: 8,
              padding: 12,
              marginBottom: 20,
            }}
          >
            <div>
              <strong>
                Race {currentRace.raceNumber}: {currentRace.track}
              </strong>
            </div>
            <div>Event Card: {currentRace.eventCard}</div>

            <h3 style={{ marginTop: 16 }}>Finishing Order</h3>
            {selectedLeague.players.map((player) => (
              <div key={player.id} style={{ marginBottom: 8 }}>
                <label>
                  {player.name} ({player.color})
                  <input
                    type="number"
                    min={1}
                    max={selectedLeague.players.length}
                    value={finishingOrder[player.id] || ""}
                    onChange={(e) =>
                      updateFinishingPosition(player.id, Number(e.target.value))
                    }
                    style={{ marginLeft: 10, width: 70 }}
                  />
                </label>
              </div>
            ))}

            <button onClick={completeGrandPrix}>Complete Grand Prix</button>
          </div>
        ) : (
          <div>Season complete. No remaining races.</div>
        )}
      </>
    )}

    {activeView === "schedule" && (
      <>
        <h2>Race Calendar</h2>
        {selectedLeague.races.map((race) => (
          <div key={race.raceNumber}>
            Race {race.raceNumber}: {race.track} — {race.eventCard}{" "}
            {race.isCompleted ? "✅ Completed" : ""}
          </div>
        ))}
      </>
    )}

    {activeView === "sponsors" && (
      <>
        <h2 style={{ marginTop: 24 }}>Sponsors</h2>
        {selectedLeague.players.map((player) => {
          const selectedSponsorId = selectedSponsorByPlayer[player.id] || "";
          const selectedQty = selectedSponsorQtyByPlayer[player.id] ?? 0;

          return (
            <div
              key={player.id}
              style={{
                marginBottom: 20,
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <strong>
                {player.name} ({player.color})
              </strong>

              <div style={{ marginTop: 12, marginBottom: 12 }}>
                <select
                  value={selectedSponsorId}
                  onChange={(e) => setSelectedSponsor(player.id, e.target.value)}
                  style={{ marginRight: 8, padding: 6 }}
                >
                  <option value="">Sponsor Contracts</option>
                  {availableSponsors.map((sponsor) => (
                    <option key={sponsor.id} value={sponsor.id}>
                      {sponsor.name}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={0}
                  value={selectedQty}
                  onChange={(e) =>
                    setSelectedSponsorQty(player.id, Number(e.target.value))
                  }
                  style={{ width: 70, marginRight: 8, padding: 6 }}
                />

                <button onClick={() => applySelectedSponsor(player.id)}>
                  Add / Update Sponsor
                </button>
              </div>

              <div>
                <strong>Current Sponsor Holdings</strong>
                {availableSponsors.filter(
                  (sponsor) => (player.sponsors[sponsor.id] || 0) > 0
                ).length === 0 ? (
                  <div>No sponsors assigned yet.</div>
                ) : (
                  availableSponsors
                    .filter((sponsor) => (player.sponsors[sponsor.id] || 0) > 0)
                    .map((sponsor) => (
                      <div key={sponsor.id} style={{ marginBottom: 6 }}>
                        {sponsor.name} — {player.sponsors[sponsor.id]} copy/copies
                        <button
                          style={{ marginLeft: 10 }}
                          onClick={() => updateSponsor(player.id, sponsor.id, 0)}
                        >
                          Remove
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          );
        })}

        <h2>Sponsor Validation</h2>
        {getSponsorTotals().map((sponsor) => (
          <div key={sponsor.id}>
            {sponsor.name}: {sponsor.totalAssigned} / {sponsor.maxCopies}{" "}
            {sponsor.isOverLimit ? "⚠️ ERROR" : "✅"}
          </div>
        ))}
      </>
    )}

    {activeView === "upgrades" && (
      <>
        <h2 style={{ marginTop: 24 }}>Upgrade Catalogue</h2>
        <div>
          Starting Package:{" "}
          {selectedLeague.startingUpgradesEnabled ? "Enabled" : "Disabled"}
        </div>

        <h2 style={{ marginTop: 24 }}>Player Upgrades</h2>
        {selectedLeague.players.map((player) => {
          const selectedUpgradeNumber = selectedUpgradeByPlayer[player.id] || "";

          const heldUpgradeEntries = Object.entries(player.upgrades)
            .map(([number, count]) => ({
              number: Number(number),
              count,
              card: availableUpgrades.find(
                (upgrade) => upgrade.number === Number(number)
              ),
            }))
            .filter((entry) => entry.card);

          return (
            <div
              key={player.id}
              style={{
                marginBottom: 20,
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 12,
              }}
            >
              <strong>
                {player.name} ({player.color})
              </strong>

              {player.startingUpgrades && (
                <div style={{ marginTop: 6, marginBottom: 10 }}>
                  <strong>Starting Package:</strong>{" "}
                  {[
                    player.startingUpgrades.heat && "Heat",
                    player.startingUpgrades.fiveSpeed && "5 Speed",
                    player.startingUpgrades.zeroSpeed && "0 Speed",
                  ]
                    .filter(Boolean)
                    .join(", ") || "None"}
                </div>
              )}

              <div style={{ marginBottom: 10 }}>
                {player.startingUpgrades.heat && (
                  <button
                    style={{ marginRight: 6 }}
                    onClick={() => toggleStartingUpgrade(player.id, "heat")}
                  >
                    Remove Heat
                  </button>
                )}
                {player.startingUpgrades.fiveSpeed && (
                  <button
                    style={{ marginRight: 6 }}
                    onClick={() => toggleStartingUpgrade(player.id, "fiveSpeed")}
                  >
                    Remove 5 Speed
                  </button>
                )}
                {player.startingUpgrades.zeroSpeed && (
                  <button
                    style={{ marginRight: 6 }}
                    onClick={() => toggleStartingUpgrade(player.id, "zeroSpeed")}
                  >
                    Remove 0 Speed
                  </button>
                )}
              </div>

              <div style={{ marginTop: 12, marginBottom: 12 }}>
                <select
                  value={selectedUpgradeNumber}
                  onChange={(e) => setSelectedUpgrade(player.id, e.target.value)}
                  style={{ marginRight: 8, padding: 6 }}
                >
                  <option value="">Choose Upgrade</option>
                  {availableUpgrades.map((upgrade) => (
                    <option key={upgrade.number} value={String(upgrade.number)}>
                      #{upgrade.number} — {upgrade.name}
                      {upgrade.speed ? ` (${upgrade.speed})` : ""}
                    </option>
                  ))}
                </select>

                <button onClick={() => addUpgradeToPlayer(player.id)}>
                  Add Upgrade
                </button>
              </div>

              <div>
                <strong>Current Upgrades</strong>
                {heldUpgradeEntries.length === 0 ? (
                  <div>No upgrades assigned yet.</div>
                ) : (
                  heldUpgradeEntries.map((entry) => (
                    <div key={entry.number} style={{ marginBottom: 6 }}>
                      <div style={{
  border: "1px solid #888",
  borderRadius: 6,
  padding: 8,
  marginBottom: 6,
  background: "#f9f9f9"
}}>
  <strong>#{entry.number} — {entry.card?.name}</strong>

  <div>Speed: {entry.card?.speed ?? "—"}</div>

  <div style={{ fontSize: 12, marginTop: 4 }}>
    {entry.card?.abilities.join(", ") || "No abilities"}
  </div>

  <div style={{ marginTop: 4 }}>
    Copies: {entry.count}
  </div>

  <button
    style={{ marginTop: 6 }}
    onClick={() => removeUpgradeFromPlayer(player.id, entry.number)}
  >
    Remove
  </button>
</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}

        <h2 style={{ marginTop: 24 }}>Upgrade Validation</h2>
        {getUpgradeTotals()
          .filter((upgrade) => upgrade.totalAssigned > 0)
          .map((upgrade) => (
            <div
              key={upgrade.number}
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 10,
                marginBottom: 8,
              }}
            >
              <div>
                <strong>
                  #{upgrade.number} — {upgrade.name}
                </strong>
              </div>

              <div>
                Total assigned: {upgrade.totalAssigned} / {upgrade.copies}{" "}
                {upgrade.isOverLimit ? "⚠️ ERROR" : "✅"}
              </div>

              <div style={{ marginTop: 6 }}>
                {upgrade.holders.map((holder) => (
                  <div key={`${upgrade.number}-${holder.playerName}`}>
                    {holder.playerName}: {holder.count}
                  </div>
                ))}
              </div>
            </div>
          ))}

        {availableUpgrades.map((card) => (
          <div
            key={card.number}
            style={{
              border: "1px solid #ccc",
              borderRadius: 8,
              padding: 10,
              marginBottom: 8,
            }}
          >
            <strong>
              #{card.number} — {card.name}
            </strong>
            <div>Expansion: {card.expansion}</div>
            <div>Category: {card.category}</div>
            <div>Speed: {card.speed ?? "None"}</div>
            <div>
              Abilities: {card.abilities.length > 0 ? card.abilities.join(", ") : "None"}
            </div>
            <div>Copies in game: {card.copies}</div>
          </div>
        ))}
      </>
    )}

    {activeView === "cards" && (
  <>
    <h2 style={{ marginTop: 24 }}>Cards Table</h2>

    <div style={{ marginBottom: 16 }}>
      <label>
        <strong>Viewing Inventory For: </strong>
        <select
          value={cardsViewPlayerId}
          onChange={(e) => setCardsViewPlayerId(e.target.value)}
          style={{ marginLeft: 8, padding: 6 }}
        >
          <option value="all">All Players / League Totals</option>
          {selectedLeague.players.map((player) => (
            <option key={player.id} value={player.id}>
              {player.name}
            </option>
          ))}
        </select>
      </label>
    </div>

    <h3>Upgrade Cards</h3>
    <div style={{ overflowX: "auto", marginBottom: 24 }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 1000,
        }}
      >
        <thead>
          <tr>
            <th style={tableHeaderStyle}>Image</th>
            <th style={tableHeaderStyle}>#</th>
            <th style={tableHeaderStyle}>Name</th>
            <th style={tableHeaderStyle}>Expansion</th>
            <th style={tableHeaderStyle}>Category</th>
            <th style={tableHeaderStyle}>Speed</th>
            <th style={tableHeaderStyle}>Owned</th>
            <th style={tableHeaderStyle}>Assigned</th>
            <th style={tableHeaderStyle}>Copies In Game</th>
            <th style={tableHeaderStyle}>Remaining</th>
          </tr>
        </thead>
        <tbody>
          {availableUpgrades.map((card) => {
            const assigned = getAssignedUpgradeCount(card.number);
            const owned = getOwnedUpgradeCountForView(cardsViewPlayerId, card.number);
            const remaining = Math.max(0, card.copies - assigned);

            return (
              <tr key={card.number}>
                <td style={tableCellStyle}>
                  {card.image ? (
                    <img
                      src={card.image}
                      alt={card.name}
                      style={{ width: 70, borderRadius: 6 }}
                    />
                  ) : (
                    <span>No image</span>
                  )}
                </td>
                <td style={tableCellStyle}>{card.number}</td>
                <td style={tableCellStyle}>{card.name}</td>
                <td style={tableCellStyle}>{card.expansion}</td>
                <td style={tableCellStyle}>{card.category}</td>
                <td style={tableCellStyle}>{card.speed ?? "None"}</td>
                <td style={tableCellStyle}>{owned}</td>
                <td style={tableCellStyle}>{assigned}</td>
                <td style={tableCellStyle}>{card.copies}</td>
                <td style={tableCellStyle}>{remaining}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    <h3>Sponsor Cards</h3>
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 900,
        }}
      >
        <thead>
          <tr>
            <th style={tableHeaderStyle}>Image</th>
            <th style={tableHeaderStyle}>Name</th>
            <th style={tableHeaderStyle}>Expansion</th>
            <th style={tableHeaderStyle}>Owned</th>
            <th style={tableHeaderStyle}>Assigned</th>
            <th style={tableHeaderStyle}>Copies In Game</th>
            <th style={tableHeaderStyle}>Remaining</th>
          </tr>
        </thead>
        <tbody>
          {availableSponsors.map((sponsor) => {
            const assigned = getAssignedSponsorCount(sponsor.id);
            const owned = getOwnedSponsorCountForView(cardsViewPlayerId, sponsor.id);
            const remaining = Math.max(0, sponsor.maxCopies - assigned);

            return (
              <tr key={sponsor.id}>
                <td style={tableCellStyle}>
                  {sponsor.image ? (
                    <img
                      src={sponsor.image}
                      alt={sponsor.name}
                      style={{ width: 100, borderRadius: 6 }}
                    />
                  ) : (
                    <span>No image</span>
                  )}
                </td>
                <td style={tableCellStyle}>{sponsor.name}</td>
                <td style={tableCellStyle}>{sponsor.expansion}</td>
                <td style={tableCellStyle}>{owned}</td>
                <td style={tableCellStyle}>{assigned}</td>
                <td style={tableCellStyle}>{sponsor.maxCopies}</td>
                <td style={tableCellStyle}>{remaining}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </>
)}

    {activeView === "history" && (
      <>
        <h2 style={{ marginTop: 24 }}>Completed Grand Prix History</h2>
        {selectedLeague.races.filter((race) => race.isCompleted).length === 0 ? (
          <div>No Grand Prix completed yet.</div>
        ) : (
          selectedLeague.races
            .filter((race) => race.isCompleted)
            .map((race) => (
              <div
                key={race.raceNumber}
                style={{
                  border: "1px solid #ccc",
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong>
                    Race {race.raceNumber}: {race.track} — {race.eventCard}
                  </strong>
                </div>

                <div style={{ marginTop: 8 }}>
                  {race.results.map((result) => {
                    const player = selectedLeague.players.find(
                      (p) => p.id === result.playerId
                    );

                    return (
                      <div key={result.playerId}>
                        P{result.position} — {player?.name} —{" "}
                        {result.pointsAwarded} pts
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
        )}
      </>
    )}
  </div>
  );
}