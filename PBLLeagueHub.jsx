import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Menu, X, Trophy, Users, Calendar, Clock, BookOpen, Search, ChevronDown, ChevronRight,
  Copy, Check, ExternalLink, Crown, Flag, Palette, Mic, Globe, ArrowUp, ArrowDown,
  ArrowUpDown, MapPin, Server, Wifi, Gamepad2, UserCheck, Gavel, MessageCircle,
  Target, Activity, Tv, Flame, ArrowUpRight, Award,
  Pencil, Trash2, Plus, LogIn, LogOut, Lock, Download, RotateCcw, ShieldCheck, Briefcase, KeyRound, UserPlus, Save, LayoutDashboard,
} from "lucide-react";

/* ============================================================================
 * LEAGUE_CONFIG
 * ----------------------------------------------------------------------------
 * Everything the UI renders comes from this one object. To go live, replace the
 * placeholder data below (keep the same field names) and leave the components
 * untouched.
 *
 *  - robloxUserId : numeric Roblox user ID (used for headshot thumbnails).
 *                   Placeholder IDs are fake; if a thumbnail can't load the UI
 *                   falls back to a stylised initials avatar automatically.
 *  - teams[].id   : lowercase key used by schedule[].home / .away and
 *                   statLeaders[].teamId.
 *  - schedule[]   : status = "final" | "live" | "upcoming".
 *  - asOfDate     : "today" for the schedule labels (YYYY-MM-DD).
 * ========================================================================== */
const LEAGUE_CONFIG = {
  leagueName: "Practical Basketball League",
  leagueShortName: "PBL",
  leagueTagline: "Sixteen teams. One floor.",
  leagueBlurb:
    "The competitive league for Practical Basketball on Roblox, played in Indonesia. Sixteen franchises play in four groups, the top two from each group reach a knockout bracket, and featured games stream live on PBL TV.",
  seasonLabel: "Season 1",
  seasonPhase: "Regular Season",
  asOfDate: "2026-11-20",
  // 16 teams in 4 groups (A–D). The top `qualifiersPerGroup` teams of each group reach the
  // knockout bracket (quarterfinals -> semifinals -> final).
  groups: ["A", "B", "C", "D"],
  qualifiersPerGroup: 2,
  discordInviteUrl: "https://discord.gg/your-invite",
  robloxGroupUrl: "https://www.roblox.com/communities/0000000/PBL",
  // --- League Portal (demo auth) -------------------------------------------
  // Client-side only: PINs live in the page source, so treat this as a demo gate, not security.
  // Franchise Owner PINs are the per-team `ownerPin` fields below (Commissioner can reassign them).
  commissionerPin: "9999",
  rosterMax: 8, // max players per franchise (enforced when signing players)
  recruitmentStatuses: ["Open Tryouts", "Roster Locked"],

  // Role colours used for staff pills (department -> hex)
  departmentColors: {
    Commissioners: "#E5B567",
    Referees: "#8EC5F5",
    "Media & GFX": "#E58FA3",
    Streamers: "#8FD3B0",
    "Franchise Owners": "#F2994A",
  },

  /* ------------------------------------------------------------------ STAFF */
  staff: [
    { id: "st-01", robloxUsername: "CommishKaelan", displayName: "Kaelan", robloxUserId: 3184726509, discordTag: "kaelan.commish", role: "League Commissioner", department: "Commissioners", region: "WIB · UTC+7", bio: "Founded PBL. Runs season operations, expansion and league rules." },
    { id: "st-02", robloxUsername: "DeputyDimas", displayName: "Dimas", robloxUserId: 2750194836, discordTag: "dimas.deputy", role: "Deputy Commissioner", department: "Commissioners", region: "WIB · UTC+7", bio: "Runs the draft, trades and free agency. Rules on roster and eligibility disputes." },
    { id: "st-03", robloxUsername: "OpsOfficerLarasati", displayName: "Larasati", robloxUserId: 4096127385, discordTag: "laras.ops", role: "Director of Operations", department: "Commissioners", region: "WITA · UTC+8", bio: "Builds the schedule, books server hosts and keeps game nights on time." },
    { id: "st-04", robloxUsername: "HeadRefBimaWhistle", displayName: "Bima", robloxUserId: 1936482057, discordTag: "bima.whistle", role: "Head Referee", department: "Referees", region: "WIB · UTC+7", bio: "Trains and grades every referee. Rules on protests and rule interpretations." },
    { id: "st-05", robloxUsername: "ZebraZaki", displayName: "Zaki", robloxUserId: 3620518472, discordTag: "zaki.zebra", role: "Senior Referee", department: "Referees", region: "WIB · UTC+7", bio: "200+ games on the whistle. Officiates the primetime matchups." },
    { id: "st-06", robloxUsername: "CallItClean_Nadia", displayName: "Nadia", robloxUserId: 2271059834, discordTag: "nadia.calls", role: "Referee", department: "Referees", region: "WITA · UTC+8", bio: "Referee in WITA. Keeps calls short and explains them to captains." },
    { id: "st-07", robloxUsername: "FoulOrNotFarrel", displayName: "Farrel", robloxUserId: 4418203761, discordTag: "farrel.refs", role: "Referee", department: "Referees", region: "WIT · UTC+9", bio: "Covers late-night and eastern-region games. Handles ping and disconnect rulings." },
    { id: "st-08", robloxUsername: "BaselineBaskara", displayName: "Baskara", robloxUserId: 1583907246, discordTag: "baskara.baseline", role: "Referee", department: "Referees", region: "WIB · UTC+7", bio: "Referee focused on shot-clock enforcement and out-of-bounds review." },
    { id: "st-09", robloxUsername: "PixelPressPrisha", displayName: "Prisha", robloxUserId: 3907125648, discordTag: "prisha.pixel", role: "Head of Media", department: "Media & GFX", region: "WIB · UTC+7", bio: "Sets the league brand, announcements and weekly content calendar." },
    { id: "st-10", robloxUsername: "VectorVandalVito", displayName: "Vito", robloxUserId: 2084716395, discordTag: "vito.vector", role: "Lead GFX Designer", department: "Media & GFX", region: "WIB · UTC+7", bio: "Designs team crests, scorebugs and broadcast graphics." },
    { id: "st-11", robloxUsername: "MotionMaverickMira", displayName: "Mira", robloxUserId: 4731850926, discordTag: "mira.motion", role: "Motion Designer", department: "Media & GFX", region: "WITA · UTC+8", bio: "Animates intros, player cards and highlight packages." },
    { id: "st-12", robloxUsername: "ClipCutterCahya", displayName: "Cahya", robloxUserId: 1295063784, discordTag: "cahya.clips", role: "Social Media Manager", department: "Media & GFX", region: "WIB · UTC+7", bio: "Cuts highlights after the final buzzer and runs the league socials." },
    { id: "st-13", robloxUsername: "CourtsideCaster_Ravi", displayName: "Ravi", robloxUserId: 3358190472, discordTag: "ravi.live", role: "Lead Broadcaster", department: "Streamers", region: "WIB · UTC+7", bio: "Calls the Game of the Week and hosts the weekly power rankings." },
    { id: "st-14", robloxUsername: "PlayByPlayPutri", displayName: "Putri", robloxUserId: 2619407835, discordTag: "putri.pbp", role: "Play-by-Play Commentator", department: "Streamers", region: "WIB · UTC+7", bio: "Play-by-play commentator who knows league history." },
    { id: "st-15", robloxUsername: "ColorCommentaryCandra", displayName: "Candra", robloxUserId: 4175286093, discordTag: "candra.color", role: "Color Analyst", department: "Streamers", region: "WITA · UTC+8", bio: "Breaks down plays and matchups. Former team captain." },
    { id: "st-16", robloxUsername: "StreamDeckSabrina", displayName: "Sabrina", robloxUserId: 1847350629, discordTag: "sabrina.deck", role: "Stream Producer", department: "Streamers", region: "WIB · UTC+7", bio: "Runs the control room: scenes, replays, overlays and live cues." },
  ],

  /* ------------------------------------------------------------------ TEAMS */
  // Extra per-team fields: owner, ownerDiscord, ownerUserId, ownerPin (4 digits, unique),
  // motto, recruitment ("Open Tryouts" | "Roster Locked").
  teams: [
    // ---- Group A: jkt, mdn, ygy, bjm · Group B: sby, plm, smg, kdi · Group C: bdg, bal, pnk, mlg · Group D: mks, mnd, pdg, bgr
    { id: "jkt", name: "Jakarta Garuda", abbreviation: "JKT", group: "A", primaryColor: "#e11d48", wins: 5, losses: 1, pointsFor: 506, pointsAgainst: 445, streak: "W3", gm: "RafiTheArchitect", owner: "RafiTheArchitect", ownerDiscord: "rafi.architect", ownerUserId: 2918374650, ownerPin: "1001", motto: "Hunt the banner. Own the paint.", recruitment: "Roster Locked",
      roster: [
        { username: "xVortexHoops", position: "PG", number: 1, role: "Captain" },
        { username: "KurokoHandles", position: "SG", number: 7, role: "Starter" },
        { username: "NaufalSplash3", position: "SF", number: 23, role: "Starter" },
        { username: "BigBenBoards", position: "PF", number: 34, role: "Starter" },
        { username: "RimProtectorRizky", position: "C", number: 50, role: "Starter" },
        { username: "ClutchGene_", position: "PG", number: 12, role: "Sixth Man" },
        { username: "GlassCleanerGio", position: "PF", number: 44, role: "Bench" },
      ] },
    { id: "bdg", name: "Bandung Blaze", abbreviation: "BDG", group: "C", primaryColor: "#ec4899", wins: 4, losses: 2, pointsFor: 478, pointsAgainst: 464, streak: "L1", gm: "BlazeBossBagas", owner: "BlazeBossBagas", ownerDiscord: "bagas.blaze", ownerUserId: 3481920567, ownerPin: "1002", motto: "Burn bright, never fade.", recruitment: "Open Tryouts",
      roster: [
        { username: "FlameThrowerFajar", position: "PG", number: 4, role: "Captain" },
        { username: "IgnitedIvan", position: "SG", number: 10, role: "Starter" },
        { username: "CinderCutterCakra", position: "SF", number: 27, role: "Starter" },
        { username: "InfernoInsideIlyas", position: "PF", number: 38, role: "Starter" },
        { username: "EmberEnforcerEko", position: "C", number: 56, role: "Starter" },
        { username: "SparkPlugSabda", position: "PG", number: 14, role: "Sixth Man" },
        { username: "AshenAimAris", position: "SG", number: 31, role: "Bench" },
      ] },
    { id: "mdn", name: "Medan Monarchs", abbreviation: "MDN", group: "A", primaryColor: "#cbd5e1", wins: 2, losses: 4, pointsFor: 462, pointsAgainst: 486, streak: "W1", gm: "KingMedanKevin", owner: "KingMedanKevin", ownerDiscord: "kevin.monarch", ownerUserId: 1750938462, ownerPin: "1003", motto: "Long live the crown.", recruitment: "Open Tryouts",
      roster: [
        { username: "CrownedCrossoverCleo", position: "PG", number: 9, role: "Captain" },
        { username: "RoyalFlushRaka", position: "SG", number: 15, role: "Starter" },
        { username: "ScepterSwishSam", position: "SF", number: 26, role: "Starter" },
        { username: "ThroneBoardsTama", position: "PF", number: 37, role: "Starter" },
        { username: "FortressFaiz", position: "C", number: 51, role: "Starter" },
        { username: "KnightMovesKaito", position: "SG", number: 3, role: "Sixth Man" },
        { username: "JesterJumperJoe", position: "PF", number: 43, role: "Bench" },
      ] },
    { id: "plm", name: "Palembang Phantoms", abbreviation: "PLM", group: "B", primaryColor: "#14b8a6", wins: 3, losses: 3, pointsFor: 470, pointsAgainst: 464, streak: "L1", gm: "SriwijayaStrategist", owner: "SriwijayaStrategist", ownerDiscord: "sri.strategy", ownerUserId: 4023158796, ownerPin: "1004", motto: "Haunt every possession.", recruitment: "Open Tryouts",
      roster: [
        { username: "GhostHandsGani", position: "PG", number: 11, role: "Captain" },
        { username: "PhantomPullupPaul", position: "SG", number: 6, role: "Starter" },
        { username: "SpecterSwingmanSyam", position: "SF", number: 21, role: "Starter" },
        { username: "ApparitionAlley", position: "PF", number: 30, role: "Starter" },
        { username: "WraithWallWahid", position: "C", number: 53, role: "Starter" },
        { username: "ShadowStepSeth", position: "PG", number: 1, role: "Sixth Man" },
        { username: "SpiritSplashSabil", position: "SG", number: 29, role: "Bench" },
      ] },
    { id: "bgr", name: "Bogor Hornets", abbreviation: "BGR", group: "D", primaryColor: "#facc15", wins: 2, losses: 4, pointsFor: 450, pointsAgainst: 471, streak: "L4", gm: "StingerStaffZidan", owner: "StingerStaffZidan", ownerDiscord: "zidan.sting", ownerUserId: 2637481905, ownerPin: "1005", motto: "Small team, big sting.", recruitment: "Open Tryouts",
      roster: [
        { username: "BuzzerBeaterBrian", position: "PG", number: 8, role: "Captain" },
        { username: "StingStrokeSultan", position: "SG", number: 12, role: "Starter" },
        { username: "SwarmSwingmanSenna", position: "SF", number: 20, role: "Starter" },
        { username: "HiveHeavyHendra", position: "PF", number: 42, role: "Starter" },
        { username: "PollenPostPandu", position: "C", number: 57, role: "Starter" },
        { username: "DroneDribbleDion", position: "PG", number: 3, role: "Sixth Man" },
        { username: "WaspWingWildan", position: "SF", number: 16, role: "Bench" },
      ] },
    { id: "sby", name: "Surabaya Vipers", abbreviation: "SBY", group: "B", primaryColor: "#22c55e", wins: 5, losses: 1, pointsFor: 498, pointsAgainst: 450, streak: "W4", gm: "ViperCommanderDhika", owner: "ViperCommanderDhika", ownerDiscord: "dhika.viper", ownerUserId: 3195027648, ownerPin: "1006", motto: "Strike first, strike clean.", recruitment: "Roster Locked",
      roster: [
        { username: "SnakeEyesSteph", position: "PG", number: 3, role: "Captain" },
        { username: "ColdBloodedKlay", position: "SG", number: 11, role: "Starter" },
        { username: "VenomVince_", position: "SF", number: 15, role: "Starter" },
        { username: "PostUpPoseidon", position: "PF", number: 32, role: "Starter" },
        { username: "ConstrictorCenter", position: "C", number: 21, role: "Starter" },
        { username: "HandleGodHaikal", position: "PG", number: 5, role: "Sixth Man" },
        { username: "LockdownLeo", position: "SF", number: 9, role: "Bench" },
      ] },
    { id: "bal", name: "Bali Typhoons", abbreviation: "BAL", group: "C", primaryColor: "#0ea5e9", wins: 4, losses: 2, pointsFor: 484, pointsAgainst: 462, streak: "W2", gm: "TyphoonTheGM", owner: "TyphoonTheGM", ownerDiscord: "typhoon.gm", ownerUserId: 1864520739, ownerPin: "1007", motto: "Ride the wave to the finals.", recruitment: "Roster Locked",
      roster: [
        { username: "DimeDropper99", position: "PG", number: 10, role: "Captain" },
        { username: "SurfsUpSharpshooter", position: "SG", number: 14, role: "Starter" },
        { username: "DunkOnYouDewa", position: "SF", number: 24, role: "Starter" },
        { username: "TsunamiTito", position: "PF", number: 33, role: "Starter" },
        { username: "IslandBigmanIdris", position: "C", number: 45, role: "Starter" },
        { username: "SplashBrotherSeno", position: "SG", number: 2, role: "Sixth Man" },
        { username: "HurricaneHandsHafiz", position: "PF", number: 41, role: "Bench" },
      ] },
    { id: "mks", name: "Makassar Mavericks", abbreviation: "MKS", group: "D", primaryColor: "#f59e0b", wins: 4, losses: 2, pointsFor: 488, pointsAgainst: 468, streak: "W2", gm: "MakassarMogulAndi", owner: "MakassarMogulAndi", ownerDiscord: "andi.mogul", ownerUserId: 4310729586, ownerPin: "1008", motto: "Sail fast, shoot straight.", recruitment: "Open Tryouts",
      roster: [
        { username: "PhinisiPlaymaker", position: "PG", number: 6, role: "Captain" },
        { username: "CoastalCrossoverCaca", position: "SG", number: 13, role: "Starter" },
        { username: "BugisBucketsBayu", position: "SF", number: 22, role: "Starter" },
        { username: "RingBreakerRian", position: "PF", number: 35, role: "Starter" },
        { username: "AnchorBigAnwar", position: "C", number: 52, role: "Starter" },
        { username: "FastBreakFarel", position: "PG", number: 4, role: "Sixth Man" },
        { username: "CornerThreeCandra", position: "SG", number: 19, role: "Bench" },
      ] },
    { id: "mnd", name: "Manado Mariners", abbreviation: "MND", group: "D", primaryColor: "#2563eb", wins: 3, losses: 3, pointsFor: 472, pointsAgainst: 468, streak: "L1", gm: "CaptainManadoYoga", owner: "CaptainManadoYoga", ownerDiscord: "yoga.captain", ownerUserId: 2478195306, ownerPin: "1009", motto: "Hold the line from the north.", recruitment: "Open Tryouts",
      roster: [
        { username: "NorthernLightsNoel", position: "PG", number: 0, role: "Captain" },
        { username: "TidePoolShooter", position: "SG", number: 17, role: "Starter" },
        { username: "AnchorUpArya", position: "SF", number: 25, role: "Starter" },
        { username: "SeaWallSteven", position: "PF", number: 31, role: "Starter" },
        { username: "DeepWaterDaniel", position: "C", number: 54, role: "Starter" },
        { username: "BuoyBuckets", position: "SG", number: 20, role: "Sixth Man" },
        { username: "LighthouseLuke", position: "SF", number: 8, role: "Bench" },
      ] },
    { id: "mlg", name: "Malang Wolves", abbreviation: "MLG", group: "C", primaryColor: "#8b5cf6", wins: 2, losses: 4, pointsFor: 455, pointsAgainst: 473, streak: "L2", gm: "AppleCityAkbar", owner: "AppleCityAkbar", ownerDiscord: "akbar.wolfpack", ownerUserId: 3756208149, ownerPin: "1010", motto: "One pack. One howl.", recruitment: "Open Tryouts",
      roster: [
        { username: "AlphaWolfAdit", position: "PG", number: 2, role: "Captain" },
        { username: "NightHowlNico", position: "SG", number: 16, role: "Starter" },
        { username: "PackLeaderPutra", position: "SF", number: 28, role: "Starter" },
        { username: "FangsOutFikri", position: "PF", number: 40, role: "Starter" },
        { username: "IronJawIlham", position: "C", number: 55, role: "Starter" },
        { username: "WolfPupWahyu", position: "PG", number: 7, role: "Sixth Man" },
        { username: "HowlingHoopsHanif", position: "SF", number: 18, role: "Bench" },
      ] },
    { id: "ygy", name: "Yogyakarta Sultans", abbreviation: "YGY", group: "A", primaryColor: "#f97316", wins: 4, losses: 2, pointsFor: 489, pointsAgainst: 459, streak: "L1", gm: "SultanGMArya", owner: "SultanOfYogya", ownerDiscord: "sultan.yogya", ownerUserId: 3340871925, ownerPin: "1011", motto: "Royal court, rebel game.", recruitment: "Open Tryouts",
      roster: [
        { username: "SultanOfSwishYoga", position: "PG", number: 3, role: "Captain" },
        { username: "BatikBucketsBima", position: "SG", number: 8, role: "Starter" },
        { username: "KratonKnightKiran", position: "SF", number: 22, role: "Starter" },
        { username: "MerapiMuscleMahes", position: "PF", number: 33, role: "Starter" },
        { username: "GamelanGlassGani", position: "C", number: 52, role: "Starter" },
        { username: "MalioboroMoves", position: "PG", number: 14, role: "Sixth Man" },
        { username: "AngkringanAimAlif", position: "SG", number: 19, role: "Bench" },
      ] },
    { id: "smg", name: "Semarang Stallions", abbreviation: "SMG", group: "B", primaryColor: "#84cc16", wins: 3, losses: 3, pointsFor: 468, pointsAgainst: 477, streak: "W2", gm: "StableBossSigit", owner: "StableMasterSigit", ownerDiscord: "sigit.stallion", ownerUserId: 2105938476, ownerPin: "1012", motto: "Gallop through the gaps.", recruitment: "Open Tryouts",
      roster: [
        { username: "HoofBeatHaris", position: "PG", number: 5, role: "Captain" },
        { username: "LawangSewuLuthfi", position: "SG", number: 11, role: "Starter" },
        { username: "GallopGuardGalang", position: "SF", number: 24, role: "Starter" },
        { username: "BridleBigBayu", position: "PF", number: 35, role: "Starter" },
        { username: "CorralCenterCokro", position: "C", number: 54, role: "Starter" },
        { username: "TrotTripleTegar", position: "SG", number: 2, role: "Sixth Man" },
        { username: "SaddleStealSultan", position: "SF", number: 17, role: "Bench" },
      ] },
    { id: "pnk", name: "Pontianak Panthers", abbreviation: "PNK", group: "C", primaryColor: "#06b6d4", wins: 2, losses: 4, pointsFor: 459, pointsAgainst: 477, streak: "W1", gm: "EquatorEdgeRudi", owner: "EquatorOwnerRendi", ownerDiscord: "rendi.equator", ownerUserId: 4287105936, ownerPin: "1013", motto: "Cross the line first.", recruitment: "Roster Locked",
      roster: [
        { username: "ZeroDegreesZaky", position: "PG", number: 0, role: "Captain" },
        { username: "PantherPullupPaska", position: "SG", number: 6, role: "Starter" },
        { username: "ClawsOutCakra", position: "SF", number: 21, role: "Starter" },
        { username: "PounceBigPrabu", position: "PF", number: 36, role: "Starter" },
        { username: "RiverWallRayhan", position: "C", number: 51, role: "Starter" },
        { username: "StalkerStepSatria", position: "PG", number: 10, role: "Sixth Man" },
        { username: "JungleJumperJaya", position: "SG", number: 27, role: "Bench" },
      ] },
    { id: "bjm", name: "Banjarmasin Barracudas", abbreviation: "BJM", group: "A", primaryColor: "#d946ef", wins: 1, losses: 5, pointsFor: 430, pointsAgainst: 497, streak: "L3", gm: "FloatingMarketFikri", owner: "RiverKingRizal", ownerDiscord: "rizal.barra", ownerUserId: 3678401952, ownerPin: "1014", motto: "Always moving upstream.", recruitment: "Open Tryouts",
      roster: [
        { username: "ReelInRaka", position: "PG", number: 13, role: "Captain" },
        { username: "BarracudaBurstBagus", position: "SG", number: 4, role: "Starter" },
        { username: "KlotokKnightKalam", position: "SF", number: 25, role: "Starter" },
        { username: "DeepCutDarma", position: "PF", number: 39, role: "Starter" },
        { username: "SandbarSenterSeno", position: "C", number: 58, role: "Starter" },
        { username: "FinPointFarhan", position: "SG", number: 15, role: "Sixth Man" },
        { username: "LureLayupLukman", position: "SF", number: 7, role: "Bench" },
      ] },
    { id: "kdi", name: "Kendari Krakens", abbreviation: "KDI", group: "B", primaryColor: "#fb7185", wins: 1, losses: 5, pointsFor: 441, pointsAgainst: 486, streak: "L3", gm: "TentacleTacticsTaufik", owner: "DeepSeaDaud", ownerDiscord: "daud.kraken", ownerUserId: 1590273846, ownerPin: "1015", motto: "Pulled under, never down.", recruitment: "Open Tryouts",
      roster: [
        { username: "InkBlotIvo", position: "PG", number: 12, role: "Captain" },
        { username: "TideTurnerTomi", position: "SG", number: 9, role: "Starter" },
        { username: "KrakenKingKaka", position: "SF", number: 28, role: "Starter" },
        { username: "AbyssBoardsAdnan", position: "PF", number: 41, role: "Starter" },
        { username: "MaelstromMagnus", position: "C", number: 55, role: "Starter" },
        { username: "SuckerPunchSabda", position: "SG", number: 18, role: "Sixth Man" },
        { username: "ReefRunnerReza", position: "PG", number: 1, role: "Bench" },
      ] },
    { id: "pdg", name: "Padang Phoenix", abbreviation: "PDG", group: "D", primaryColor: "#6366f1", wins: 3, losses: 3, pointsFor: 464, pointsAgainst: 467, streak: "W1", gm: "RisenGMRahmat", owner: "AshesToTitleAmir", ownerDiscord: "amir.phoenix", ownerUserId: 2849316057, ownerPin: "1016", motto: "Burn down. Rise up.", recruitment: "Open Tryouts",
      roster: [
        { username: "AshenAssistAldo", position: "PG", number: 16, role: "Captain" },
        { username: "RisingRangeRino", position: "SG", number: 23, role: "Starter" },
        { username: "MinangMidrangeMulya", position: "SF", number: 30, role: "Starter" },
        { username: "FireboardsFauzan", position: "PF", number: 45, role: "Starter" },
        { username: "EmberEdgeEdo", position: "C", number: 50, role: "Starter" },
        { username: "CinderCrossoverCahya", position: "PG", number: 5, role: "Sixth Man" },
        { username: "TalonThreeTegar", position: "SF", number: 20, role: "Bench" },
      ] },
  ],

  /* --------------------------------------------------------------- SCHEDULE */
  schedule: [
    // ---- Completed (group stage)
    { id: "g-101", status: "final", date: "2026-11-19", time: "20:00", tz: "WIB", home: "sby", away: "kdi", homeScore: 84, awayScore: 71, homeQ: [22, 20, 18, 24], awayQ: [17, 19, 16, 19], mvp: "SnakeEyesSteph", mvpLine: "31 PTS · 7 AST · 3 STL", court: "Practical Court A", server: "Singapore", stream: { status: "vod", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-102", status: "final", date: "2026-11-19", time: "21:30", tz: "WIB", home: "jkt", away: "bjm", homeScore: 92, awayScore: 68, homeQ: [26, 22, 20, 24], awayQ: [15, 18, 17, 18], mvp: "xVortexHoops", mvpLine: "34 PTS · 8 AST · 2 STL", court: "Practical Court A", server: "Singapore", stream: { status: "vod", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-103", status: "final", date: "2026-11-18", time: "20:00", tz: "WIB", home: "bdg", away: "bal", homeScore: 79, awayScore: 82, homeQ: [20, 17, 21, 21], awayQ: [19, 22, 18, 23], mvp: "DimeDropper99", mvpLine: "27 PTS · 9 AST · 2 STL", court: "Practical Court B", server: "Singapore", stream: { status: "none" } },
    { id: "g-104", status: "final", date: "2026-11-18", time: "21:30", tz: "WIB", home: "mks", away: "mnd", homeScore: 77, awayScore: 74, homeQ: [18, 21, 19, 19], awayQ: [20, 17, 16, 21], mvp: "PhinisiPlaymaker", mvpLine: "18 PTS · 14 AST", court: "Practical Court A", server: "Singapore", stream: { status: "vod", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-105", status: "final", date: "2026-11-17", time: "20:00", tz: "WIB", home: "plm", away: "smg", homeScore: 81, awayScore: 76, homeQ: [19, 22, 20, 20], awayQ: [18, 19, 21, 18], mvp: "WraithWallWahid", mvpLine: "19 PTS · 12 REB · 5 BLK", court: "Practical Court B", server: "Singapore", stream: { status: "none" } },
    { id: "g-106", status: "final", date: "2026-11-16", time: "20:30", tz: "WIB", home: "ygy", away: "mdn", homeScore: 88, awayScore: 73, homeQ: [23, 22, 19, 24], awayQ: [18, 17, 20, 18], mvp: "SultanOfSwishYoga", mvpLine: "26 PTS · 6 3PM", court: "Practical Court A", server: "Singapore", stream: { status: "none" } },
    { id: "g-107", status: "final", date: "2026-11-15", time: "20:00", tz: "WIB", home: "jkt", away: "ygy", homeScore: 85, awayScore: 83, homeQ: [21, 23, 19, 22], awayQ: [24, 18, 20, 21], mvp: "RimProtectorRizky", mvpLine: "22 PTS · 17 REB · 4 BLK", court: "Practical Court A", server: "Singapore", stream: { status: "vod", channel: "PBL TV", url: "https://twitch.tv/" } },
    // ---- Live
    { id: "g-201", status: "live", date: "2026-11-20", time: "18:30", tz: "WIB", home: "sby", away: "plm", homeScore: 58, awayScore: 61, quarter: "Q3", clock: "4:12", court: "Practical Court A", server: "Singapore", stream: { status: "live", channel: "PBL TV", url: "https://twitch.tv/" } },
    // ---- Upcoming
    { id: "g-202", status: "upcoming", date: "2026-11-20", time: "20:30", tz: "WIB", home: "jkt", away: "mdn", court: "Practical Court A", server: "Singapore", stream: { status: "scheduled", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-203", status: "upcoming", date: "2026-11-21", time: "19:00", tz: "WIB", home: "bal", away: "pnk", court: "Practical Court B", server: "Singapore", stream: { status: "scheduled", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-204", status: "upcoming", date: "2026-11-21", time: "20:30", tz: "WIB", home: "mks", away: "pdg", court: "Practical Court A", server: "Singapore", stream: { status: "none" } },
    { id: "g-205", status: "upcoming", date: "2026-11-22", time: "19:00", tz: "WIB", home: "mnd", away: "bgr", court: "Practical Court B", server: "Singapore", stream: { status: "none" } },
    { id: "g-206", status: "upcoming", date: "2026-11-22", time: "20:30", tz: "WIB", home: "jkt", away: "ygy", featured: "Game of the Week", court: "Practical Court A", server: "Singapore", stream: { status: "scheduled", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-207", status: "upcoming", date: "2026-11-24", time: "19:30", tz: "WIB", home: "bdg", away: "mlg", court: "Practical Court B", server: "Singapore", stream: { status: "scheduled", channel: "PBL TV", url: "https://twitch.tv/" } },
    { id: "g-208", status: "upcoming", date: "2026-11-25", time: "20:00", tz: "WIB", home: "smg", away: "kdi", court: "Practical Court A", server: "Singapore", stream: { status: "none" } },
  ],

  /* ---------------------------------------------------------------- BRACKET */
  // Knockout bracket, empty until the Commissioner fills it (or uses "Fill from group standings").
  // QF slots hold team ids (teamA / teamB) and scores; semifinal and final teams are derived from
  // the winners of the matches in `from`, so they only need scores. seedA / seedB are the labels
  // shown in empty slots: "A1" = winner of Group A, "B2" = runner-up of Group B.
  bracket: [
    { id: "qf1", round: "qf", label: "Quarterfinal 1", seedA: "A1", seedB: "B2", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf2", round: "qf", label: "Quarterfinal 2", seedA: "C1", seedB: "D2", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf3", round: "qf", label: "Quarterfinal 3", seedA: "B1", seedB: "A2", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf4", round: "qf", label: "Quarterfinal 4", seedA: "D1", seedB: "C2", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "sf1", round: "sf", label: "Semifinal 1", from: ["qf1", "qf2"], scoreA: null, scoreB: null, date: "", time: "" },
    { id: "sf2", round: "sf", label: "Semifinal 2", from: ["qf3", "qf4"], scoreA: null, scoreB: null, date: "", time: "" },
    { id: "final", round: "final", label: "Grand Final", from: ["sf1", "sf2"], scoreA: null, scoreB: null, date: "", time: "" },
  ],

  /* ----------------------------------------------------------- STAT LEADERS */
  statCategories: [
    { key: "PPG", label: "Points", full: "Points per game", decimals: 1, suffix: "" },
    { key: "APG", label: "Assists", full: "Assists per game", decimals: 1, suffix: "" },
    { key: "RPG", label: "Rebounds", full: "Rebounds per game", decimals: 1, suffix: "" },
    { key: "SPG", label: "Steals", full: "Steals per game", decimals: 1, suffix: "" },
    { key: "BPG", label: "Blocks", full: "Blocks per game", decimals: 1, suffix: "" },
    { key: "3P%", label: "Three-Point %", full: "Three-point percentage", decimals: 1, suffix: "%" },
  ],
  statLeaders: {
    PPG: [
      { username: "xVortexHoops", robloxUserId: 4821937650, teamId: "jkt", gp: 6, value: 27.8 },
      { username: "SnakeEyesSteph", teamId: "sby", gp: 6, value: 25.3 },
      { username: "FlameThrowerFajar", teamId: "bdg", gp: 6, value: 24.1 },
      { username: "DimeDropper99", teamId: "bal", gp: 6, value: 22.9 },
      { username: "PhinisiPlaymaker", teamId: "mks", gp: 6, value: 21.6 },
    ],
    APG: [
      { username: "DimeDropper99", robloxUserId: 3015284769, teamId: "bal", gp: 6, value: 9.4 },
      { username: "HandleGodHaikal", teamId: "sby", gp: 6, value: 8.1 },
      { username: "xVortexHoops", teamId: "jkt", gp: 6, value: 7.6 },
      { username: "GhostHandsGani", teamId: "plm", gp: 6, value: 7.2 },
      { username: "CrownedCrossoverCleo", teamId: "mdn", gp: 6, value: 6.8 },
    ],
    RPG: [
      { username: "RimProtectorRizky", robloxUserId: 2490831675, teamId: "jkt", gp: 6, value: 13.2 },
      { username: "IslandBigmanIdris", teamId: "bal", gp: 6, value: 12.6 },
      { username: "AnchorBigAnwar", teamId: "mks", gp: 6, value: 11.9 },
      { username: "IronJawIlham", teamId: "mlg", gp: 6, value: 11.4 },
      { username: "FortressFaiz", teamId: "mdn", gp: 6, value: 10.7 },
    ],
    SPG: [
      { username: "LockdownLeo", robloxUserId: 1768305924, teamId: "sby", gp: 6, value: 3.2 },
      { username: "ShadowStepSeth", teamId: "plm", gp: 6, value: 2.9 },
      { username: "KurokoHandles", teamId: "jkt", gp: 6, value: 2.7 },
      { username: "NorthernLightsNoel", teamId: "mnd", gp: 6, value: 2.5 },
      { username: "DroneDribbleDion", teamId: "bgr", gp: 6, value: 2.3 },
    ],
    BPG: [
      { username: "RimProtectorRizky", robloxUserId: 2490831675, teamId: "jkt", gp: 6, value: 3.4 },
      { username: "WraithWallWahid", teamId: "plm", gp: 6, value: 3.0 },
      { username: "DeepWaterDaniel", teamId: "mnd", gp: 6, value: 2.8 },
      { username: "EmberEnforcerEko", teamId: "bdg", gp: 6, value: 2.6 },
      { username: "PollenPostPandu", teamId: "bgr", gp: 6, value: 2.2 },
    ],
    "3P%": [
      { username: "CornerThreeCandra", robloxUserId: 3872056149, teamId: "mks", gp: 6, value: 48.7 },
      { username: "SurfsUpSharpshooter", teamId: "bal", gp: 6, value: 46.9 },
      { username: "TidePoolShooter", teamId: "mnd", gp: 6, value: 45.2 },
      { username: "PhantomPullupPaul", teamId: "plm", gp: 6, value: 44.1 },
      { username: "KurokoHandles", teamId: "jkt", gp: 6, value: 43.6 },
    ],
  },

  /* ------------------------------------------------------------------ RULES */
  rules: [
    {
      id: "gameplay", title: "Gameplay & Court Settings", icon: "gameplay",
      summary: "How a game is played on the official Practical Basketball court.",
      items: [
        { id: "gp-1", title: "Game format & clock", body: "Games are 5v5 and played in four 6-minute quarters with a 2-minute break at halftime. The clock runs continuously except for timeouts, fouls and dead balls in the final 60 seconds of the fourth quarter. Tied games go to 3-minute overtime periods until a winner is decided." },
        { id: "gp-2", title: "Shot clock", body: "A 24-second shot clock is enforced using the league's server overlay. If the overlay is unavailable, referees call violations manually and their count is final. The clock resets to 14 seconds after an offensive rebound." },
        { id: "gp-3", title: "Stamina & substitutions", body: "Stamina must remain enabled. Exploiting stamina glitches, such as sprint-cancelling or animation-resetting tricks, is prohibited. Substitutions are made on dead balls only; a team may sub as many players as needed during a stoppage." },
        { id: "gp-4", title: "Court, ball & physics", body: "All games use the standard Practical Basketball court and regulation ball with default physics. Custom scripts, modified game settings, macros and auto-clickers are banned and result in disqualification for the game." },
        { id: "gp-6", title: "Group stage & knockout bracket", body: "The 16 franchises are drawn into four groups of four (A–D) and play a double round robin inside their group. The top two teams of each group qualify for the single-elimination bracket: A1 vs B2, C1 vs D2, B1 vs A2 and D1 vs C2 in the quarterfinals, then the semifinals and the Grand Final. Group ties are broken by win percentage, then point differential. Knockout games cannot end tied; overtime is played until there is a winner." },
        { id: "gp-5", title: "Fouls & bonus", body: "A player fouls out after 6 personal fouls. Once a team commits 5 fouls in a quarter, the opposing team enters the bonus and shoots free throws on every non-shooting foul. Flagrant and unsportsmanlike fouls carry 2 shots and possession." },
      ],
    },
    {
      id: "roster", title: "Roster & Free Agency", icon: "roster",
      summary: "Who can play, how rosters are built, and when trades close.",
      items: [
        { id: "rf-1", title: "Roster size", body: "Each franchise carries a maximum of 8 players: 5 starters and up to 3 bench players. A team must have at least 6 eligible players at tip-off or it risks forfeiting the game." },
        { id: "rf-2", title: "Trade deadline", body: "All trades must be submitted in #transactions before the Trade Deadline at the end of Week 8. League staff review every trade within 48 hours and can veto trades that tilt competitive balance." },
        { id: "rf-3", title: "Free agency & waivers", body: "Unsigned players enter the free-agent pool and can be claimed through the waiver window, which lasts 48 hours. Teams may make a maximum of 2 roster transactions per week." },
        { id: "rf-4", title: "Ringers, alts & account sharing", body: "Alternate accounts, account sharing, and ringers (players who compete under another person's identity) are banned. Violations result in forfeiture of every game played and a two-season ban for everyone involved." },
        { id: "rf-5", title: "Eligibility", body: "Every player must be in the league Discord and the PBL Roblox group, and their Discord display name must match their Roblox username. Roster entries are verified by staff before a player's first game." },
      ],
    },
    {
      id: "server", title: "Server Region & Lag / Ping Policy", icon: "server",
      summary: "Coin-flip hosting, ping limits, remakes and disconnect rules.",
      items: [
        { id: "sv-1", title: "Coin-flip server hosting", body: "Before each game, the two captains flip a coin with a referee present. The winner chooses who hosts the private server. The host creates the server in the Singapore region unless both captains agree otherwise." },
        { id: "sv-2", title: "Ping threshold & remakes", body: "If any player's ping stays above 150 ms for 30 consecutive seconds, their captain may request a remake. Before halftime, the game restarts at 0–0. After halftime, the game resumes on a fresh server from the recorded score and clock." },
        { id: "sv-3", title: "Providing ping evidence", body: "Remake requests must include a screenshot or clip of the Roblox Performance Stats overlay showing the player's ping. Requests without evidence are denied by the referee." },
        { id: "sv-4", title: "Disconnect rules", body: "A disconnected player has a 5-minute rejoin window. After 2 minutes, the team plays shorthanded and the game continues. Each player may use a maximum of 2 disconnect windows per game; further disconnects count as that player being unavailable." },
      ],
    },
    {
      id: "conduct", title: "Conduct & Referees", icon: "conduct",
      summary: "Sportsmanship standards, forfeits and the authority of officials.",
      items: [
        { id: "cd-1", title: "Sportsmanship", body: "Slurs, harassment, targeted toxicity and discriminatory language are not tolerated. Penalties escalate from a warning to a technical foul, then ejection, then suspension depending on severity." },
        { id: "cd-2", title: "Forfeit timers", body: "Teams have a 10-minute grace period after the scheduled tip-off to field at least 5 players. After that, the game is recorded as a 20–0 forfeit loss. Repeated forfeits can lead to fines or removal from the league." },
        { id: "cd-3", title: "Referee authority", body: "Referee decisions on the court are final. Captains may submit a protest ticket within 24 hours only for a misapplied rule, never for a judgement call. The Head Referee rules on all protests." },
        { id: "cd-4", title: "Voice chat & recording", body: "Both teams must stay in the official Discord voice channel for the game's duration. Referees may request POV clips from any player. Streaming or recording a game without staff permission is not allowed." },
        { id: "cd-5", title: "Exploits & cheating", body: "Exploits, glitch abuse and third-party tools that give an unfair advantage lead to disqualification. Reporting a glitch in good faith carries no penalty." },
      ],
    },
  ],
};

/* ============================================================================
 * Derived data & helpers (no need to edit)
 * ========================================================================== */
const SECTION_IDS = ["home", "standings", "bracket", "schedule", "stats", "rules", "staff"];
const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "standings", label: "Standings" },
  { id: "bracket", label: "Bracket" },
  { id: "schedule", label: "Schedule" },
  { id: "stats", label: "Stats" },
  { id: "rules", label: "Rulebook" },
  { id: "staff", label: "Staff" },
];
// Live team lookup. Teams are editable at runtime, so the App re-syncs this map on every render
// (see syncTeams) before any child reads it.
const TEAMS_BY_ID = {};
const syncTeams = (teams) => {
  Object.keys(TEAMS_BY_ID).forEach((k) => delete TEAMS_BY_ID[k]);
  teams.forEach((t) => (TEAMS_BY_ID[t.id] = t));
};
syncTeams(LEAGUE_CONFIG.teams);
const POS_COLORS = { PG: "#38bdf8", SG: "#a78bfa", SF: "#34d399", PF: "#fbbf24", C: "#f87171" };
const RULE_ICONS = { gameplay: Gamepad2, roster: UserCheck, server: Wifi, conduct: Gavel };
const DEPT_ICONS = { Commissioners: Crown, Referees: Flag, "Media & GFX": Palette, Streamers: Mic, "Franchise Owners": Briefcase };

const CARD = "bg-[color:var(--panel)] border border-[color:var(--line)]";
const EYEBROW = "text-sm font-semibold text-[color:var(--faint)]";

const gamesPlayed = (t) => t.wins + t.losses;
const winPct = (t) => (gamesPlayed(t) ? t.wins / gamesPlayed(t) : 0);
const pointDiff = (t) => t.pointsFor - t.pointsAgainst;
const fmtPct = (p) => (p >= 1 ? "1.000" : p.toFixed(3).slice(1));
const fmtDiff = (d) => (d > 0 ? `+${d}` : `${d}`);
const compareTeams = (a, b) => winPct(b) - winPct(a) || pointDiff(b) - pointDiff(a);
/** League-wide and within-group ranks (1-based) for every team id. */
function computeRanks(teams) {
  const order = [...teams].sort(compareTeams);
  const league = {};
  const group = {};
  order.forEach((t, i) => (league[t.id] = i + 1));
  LEAGUE_CONFIG.groups.forEach((g) => order.filter((t) => t.group === g).forEach((t, i) => (group[t.id] = i + 1)));
  return { league, group };
}

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (rgb) =>
  "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
};
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const alpha = (hex, a) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
const legible = (hex) => (luminance(hex) < 0.18 ? mix(hex, "#ffffff", 0.4) : hex);

const initialsOf = (name) => {
  const parts = name
    .replace(/[_\d]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim()
    .split(/\s+/);
  return ((parts[0]?.[0] || "?") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
};
const hueOf = (s) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
};

const parseDate = (d) => new Date(`${d}T00:00:00Z`);
const fmtDate = (d, opts) => parseDate(d).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
const addDays = (d, n) => new Date(parseDate(d).getTime() + n * 86400000).toISOString().slice(0, 10);
const relLabel = (d, asOf) => {
  if (d === asOf) return "Today";
  if (d === addDays(asOf, 1)) return "Tomorrow";
  if (d === addDays(asOf, -1)) return "Yesterday";
  return "";
};
const stamp = (g) => `${g.date}T${g.time}`;
const byAsc = (a, b) => stamp(a).localeCompare(stamp(b));
const byDesc = (a, b) => stamp(b).localeCompare(stamp(a));

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    /* fall through to legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

/* ============================================================================
 * Hooks
 * ========================================================================== */
// Stack of open dialogs: only the top-most one handles Esc/Tab (team modal + form modal can coexist).
const MODAL_STACK = [];
function useModalBehavior(ref, onClose) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const token = {};
    MODAL_STACK.push(token);
    const prev = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const node = ref.current;
    const focusables = () =>
      node
        ? Array.from(
            node.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')
          )
        : [];
    (focusables()[0] || node)?.focus();
    const onKey = (e) => {
      if (MODAL_STACK[MODAL_STACK.length - 1] !== token) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const i = MODAL_STACK.indexOf(token);
      if (i >= 0) MODAL_STACK.splice(i, 1);
      document.body.style.overflow = prevOverflow;
      if (prev && prev.focus) prev.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return active;
}

const goTo = (id) => (e) => {
  if (e && e.preventDefault) e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    window.history.replaceState(null, "", `#${id}`);
  } catch (err) {
    /* sandboxed frames may block history changes */
  }
};

/* ============================================================================
 * Global styles
 * ========================================================================== */
function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
      html { scroll-behavior: smooth; }
      .pb-root { font-family: 'Archivo', 'Helvetica Neue', Arial, sans-serif; font-stretch: 100%; -webkit-font-smoothing: antialiased; }
      /* Three surfaces. Components read these tokens, so a section changes surface by changing one class. */
      .pb-root, .pb-ink { --ink:#121214; --bg:#121214; --panel:#1b1b1f; --sunk:#151518; --hover:#26262b; --line:#34343b; --line2:#2a2a30; --line3:#4a4a54;
        --fg:#f3f3ef; --soft:#d4d4ce; --mute:#a8a8a2; --faint:#8d8d92; --dim:#66666d; --good:#5bd68a; --bad:#ff7a7a;
        --accent:#f04a4f; --accent-fg:#121214; --accent-line:rgba(240,74,79,.5); --accent-glow:rgba(240,74,79,.14); --accent2:#d9a55f; --accent2-glow:rgba(217,165,95,.14); }
      .pb-chalk { --bg:#eff0ec; --panel:#ffffff; --sunk:#e4e5e0; --hover:#e6e7e2; --line:#c4c5bf; --line2:#d6d7d1; --line3:#9d9ea6;
        --fg:#121214; --soft:#2a2a2e; --mute:#4f4f56; --faint:#62626a; --dim:#8c8c94; --good:#12794a; --bad:#b3261e;
        --accent:#c41e28; --accent-fg:#ffffff; --accent-line:rgba(196,30,40,.5); --accent-glow:rgba(196,30,40,.09); --accent2:#8a5a17; --accent2-glow:rgba(138,90,23,.12); }
      .pb-maple { --bg:#d9a55f; --panel:#e4b878; --sunk:#c9954c; --hover:#cf9b52; --line:#121214; --line2:rgba(18,18,20,.28); --line3:#121214;
        --fg:#121214; --soft:#1d1a14; --mute:#3a2e18; --faint:#4a3a1e; --dim:#6b5430; --good:#0f5c36; --bad:#8f1d1d;
        --accent:#121214; --accent-fg:#f3f3ef; --accent-line:rgba(18,18,20,.5); --accent-glow:rgba(18,18,20,.08); --accent2:#b3151f; --accent2-glow:rgba(179,21,31,.12); }
      .pb-ink, .pb-chalk, .pb-maple { background: var(--bg); color: var(--fg); }
      .pb-display { font-family: 'Archivo', 'Arial Narrow', sans-serif; font-stretch: 62%; font-weight: 800; letter-spacing: -0.012em; line-height: .95; }
      .pb-num { font-variant-numeric: tabular-nums; font-feature-settings: 'tnum'; }
      .pb-accent-bg { background: var(--accent); color: var(--accent-fg); }
      .pb-accent-text { color: var(--accent); }
      .pb-accent2-text { color: var(--accent2); }
      /* Primary buttons sit on a strip of court tape. */
      .pb-cut { box-shadow: inset 0 -3px 0 rgba(0,0,0,.24); transition: transform .12s ease, filter .12s ease; }
      .pb-cut:active { transform: translateY(1px); }
      .pb-planks { background-image: repeating-linear-gradient(90deg, transparent 0 91px, rgba(18,18,20,.12) 91px 93px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 46px, transparent 46px 140px); }
      .pb-root :focus-visible { outline: 2px solid var(--accent2); outline-offset: 2px; }
      .pb-root ::selection { background: var(--accent); color: var(--accent-fg); }
      @keyframes pb-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      .pb-marquee { animation: pb-marquee 70s linear infinite; width: max-content; }
      .pb-ticker:hover .pb-marquee { animation-play-state: paused; }
      @keyframes pb-shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
      .pb-skeleton { background: linear-gradient(90deg, var(--panel) 25%, var(--hover) 50%, var(--panel) 75%); background-size: 200% 100%; animation: pb-shimmer 1.4s infinite; }
      @keyframes pb-fade-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      .pb-fade-up { animation: pb-fade-up .3s ease both; }
      @keyframes pb-pop { from { opacity: 0; transform: translateY(18px) scale(.985); } to { opacity: 1; transform: none; } }
      .pb-pop { animation: pb-pop .25s cubic-bezier(.2,.8,.2,1) both; }
      @keyframes pb-fade { from { opacity: 0; } to { opacity: 1; } }
      .pb-fade { animation: pb-fade .2s ease both; }
      @keyframes pb-slide-in { from { transform: translateX(100%); } to { transform: none; } }
      .pb-slide-in { animation: pb-slide-in .28s cubic-bezier(.2,.8,.2,1) both; }
      @keyframes pb-pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(1.6); } }
      .pb-dot { animation: pb-pulse 1.6s ease-in-out infinite; }
      .pb-scroll::-webkit-scrollbar { height: 6px; width: 6px; }
      .pb-scroll::-webkit-scrollbar-thumb { background: var(--line3); }
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        .pb-marquee, .pb-dot, .pb-skeleton, .pb-fade-up, .pb-pop, .pb-fade, .pb-slide-in, .pb-cut { animation: none !important; transition: none !important; }
      }
    `}</style>
  );
}

/* ============================================================================
 * Atoms
 * ========================================================================== */
function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      <rect width="48" height="48" fill="#d9a55f" />
      <rect x="15" y="0" width="18" height="27" fill="#c41e28" />
      <g fill="none" stroke="#121214" strokeWidth="2.4">
        <rect x="15" y="0" width="18" height="27" />
        <path d="M15 27 A9 9 0 0 0 33 27" />
        <path d="M15 27 A9 9 0 0 1 33 27" strokeDasharray="2.5 2.5" />
        <line x1="0" y1="45" x2="48" y2="45" />
      </g>
    </svg>
  );
}

/** Square, sharp-cornered esports portrait frame with skeleton + graceful fallback. */
function RobloxAvatar({ userId, username, className = "" }) {
  const [status, setStatus] = useState(userId ? "loading" : "error");

  useEffect(() => {
    if (!userId) {
      setStatus("error");
      return undefined;
    }
    setStatus("loading");
    const t = setTimeout(() => setStatus((s) => (s === "loading" ? "error" : s)), 6000);
    return () => clearTimeout(t);
  }, [userId]);

  const src = userId
    ? `https://www.roblox.com/headshot-thumbnail/image?userId=${userId}&width=420&height=420&format=png`
    : "";
  const hue = hueOf(username);

  return (
    <div
      className={`relative aspect-square w-full overflow-hidden bg-[color:var(--sunk)] border border-[color:var(--line)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04),inset_0_0_36px_rgba(56,189,248,0.10)] ${className}`}
    >
      {userId && status !== "error" && (
        <img
          src={src}
          alt={`${username} Roblox avatar`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {status === "loading" && <div className="pb-skeleton absolute inset-0" aria-hidden="true" />}
      {status === "error" && (
        <div
          role="img"
          aria-label={`${username} avatar placeholder`}
          className="absolute inset-0"
          style={{ background: `linear-gradient(160deg, hsl(${hue} 55% 24%), var(--ink) 78%)` }}
        >
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="50" cy="38" r="16" fill="rgba(255,255,255,0.14)" />
            <path d="M16 100 C16 72 34 62 50 62 C66 62 84 72 84 100 Z" fill="rgba(255,255,255,0.14)" />
          </svg>
          <span className="pb-num absolute bottom-2 left-2 border border-white/10 bg-black/60 px-1.5 py-0.5 text-xs font-bold text-white/90">
            {initialsOf(username)}
          </span>
        </div>
      )}
      {/* corner brackets */}
      <span className="pointer-events-none absolute left-1 top-1 h-3 w-3 border-l-2 border-t-2" style={{ borderColor: "var(--accent2)" }} />
      <span className="pointer-events-none absolute right-1 top-1 h-3 w-3 border-r-2 border-t-2" style={{ borderColor: "var(--accent2)" }} />
      <span className="pointer-events-none absolute bottom-1 left-1 h-3 w-3 border-b-2 border-l-2 opacity-60" style={{ borderColor: "var(--accent2)" }} />
      <span className="pointer-events-none absolute bottom-1 right-1 h-3 w-3 border-b-2 border-r-2 opacity-60" style={{ borderColor: "var(--accent2)" }} />
    </div>
  );
}

/** Geometric franchise badge (shield) built from the team colour + abbreviation. */
function TeamBadge({ team, size = 40 }) {
  const clip = "polygon(50% 0%, 100% 16%, 100% 66%, 50% 100%, 0% 66%, 0% 16%)";
  const text = legible(team.primaryColor);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size * 1.08 }} aria-hidden="true">
      <div className="absolute inset-0" style={{ clipPath: clip, background: team.primaryColor }} />
      <div
        className="absolute"
        style={{
          inset: Math.max(2, size * 0.06),
          clipPath: clip,
          background: `linear-gradient(160deg, ${alpha(team.primaryColor, 0.35)}, var(--sunk) 70%)`,
        }}
      />
      <span
        className="pb-display absolute inset-0 flex items-center justify-center font-extrabold tracking-tight"
        style={{ fontSize: size * 0.36, color: text, paddingBottom: size * 0.06 }}
      >
        {team.abbreviation}
      </span>
    </div>
  );
}

function InitialChip({ name, size = 32, color }) {
  const hue = hueOf(name);
  return (
    <span
      className="pb-num inline-flex shrink-0 items-center justify-center border border-white/10 font-bold text-white/90"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        background: color
          ? `linear-gradient(160deg, ${alpha(color, 0.45)}, var(--ink))`
          : `linear-gradient(160deg, hsl(${hue} 50% 26%), var(--ink))`,
      }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

function Segmented({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-6 gap-y-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`pb-display border-b-[3px] pb-1 text-2xl transition-colors ${
              active ? "border-[color:var(--accent)] text-[color:var(--fg)]" : "border-transparent text-[color:var(--faint)] hover:text-[color:var(--fg)]"
            }`}
          >
            {o.label}
            {o.count != null && <span className="pb-num ml-1.5 align-top text-xs font-semibold text-[color:var(--faint)]">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

function SectionHeader({ title, subtitle, right }) {
  return (
    <div className="mb-10 grid items-end gap-x-10 gap-y-5 lg:grid-cols-12">
      <h2 className="pb-display text-6xl sm:text-7xl lg:col-span-7 lg:text-[7.5rem]">{title}</h2>
      <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end lg:text-right">
        {subtitle && <p className="max-w-sm text-base text-[color:var(--mute)]">{subtitle}</p>}
        {right && <div>{right}</div>}
      </div>
    </div>
  );
}

function StreakPill({ streak }) {
  const win = streak[0] === "W";
  return (
    <span className={`pb-num inline-block min-w-[2.5rem] px-2 py-0.5 text-center text-sm font-bold ${win ? "bg-emerald-500/10 text-[color:var(--good)]" : "bg-red-500/10 text-[color:var(--bad)]"}`}>
      {streak}
    </span>
  );
}

/* ============================================================================
 * 1. Ticker
 * ========================================================================== */
function Ticker({ games }) {
  const ordered = [
    ...games.filter((g) => g.status === "live"),
    ...games.filter((g) => g.status === "final").sort(byDesc).slice(0, 6),
    ...games.filter((g) => g.status === "upcoming").sort(byAsc).slice(0, 5),
  ];
  const items = ordered.map((g) => {
    const home = TEAMS_BY_ID[g.home];
    const away = TEAMS_BY_ID[g.away];
    const hw = g.status === "final" && g.homeScore > g.awayScore;
    const aw = g.status === "final" && g.awayScore > g.homeScore;
    const tag =
      g.status === "live" ? (
        <span className="flex items-center gap-1.5 font-bold text-[color:var(--accent)]">
          <span className="pb-dot inline-block h-1.5 w-1.5 rounded-full bg-[color:var(--accent)]" />
          Live {g.quarter} {g.clock}
        </span>
      ) : g.status === "final" ? (
        <span className="pb-accent2-text font-bold">Final</span>
      ) : (
        <span className="pb-accent2-text font-bold">
          {fmtDate(g.date, { weekday: "short" })} {g.time} {g.tz}
        </span>
      );
    const side = (t, score, win, dim) => (
      <span className={`flex items-center gap-1.5 ${win ? "text-[color:var(--fg)]" : dim ? "text-[color:var(--faint)]" : "text-[color:var(--soft)]"}`}>
        {win && <span className="inline-block h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent" style={{ borderLeftColor: "var(--accent)" }} />}
        <span className={win ? "font-bold" : ""}>{t.abbreviation}</span>
        {score != null && <span className={`pb-num ${win ? "font-bold" : ""}`}>{score}</span>}
      </span>
    );
    return (
      <div key={g.id} className="flex h-9 items-center gap-3 whitespace-nowrap border-r border-[color:var(--line2)] px-5">
        <span className="pb-num text-xs">{tag}</span>
        <span className="pb-num flex items-center gap-2 text-xs">
          {side(away, g.awayScore, aw, g.status === "final" && !aw)}
          <span className="text-[color:var(--dim)]">{g.status === "upcoming" ? "@" : "–"}</span>
          {side(home, g.homeScore, hw, g.status === "final" && !hw)}
        </span>
      </div>
    );
  });

  return (
    <div className="pb-ticker overflow-hidden border-b border-[color:var(--line)] bg-[color:var(--sunk)]" role="region" aria-label="League scores">
      <div className="flex">
        <div className="pb-accent-bg pb-display hidden shrink-0 items-center gap-2 px-4 text-sm font-extrabold tracking-tight sm:flex">
          <Activity size={14} aria-hidden="true" /> Scores
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="pb-marquee flex">
            <div className="flex shrink-0">{items}</div>
            <div className="flex shrink-0" aria-hidden="true">{items}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Navbar + mobile drawer
 * ========================================================================== */
function MobileDrawer({ active, onClose, cfg, portal }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  return (
    <div className="fixed inset-0 z-[60] md:hidden">
      <div className="pb-fade absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        tabIndex={-1}
        className="pb-slide-in absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col border-l border-[color:var(--line)] bg-[color:var(--sunk)]"
      >
        <div className="flex items-center justify-between border-b border-[color:var(--line)] p-4">
          <div className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="pb-display text-xl font-extrabold tracking-tight">{cfg.leagueShortName}</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid h-10 w-10 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)]">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4" aria-label="Mobile">
          <ul className="space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => {
                    onClose();
                    setTimeout(() => goTo(l.id)(e), 60);
                    e.preventDefault();
                  }}
                  className={`pb-display flex items-center justify-between border-b border-[color:var(--line2)] px-2 py-3.5 text-3xl font-extrabold tracking-tight ${
                    active === l.id ? "pb-accent-text" : "text-[color:var(--soft)]"
                  }`}
                >
                  {l.label}
                  <ChevronRight size={20} className="text-[color:var(--dim)]" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2 border-t border-[color:var(--line)] p-4">
          {portal.session && portal.session.role === "commissioner" && (
            <button type="button" onClick={() => { onClose(); portal.onAdmin(); }} className="pb-cut pb-accent-bg pb-display flex w-full items-center justify-center gap-2 px-5 py-3 text-lg font-extrabold tracking-tight">
              <LayoutDashboard size={18} aria-hidden="true" /> Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              if (portal.session) portal.onLogout();
              else portal.onLogin();
            }}
            className="pb-display flex w-full items-center justify-center gap-2 border border-[color:var(--line3)] bg-[color:var(--panel)] px-5 py-3 text-lg font-extrabold tracking-tight hover:bg-[color:var(--hover)]"
          >
            {portal.session ? <LogOut size={18} aria-hidden="true" /> : <KeyRound size={18} aria-hidden="true" />}
            {portal.session ? "Log out" : "Log in"}
          </button>
          <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-display flex items-center justify-center gap-2 pb-accent-bg px-5 py-3 text-lg font-extrabold tracking-tight hover:brightness-110">
            <MessageCircle size={18} aria-hidden="true" /> Join Discord
          </a>
        </div>
      </div>
    </div>
  );
}

function PortalButton({ portal }) {
  const { session, team } = portal;
  if (!session)
    return (
      <button type="button" onClick={portal.onLogin} aria-label="Log in to the league portal" className="inline-flex h-10 items-center gap-2 border border-[color:var(--line3)] px-3 text-[color:var(--soft)] transition-colors hover:border-[color:var(--accent)] hover:text-[color:var(--fg)]">
        <KeyRound size={16} className="pb-accent-text" aria-hidden="true" />
        <span className="pb-display hidden text-base font-extrabold tracking-tight xl:inline">Log in</span>
      </button>
    );
  const commish = session.role === "commissioner";
  return (
    <>
    {commish && (
      <button type="button" onClick={portal.onAdmin} aria-label="Open Admin Dashboard" title="Admin Dashboard" className="pb-cut pb-accent-bg inline-flex h-10 items-center gap-2 px-3 hover:brightness-110">
        <LayoutDashboard size={16} aria-hidden="true" />
        <span className="pb-display hidden text-base font-extrabold tracking-tight xl:inline">Admin</span>
      </button>
    )}
    <button type="button" onClick={portal.onLogout} aria-label="Log out of League Portal" title="Log out" className="inline-flex h-10 items-center gap-2 border px-3 transition-colors hover:bg-[color:var(--accent-glow)]" style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
      {commish ? <ShieldCheck size={16} aria-hidden="true" /> : <Briefcase size={16} aria-hidden="true" />}
      <span className="pb-num hidden text-xs font-bold lg:inline">{commish ? "Commissioner" : `${team ? team.abbreviation : "Team"} Owner`}</span>
      <LogOut size={14} className="opacity-70" aria-hidden="true" />
    </button>
    </>
  );
}

function Navbar({ active, cfg, portal }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--bg)_70%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#home" onClick={goTo("home")} className="flex items-center gap-3" aria-label={`${cfg.leagueName} home`}>
            <Logo />
            <span className="flex flex-col leading-none">
              <span className="pb-display text-xl font-extrabold tracking-tight">{cfg.leagueShortName}</span>
              <span className="pb-num mt-1 hidden text-xs text-[color:var(--faint)] sm:block">{cfg.seasonLabel}</span>
            </span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={goTo(l.id)}
                aria-current={active === l.id ? "true" : undefined}
                className={`pb-display relative px-2 py-2 text-base font-extrabold tracking-tight transition-colors lg:px-3 lg:text-lg ${
                  active === l.id ? "text-[color:var(--fg)]" : "text-[color:var(--faint)] hover:text-[color:var(--soft)]"
                }`}
              >
                {l.label}
                <span
                  className="absolute inset-x-3 -bottom-px h-0.5 transition-opacity"
                  style={{ background: "var(--accent)", opacity: active === l.id ? 1 : 0 }}
                />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <PortalButton portal={portal} />
            <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-display hidden items-center gap-2 pb-accent-bg px-5 py-2 text-base font-extrabold tracking-tight hover:brightness-110 sm:inline-flex">
              <MessageCircle size={16} aria-hidden="true" /> Join Discord
            </a>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-10 w-10 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)] md:hidden">
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>
      {open && <MobileDrawer active={active} cfg={cfg} portal={portal} onClose={() => setOpen(false)} />}
    </>
  );
}

/* ============================================================================
 * 3. Hero
 * ========================================================================== */
function FeaturedGame({ games }) {
  const g =
    games.find((x) => x.status === "live") ||
    [...games.filter((x) => x.status === "upcoming")].sort(byAsc)[0];
  if (!g) return null;
  const home = TEAMS_BY_ID[g.home];
  const away = TEAMS_BY_ID[g.away];
  const live = g.status === "live";
  const side = (t) => (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <TeamBadge team={t} size={56} />
      <p className="pb-display text-3xl">{t.abbreviation}</p>
      <p className="truncate text-sm text-[color:var(--mute)]">{t.name} <span className="pb-num">{t.wins}-{t.losses}</span></p>
    </div>
  );
  return (
    <div className="pb-ink p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[color:var(--mute)]">{live ? "Live now" : g.featured || "Next tip-off"}</p>
        {live ? (
          <span className="pb-num flex items-center gap-2 text-sm font-bold text-[color:var(--accent)]">
            <span className="pb-dot inline-block h-2 w-2 rounded-full bg-[color:var(--accent)]" /> {g.quarter} {g.clock}
          </span>
        ) : (
          <span className="pb-num text-sm text-[color:var(--mute)]">{fmtDate(g.date, { weekday: "short" })} {g.time} {g.tz}</span>
        )}
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {side(home)}
        {live ? (
          <p className="pb-display text-6xl sm:text-7xl"><span className="pb-num">{g.homeScore}</span><span className="px-2 text-[color:var(--dim)]">:</span><span className="pb-num">{g.awayScore}</span></p>
        ) : (
          <span className="pb-display text-3xl text-[color:var(--dim)]">vs</span>
        )}
        {side(away)}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--line)] pt-4">
        <span className="flex items-center gap-1.5 text-sm text-[color:var(--mute)]"><MapPin size={13} aria-hidden="true" /> {g.court}, {g.server}</span>
        {g.stream && g.stream.url && g.stream.status !== "none" && (
          <a href={g.stream.url} target="_blank" rel="noopener noreferrer" className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-2 px-4 py-1.5 text-lg hover:brightness-110">
            <Tv size={15} aria-hidden="true" /> Watch stream
          </a>
        )}
      </div>
    </div>
  );
}

/** Full-court line drawing (half-courts mirrored) used as a faint hero watermark. */
/** Full-court drawing under the headline. The keys are painted, as on a real floor. */
function CourtWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 940 500"
      preserveAspectRatio="xMaxYMax slice"
      className="pointer-events-none absolute bottom-0 right-0 h-full w-[135%] max-w-none"
      fill="none"
      stroke="#121214"
      strokeOpacity=".42"
      strokeWidth="2.5"
    >
      <rect x="20" y="20" width="900" height="460" />
      <line x1="470" y1="20" x2="470" y2="480" />
      <circle cx="470" cy="250" r="60" />
      <rect x="20" y="170" width="190" height="160" fill="#c41e28" fillOpacity=".78" />
      <circle cx="210" cy="250" r="60" />
      <path d="M20 60 H183 A220 220 0 0 1 183 440 H20" />
      <rect x="730" y="170" width="190" height="160" fill="#c41e28" fillOpacity=".78" />
      <circle cx="730" cy="250" r="60" />
      <path d="M920 60 H757 A220 220 0 0 0 757 440 H920" />
    </svg>
  );
}

function Hero({ cfg, onSelectTeam }) {
  const totalGames = cfg.teams.reduce((n, t) => n + gamesPlayed(t), 0) / 2;
  const players = cfg.teams.reduce((n, t) => n + t.roster.length, 0);
  const metrics = [
    { label: "Teams", value: cfg.teams.length },
    { label: "Players", value: players },
    { label: "Games played", value: totalGames },
  ];
  const lines = cfg.leagueTagline.split(/(?<=\.)\s+/);
  const power = [...cfg.teams].sort(compareTeams).slice(0, 5);

  return (
    <section id="home" className="pb-maple pb-planks relative scroll-mt-20 overflow-hidden border-b-4 border-[color:var(--ink)]">
      <CourtWatermark />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-16">
        <p className="text-base font-semibold">{cfg.seasonLabel}, {cfg.seasonPhase.toLowerCase()}</p>
        <h1 className="pb-display mt-3" style={{ fontSize: "clamp(4.75rem, 15.5vw, 14rem)", lineHeight: 0.84 }}>
          {lines.map((l, i) => (
            <span key={l} className={`block ${i % 2 === 1 ? "lg:pl-[22%]" : ""}`}>{l}</span>
          ))}
        </h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="max-w-md text-lg leading-relaxed text-[color:var(--soft)]">{cfg.leagueBlurb}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-2 px-7 py-3 text-2xl hover:brightness-110">
                <MessageCircle size={18} aria-hidden="true" /> Join Discord
              </a>
              <a href="#standings" onClick={goTo("standings")} className="pb-display inline-flex items-center gap-2 border-2 border-[color:var(--ink)] px-7 py-3 text-2xl hover:bg-[color:var(--ink)] hover:text-[#f3f3ef]">
                See standings <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
            <dl className="mt-10 flex gap-10">
              {metrics.map((m) => (
                <div key={m.label}>
                  <dd className="pb-display text-6xl">{m.value}</dd>
                  <dt className="mt-1 text-sm font-semibold text-[color:var(--mute)]">{m.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <aside className="space-y-6 lg:col-span-7" aria-label="Featured">
            <FeaturedGame games={cfg.schedule} />
            <div>
              <h2 className="pb-display mb-2 text-3xl">Power rankings</h2>
              <ol className="border-t-2 border-[color:var(--ink)]">
                {power.map((t, i) => (
                  <li key={t.id} className="border-b border-[color:var(--line2)]">
                    <button type="button" onClick={() => onSelectTeam(t.id)} className="flex w-full items-center gap-4 py-2.5 text-left hover:bg-[color:var(--hover)]">
                      <span className="pb-display w-8 text-3xl">{i + 1}</span>
                      <TeamBadge team={t} size={28} />
                      <span className="pb-display flex-1 text-2xl">{t.name}</span>
                      <span className="pb-num text-sm font-semibold">{t.wins}-{t.losses}</span>
                      <StreakPill streak={t.streak} />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 4. Standings + Team modal
 * ========================================================================== */
function TeamModal({ team, leagueRank, groupRank, onClose }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  const { isCommish, ownTeamId, canEditTeam, ui } = usePortal();
  const ed = useTeamEditors();
  const canManage = canEditTeam(team.id);
  const gp = gamesPlayed(team);
  const starters = team.roster.filter((p) => !["Sixth Man", "Bench"].includes(p.role));
  const bench = team.roster.filter((p) => ["Sixth Man", "Bench"].includes(p.role));
  const stats = [
    { l: "Record", v: `${team.wins}–${team.losses}` },
    { l: "Win %", v: fmtPct(winPct(team)) },
    { l: "PPG", v: gp ? (team.pointsFor / gp).toFixed(1) : "0.0" },
    { l: "Opp PPG", v: gp ? (team.pointsAgainst / gp).toFixed(1) : "0.0" },
    { l: "Diff", v: fmtDiff(pointDiff(team)), tone: pointDiff(team) >= 0 ? "text-[color:var(--good)]" : "text-[color:var(--bad)]" },
    { l: "Streak", v: team.streak, tone: team.streak[0] === "W" ? "text-[color:var(--good)]" : "text-[color:var(--bad)]" },
  ];
  const row = (p) => (
    <li key={p.username} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--hover)]">
      <span className="pb-num w-7 text-right text-sm text-[color:var(--faint)]">#{p.number}</span>
      <InitialChip name={p.username} size={30} color={team.primaryColor} />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.username}</span>
      <span className="pb-num px-2 py-0.5 text-xs font-bold" style={{ color: POS_COLORS[p.position], background: alpha(POS_COLORS[p.position], 0.12) }}>
        {p.position}
      </span>
      <span className="hidden w-20 text-right text-xs text-[color:var(--faint)] sm:block">{p.role}</span>
      {canManage && (
        <span className="flex shrink-0 gap-1.5">
          <EditButton label={`Edit ${p.username}`} onClick={() => ed.openPlayer(team, p)} />
          <EditButton
            label={`Release ${p.username}`}
            icon={Trash2}
            danger
            onClick={() =>
              ui.confirm({
                title: "Release player?",
                message: `${p.username} will be removed from the ${team.name} roster.`,
                confirmLabel: "Release",
                onConfirm: () => ed.releasePlayer(team, p),
              })
            }
          />
        </span>
      )}
    </li>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="pb-fade absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        tabIndex={-1}
        className="pb-pop relative max-h-[92vh] w-full overflow-y-auto border border-[color:var(--line)] bg-[color:var(--panel)] shadow-2xl sm:max-w-3xl"
      >
        <div className="relative h-32 overflow-hidden sm:h-40" style={{ background: `linear-gradient(135deg, ${team.primaryColor}, ${mix(team.primaryColor, "#000000", 0.7)})` }}>
          <div aria-hidden="true" className="absolute inset-0 opacity-25" style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(0,0,0,.35) 0 2px, transparent 2px 18px)" }} />
          <span aria-hidden="true" className="pb-display absolute -bottom-6 right-4 select-none text-[9rem] font-extrabold leading-none text-black/20 sm:text-[12rem]">
            {team.abbreviation}
          </span>
          <div className="absolute inset-x-0 bottom-0 h-16" style={{ background: "linear-gradient(to top, var(--panel), transparent)" }} />
          <button type="button" onClick={onClose} aria-label="Close team details" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center border border-white/20 bg-black/50 text-[color:var(--fg)] backdrop-blur hover:bg-black/70">
            <X size={18} />
          </button>
        </div>

        <div className="-mt-12 px-5 pb-6 sm:px-8">
          <div className="relative flex items-end gap-4">
            <TeamBadge team={team} size={84} />
            <div className="pb-1">
              <h3 id="team-modal-title" className="pb-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">{team.name}</h3>
              <p className="pb-num mt-2 text-xs text-[color:var(--faint)]">
                Group {team.group}, #{groupRank} in group, #{leagueRank} overall{groupRank <= LEAGUE_CONFIG.qualifiersPerGroup ? ", qualifying spot" : ""}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <RecruitBadge team={team} />
            {team.motto && <p className="text-sm italic text-[color:var(--soft)]">“{team.motto}”</p>}
          </div>

          {canManage && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border border-dashed border-[color:var(--accent-line)] bg-[color:var(--accent-glow)] p-3">
              <span className="pb-num mr-auto flex items-center gap-2 text-xs pb-accent-text">
                {isCommish ? <ShieldCheck size={13} aria-hidden="true" /> : <Briefcase size={13} aria-hidden="true" />}
                {isCommish ? "Commissioner controls" : "Your franchise"}
              </span>
              {isCommish && <button type="button" onClick={() => ed.openTeam(team)} className="pb-display inline-flex items-center gap-1.5 border border-[color:var(--line3)] bg-[color:var(--sunk)] px-3 py-1.5 text-sm font-extrabold tracking-tight hover:bg-[color:var(--hover)]"><Pencil size={13} aria-hidden="true" /> Edit Team</button>}
              <button type="button" onClick={() => ed.openProfile(team)} className="pb-display inline-flex items-center gap-1.5 border border-[color:var(--line3)] bg-[color:var(--sunk)] px-3 py-1.5 text-sm font-extrabold tracking-tight hover:bg-[color:var(--hover)]"><Pencil size={13} aria-hidden="true" /> Motto &amp; Recruitment</button>
              <button type="button" onClick={() => ed.openPlayer(team, null)} className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-extrabold tracking-tight hover:brightness-110"><UserPlus size={13} aria-hidden="true" /> Sign Player</button>
            </div>
          )}
          {!canManage && ownTeamId && (
            <p className="pb-num mt-4 flex items-center gap-2 text-xs text-[color:var(--faint)]"><Lock size={12} aria-hidden="true" /> Read-only. As a franchise owner you can only edit your own team.</p>
          )}

          <dl className="mt-6 grid grid-cols-3 border border-[color:var(--line)] sm:grid-cols-6">
            {stats.map((s, i) => (
              <div key={s.l} className={`p-3 ${i % 3 !== 0 ? "border-l border-[color:var(--line)]" : ""} ${i > 2 ? "border-t border-[color:var(--line)] sm:border-t-0" : ""} ${i > 0 ? "sm:border-l sm:border-[color:var(--line)]" : ""}`}>
                <dt className="pb-num text-xs text-[color:var(--faint)]">{s.l}</dt>
                <dd className={`pb-num mt-1 text-xl font-bold ${s.tone || ""}`}>{s.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 border border-[color:var(--line)] bg-[color:var(--sunk)] p-3">
              <InitialChip name={team.gm} size={36} />
              <div className="min-w-0">
                <p className="pb-num text-xs text-[color:var(--faint)]">General Manager</p>
                <p className="truncate text-sm font-semibold">{team.gm}</p>
              </div>
            </div>
            {team.owner && (
              <div className="flex items-center gap-3 border border-[color:var(--line)] bg-[color:var(--sunk)] p-3">
                <InitialChip name={team.owner} size={36} color={team.primaryColor} />
                <div className="min-w-0">
                  <p className="pb-num text-xs text-[color:var(--faint)]">Franchise Owner</p>
                  <p className="truncate text-sm font-semibold">{team.owner}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="pb-display text-2xl font-extrabold tracking-tight">Starting Five</h4>
              <span className="pb-num text-xs text-[color:var(--faint)]">{team.roster.length} on roster</span>
            </div>
            {team.roster.length === 0 && <p className="border border-[color:var(--line)] p-6 text-center text-sm text-[color:var(--faint)]">No players signed yet.</p>}
            {starters.length > 0 && <ul className="divide-y divide-[color:var(--line2)] border border-[color:var(--line)]">{starters.map(row)}</ul>}
            {bench.length > 0 && (
              <>
                <h4 className="pb-display mb-2 mt-5 text-2xl font-extrabold tracking-tight">Bench</h4>
                <ul className="divide-y divide-[color:var(--line2)] border border-[color:var(--line)]">{bench.map(row)}</ul>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Standings({ cfg, onSelectTeam }) {
  const { isCommish, ownTeamId } = usePortal();
  const ed = useTeamEditors();
  const [grp, setGrp] = useState("all");
  const [sort, setSort] = useState({ key: "rank", dir: "asc" });

  const { league: leagueRank, group: groupRank } = useMemo(() => computeRanks(cfg.teams), [cfg.teams]);

  const rows = useMemo(() => {
    const filtered = cfg.teams.filter((t) => grp === "all" || t.group === grp);
    const withRank = filtered.map((t) => ({ ...t, rank: grp === "all" ? leagueRank[t.id] : groupRank[t.id] }));
    const val = {
      rank: (r) => r.rank,
      team: (r) => r.name,
      w: (r) => r.wins,
      l: (r) => r.losses,
      pct: (r) => winPct(r),
      diff: (r) => pointDiff(r),
      streak: (r) => (r.streak[0] === "W" ? 1 : -1) * Number(r.streak.slice(1)),
    }[sort.key];
    return withRank.sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      const c = typeof va === "string" ? va.localeCompare(vb) : va - vb;
      return sort.dir === "asc" ? c : -c;
    });
  }, [cfg.teams, grp, sort, leagueRank, groupRank]);

  const toggleSort = (key) =>
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: ["rank", "team", "l"].includes(key) ? "asc" : "desc" }
    );

  // Plain render helper (not a component) so sort buttons keep focus across re-renders.
  const th = (k, label, className = "") => {
    const on = sort.key === k;
    return (
      <th key={k} scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={`px-3 py-3 font-semibold ${className}`}>
        <button type="button" onClick={() => toggleSort(k)} className={`inline-flex items-center gap-1 hover:text-[color:var(--fg)] ${on ? "text-[color:var(--fg)]" : ""}`}>
          {label}
          {on ? (sort.dir === "asc" ? <ArrowUp size={12} aria-hidden="true" /> : <ArrowDown size={12} aria-hidden="true" />) : <ArrowUpDown size={12} className="opacity-40" aria-hidden="true" />}
        </button>
      </th>
    );
  };

  return (
    <section id="standings" className="pb-chalk scroll-mt-20 border-b-4 border-[color:var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader
          title="Standings"
          subtitle="Select a team to see its roster, record and front office."
          right={
            <div className="flex flex-col gap-4 lg:items-end">
              {isCommish && <AddButton onClick={() => ed.openTeam(null)}>Add team</AddButton>}
              <Segmented
                label="Group filter"
                value={grp}
                onChange={setGrp}
                options={[
                  { value: "all", label: "League" },
                  ...LEAGUE_CONFIG.groups.map((g) => ({ value: g, label: `Group ${g}` })),
                ]}
              />
            </div>
          }
        />
        <div key={grp} className="pb-fade-up pb-scroll overflow-x-auto border-y-2 border-[color:var(--fg)]">
          <table className="w-full min-w-[560px] text-base">
            <caption className="sr-only">League standings</caption>
            <thead>
              <tr className="border-b border-[color:var(--line)] text-left text-sm text-[color:var(--faint)]">
                {th("rank", "Rank", "w-20")}
                {th("team", "Team")}
                {th("w", "W", "text-right")}
                {th("l", "L", "text-right")}
                {th("pct", "PCT", "text-right")}
                {th("diff", "Diff", "text-right")}
                {th("streak", "Streak", "text-center")}
                <th className={isCommish ? "w-24" : "w-8"} aria-hidden="true" />
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const d = pointDiff(t);
                const playoff = groupRank[t.id] <= LEAGUE_CONFIG.qualifiersPerGroup;
                return (
                  <tr key={t.id} onClick={() => onSelectTeam(t.id)} className="group cursor-pointer border-b border-[color:var(--line2)] transition-colors last:border-b-0 hover:bg-[color:var(--hover)]">
                    <td className="px-3 py-3" style={{ boxShadow: playoff ? "inset 5px 0 0 var(--accent)" : "none" }}>
                      <span className="pb-display pl-2 text-4xl">{t.rank}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <button type="button" aria-label={`Open ${t.name} details`} className="flex items-center gap-3 text-left">
                        <TeamBadge team={t} size={36} />
                        <span className="flex flex-col leading-tight">
                          <span className="pb-display hidden text-3xl sm:block">{t.name}</span>
                          <span className="pb-display text-3xl sm:hidden">{t.abbreviation}</span>
                          {grp === "all" && <span className="hidden text-sm text-[color:var(--faint)] md:block">Group {t.group}</span>}
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="hidden sm:inline-flex"><RecruitBadge team={t} compact /></span>
                            {ownTeamId === t.id && <span className="bg-[color:var(--accent)] px-1.5 py-0.5 text-xs font-bold text-[color:var(--accent-fg)]">Your team</span>}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="pb-num px-3 py-3 text-right text-xl font-bold">{t.wins}</td>
                    <td className="pb-num px-3 py-3 text-right text-xl text-[color:var(--mute)]">{t.losses}</td>
                    <td className="pb-num px-3 py-3 text-right">{fmtPct(winPct(t))}</td>
                    <td className={`pb-num px-3 py-3 text-right font-semibold ${d >= 0 ? "text-[color:var(--good)]" : "text-[color:var(--bad)]"}`}>{fmtDiff(d)}</td>
                    <td className="px-3 py-3 text-center"><StreakPill streak={t.streak} /></td>
                    <td className="pr-3 text-[color:var(--dim)] transition-colors group-hover:text-[color:var(--fg)]">
                      <span className="flex items-center justify-end gap-1.5">
                        {isCommish && <EditButton label={`Edit ${t.name}`} onClick={() => ed.openTeam(t)} />}
                        <ChevronRight size={16} aria-hidden="true" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-[color:var(--mute)]">
          <span className="inline-block h-4 w-[5px] bg-[color:var(--accent)]" />
          Top {LEAGUE_CONFIG.qualifiersPerGroup} in each group reach the quarterfinals. Ties break on win percentage, then point differential.
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
 * 4b. Knockout bracket (quarterfinals -> semifinals -> final)
 * ----------------------------------------------------------------------------
 * Stored: QF teamA/teamB + every match's scoreA/scoreB/date/time.
 * Derived at render time: semifinal / final participants (winners of `from`) and `winner`.
 * ========================================================================== */
const ROUND_ORDER = ["qf", "sf", "final"];

function resolveBracket(bracket) {
  const out = (bracket || []).map((m) => ({ ...m }));
  const byId = Object.fromEntries(out.map((m) => [m.id, m]));
  ROUND_ORDER.forEach((r) =>
    out.filter((m) => m.round === r).forEach((m) => {
      if (r === "qf") {
        if (m.teamA && !TEAMS_BY_ID[m.teamA]) m.teamA = null;
        if (m.teamB && !TEAMS_BY_ID[m.teamB]) m.teamB = null;
      } else {
        const [x, y] = m.from || [];
        m.teamA = byId[x] ? byId[x].winner : null;
        m.teamB = byId[y] ? byId[y].winner : null;
      }
      const decided = m.teamA && m.teamB && Number.isFinite(m.scoreA) && Number.isFinite(m.scoreB) && m.scoreA !== m.scoreB;
      m.winner = decided ? (m.scoreA > m.scoreB ? m.teamA : m.teamB) : null;
    })
  );
  return out;
}

/** Apply a patch to one match; downstream matches whose participants changed lose their scores. */
function applyBracketEdit(bracket, id, patch) {
  const before = resolveBracket(bracket);
  let next = bracket.map((m) => (m.id === id ? { ...m, ...patch } : m));
  for (let pass = 0; pass < 3; pass++) {
    const after = resolveBracket(next);
    next = next.map((m, i) => {
      if (m.round === "qf") return m;
      const b = before[i];
      const a = after[i];
      return b.teamA !== a.teamA || b.teamB !== a.teamB ? { ...m, scoreA: null, scoreB: null } : m;
    });
  }
  return next;
}

function seedLabel(m, slot) {
  if (m.round === "qf") {
    const ref = slot === "A" ? m.seedA : m.seedB;
    return ref ? `${ref[1] === "1" ? "Winner" : "Runner-up"} · Group ${ref[0]}` : "TBD";
  }
  return `Winner · ${slot === "A" ? "match 1" : "match 2"}`;
}

function seedsFromStandings(teams) {
  const seeds = {};
  LEAGUE_CONFIG.groups.forEach((g) =>
    teams.filter((t) => t.group === g).sort(compareTeams).slice(0, LEAGUE_CONFIG.qualifiersPerGroup).forEach((t, i) => (seeds[`${g}${i + 1}`] = t.id))
  );
  return seeds;
}

function fillBracket(bracket, teams) {
  const seeds = seedsFromStandings(teams);
  let next = bracket;
  bracket.filter((m) => m.round === "qf").forEach((m) => {
    next = applyBracketEdit(next, m.id, { teamA: seeds[m.seedA] || null, teamB: seeds[m.seedB] || null, scoreA: null, scoreB: null });
  });
  return next;
}
function clearBracket(bracket) {
  return bracket.map((m) => ({ ...m, ...(m.round === "qf" ? { teamA: null, teamB: null } : {}), scoreA: null, scoreB: null }));
}

/** Returns an error string or null. `partial` allows one score at a time (inline admin edits). */
function validateMatch(bracket, id, patch, partial = false) {
  const m = bracket.find((x) => x.id === id);
  if (!m) return "Unknown match.";
  const merged = { ...m, ...patch };
  const after = resolveBracket(applyBracketEdit(bracket, id, patch)).find((x) => x.id === id);
  if (m.round === "qf") {
    if (merged.teamA && merged.teamA === merged.teamB) return "A team can't play itself.";
    for (const slot of ["teamA", "teamB"]) {
      const t = patch[slot];
      const dup = t && bracket.find((x) => x.id !== id && x.round === "qf" && (x.teamA === t || x.teamB === t));
      if (dup) return `${TEAMS_BY_ID[t] ? TEAMS_BY_ID[t].name : t} is already in ${dup.label}.`;
    }
  }
  const hasA = Number.isFinite(merged.scoreA);
  const hasB = Number.isFinite(merged.scoreB);
  if (!partial && hasA !== hasB) return "Enter both scores, or clear both.";
  if (hasA || hasB) {
    if (!after.teamA || !after.teamB) return "Both teams must be set before entering a score.";
    if ((hasA && (!Number.isInteger(merged.scoreA) || merged.scoreA < 0)) || (hasB && (!Number.isInteger(merged.scoreB) || merged.scoreB < 0))) return "Scores must be whole numbers ≥ 0.";
    if (hasA && hasB && merged.scoreA === merged.scoreB) return "Knockout games can't end tied. Include overtime points.";
  }
  if (merged.date && !/^\d{4}-\d{2}-\d{2}$/.test(merged.date)) return "Date must look like 2026-12-05.";
  if (merged.time && !/^\d{2}:\d{2}$/.test(merged.time)) return "Time must look like 20:30.";
  return null;
}

function useBracketEditors() {
  const { commit, ui, notify, data } = usePortal();
  const bracket = data.bracket || [];

  /** Inline / programmatic edit. Returns an error string or undefined. */
  const patchMatch = (id, patch, partial = true) => {
    const err = validateMatch(bracket, id, patch, partial);
    if (err) return err;
    commit((d) => ({ ...d, bracket: applyBracketEdit(d.bracket, id, patch) }));
    return undefined;
  };

  const openMatch = (m) => {
    const isQf = m.round === "qf";
    const teamOpts = [{ value: "", label: "TBD" }, ...[...data.teams].sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)).map((t) => ({ value: t.id, label: `Group ${t.group} · ${t.name}` }))];
    const nm = (id) => (TEAMS_BY_ID[id] ? TEAMS_BY_ID[id].name : "TBD");
    ui.form({
      title: `Edit ${m.label}`,
      subtitle: isQf ? `Slots: ${seedLabel(m, "A")}  vs  ${seedLabel(m, "B")}` : `${nm(m.teamA)} vs ${nm(m.teamB)} (teams come from the winners of the previous round)`,
      deleteLabel: isQf ? "Clear match" : "Clear score",
      onDelete: () => {
        commit((d) => ({ ...d, bracket: applyBracketEdit(d.bracket, m.id, { ...(isQf ? { teamA: null, teamB: null } : {}), scoreA: null, scoreB: null }) }));
        notify(`${m.label} cleared`);
      },
      initial: { teamA: m.teamA || "", teamB: m.teamB || "", scoreA: m.scoreA ?? "", scoreB: m.scoreB ?? "", date: m.date || "", time: m.time || "" },
      fields: [
        ...(isQf ? [{ key: "teamA", label: "Team A", type: "select", options: teamOpts }, { key: "teamB", label: "Team B", type: "select", options: teamOpts }] : []),
        { key: "scoreA", label: "Score · A", type: "number", min: 0, max: 300 },
        { key: "scoreB", label: "Score · B", type: "number", min: 0, max: 300 },
        { key: "date", label: "Date", type: "date" },
        { key: "time", label: "Tip-off (WIB)", type: "time" },
      ],
      onSubmit: (v) => {
        const patch = {
          ...(isQf ? { teamA: v.teamA || null, teamB: v.teamB || null } : {}),
          scoreA: Number.isFinite(v.scoreA) ? v.scoreA : null,
          scoreB: Number.isFinite(v.scoreB) ? v.scoreB : null,
          date: v.date || "",
          time: v.time || "",
        };
        const err = patchMatch(m.id, patch, false);
        if (err) return err;
        notify(`${m.label} updated`);
        return undefined;
      },
    });
  };

  const fill = () =>
    ui.confirm({
      title: "Fill from group standings?",
      message: `Quarterfinal slots are set to the current top ${LEAGUE_CONFIG.qualifiersPerGroup} of every group (A1 vs B2, C1 vs D2, B1 vs A2, D1 vs C2) and all bracket scores are cleared.`,
      confirmLabel: "Fill bracket",
      onConfirm: () => {
        commit((d) => ({ ...d, bracket: fillBracket(d.bracket, d.teams) }));
        notify("Bracket seeded from group standings");
      },
    });
  const clear = () =>
    ui.confirm({
      title: "Clear the bracket?",
      message: "All quarterfinal teams and every bracket score are removed. The slots go back to TBD.",
      confirmLabel: "Clear bracket",
      onConfirm: () => {
        commit((d) => ({ ...d, bracket: clearBracket(d.bracket) }));
        notify("Bracket cleared");
      },
    });

  return { patchMatch, openMatch, fill, clear };
}

function BracketSlot({ teamId, score, win, lose, placeholder, onSelect }) {
  const t = teamId ? TEAMS_BY_ID[teamId] : null;
  const base = "flex min-h-0 flex-1 items-center gap-2 px-2.5 text-left";
  const bar = win ? { boxShadow: "inset 3px 0 0 var(--accent)" } : undefined;
  if (!t) {
    return (
      <div className={`${base} border-t border-[color:var(--line2)] first:border-t-0`} data-slot="empty">
        <span className="grid h-6 w-6 shrink-0 place-items-center border border-dashed border-[color:var(--line3)] text-xs text-[color:var(--dim)]">?</span>
        <span className="min-w-0 leading-tight">
          <span className="pb-display block text-lg font-extrabold tracking-tight text-[color:var(--faint)]">TBD</span>
          <span className="pb-num block truncate text-xs text-[color:var(--dim)]">{placeholder}</span>
        </span>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => onSelect(t.id)} style={bar} className={`${base} w-full border-t border-[color:var(--line2)] transition-colors first:border-t-0 hover:bg-[color:var(--hover)] ${lose ? "opacity-50" : ""}`} data-slot="team">
      <TeamBadge team={t} size={22} />
      <span className={`pb-display min-w-0 flex-1 truncate text-lg font-extrabold leading-none tracking-tight ${win ? "text-[color:var(--fg)]" : "text-[color:var(--soft)]"}`}>{t.name}</span>
      <span className={`pb-num text-lg font-bold ${win ? "pb-accent-text" : "text-[color:var(--mute)]"}`}>{Number.isFinite(score) ? score : ""}</span>
    </button>
  );
}

function BracketMatch({ m, onSelectTeam, isCommish, onEdit }) {
  const when = m.date ? `${fmtDate(m.date, { weekday: "short", month: "short", day: "numeric" })}${m.time ? ` · ${m.time}` : ""}` : "Date TBD";
  return (
    <article aria-label={m.label} className={`${CARD} flex h-[7rem] flex-col overflow-hidden`} data-match={m.id}>
      <header className="flex h-6 shrink-0 items-center justify-between gap-2 border-b border-[color:var(--line2)] bg-[color:var(--sunk)] pl-2.5 pr-1">
        <span className="pb-num truncate text-xs text-[color:var(--faint)]">{m.label}</span>
        <span className="flex items-center gap-1.5">
          <span className="pb-num text-xs text-[color:var(--dim)]">{when}</span>
          {isCommish && (
            <button type="button" onClick={onEdit} aria-label={`Edit ${m.label}`} title={`Edit ${m.label}`} className="grid h-5 w-5 place-items-center text-[color:var(--mute)] hover:text-[color:var(--accent)]"><Pencil size={11} aria-hidden="true" /></button>
          )}
        </span>
      </header>
      <BracketSlot teamId={m.teamA} score={m.scoreA} win={m.winner && m.winner === m.teamA} lose={m.winner && m.winner !== m.teamA} placeholder={seedLabel(m, "A")} onSelect={onSelectTeam} />
      <BracketSlot teamId={m.teamB} score={m.scoreB} win={m.winner && m.winner === m.teamB} lose={m.winner && m.winner !== m.teamB} placeholder={seedLabel(m, "B")} onSelect={onSelectTeam} />
    </article>
  );
}

function Bracket({ cfg, onSelectTeam }) {
  const { isCommish } = usePortal();
  const be = useBracketEditors();
  const matches = useMemo(() => resolveBracket(cfg.bracket), [cfg.bracket, cfg.teams]);
  const qf = matches.filter((m) => m.round === "qf");
  const sf = matches.filter((m) => m.round === "sf");
  const fin = matches.find((m) => m.round === "final");
  const champ = fin && fin.winner ? TEAMS_BY_ID[fin.winner] : null;
  const filled = qf.filter((m) => m.teamA || m.teamB).length;
  const card = (m) => <BracketMatch key={m.id} m={m} onSelectTeam={onSelectTeam} isCommish={isCommish} onEdit={() => be.openMatch(m)} />;
  const stub = <span aria-hidden="true" className="absolute left-[-1.5rem] top-1/2 w-6 border-t border-[color:var(--line3)]" />;
  const heads = [["Round of 8", "Quarterfinals"], ["Round of 4", "Semifinals"], ["Championship", "Grand Final"]];

  return (
    <section id="bracket" className="pb-ink relative scroll-mt-20 overflow-hidden border-b-4 border-[color:var(--ink)]">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader
          title="Bracket"
          subtitle={`Top ${LEAGUE_CONFIG.qualifiersPerGroup} from each group play the quarterfinals. Slots fill in once the group stage ends.`}
          right={
            isCommish && (
              <div className="flex flex-wrap gap-2">
                <AddButton onClick={be.fill}>Fill from standings</AddButton>
                <button type="button" onClick={be.clear} className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]"><RotateCcw size={14} aria-hidden="true" /> Clear</button>
              </div>
            )
          }
        />
        {filled === 0 && !champ && (
          <p className="pb-num mb-4 flex items-center gap-2 text-xs text-[color:var(--faint)]"><Lock size={12} aria-hidden="true" /> Bracket not set. Teams appear after the commissioner seeds it.</p>
        )}
        <p className="pb-num mb-2 text-xs text-[color:var(--faint)] sm:hidden">Swipe sideways to see the full bracket.</p>
        <div className="overflow-x-auto pb-4 pb-scroll">
          <div className="min-w-[900px]">
            <div className="mb-4 grid grid-cols-3 gap-x-12">
              {heads.map(([, b]) => (
                <div key={b}>
                  <h3 className="pb-display text-4xl">{b}</h3>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-x-12">
              {/* Quarterfinals: two pairs, each joined by a bracket line */}
              <div className="flex flex-col gap-6">
                {[qf.slice(0, 2), qf.slice(2, 4)].map((pair, i) => (
                  <div key={i} className="relative flex flex-col gap-4">
                    {pair.map(card)}
                    <span aria-hidden="true" className="absolute bottom-[3.5rem] right-[-1.5rem] top-[3.5rem] w-6 border-y border-r border-[color:var(--line3)]" />
                  </div>
                ))}
              </div>
              {/* Semifinals */}
              <div className="relative flex flex-col gap-6">
                {sf.map((m) => (
                  <div key={m.id} className="flex h-[15rem] items-center">
                    <div className="relative w-full">{stub}{card(m)}</div>
                  </div>
                ))}
                <span aria-hidden="true" className="absolute bottom-[7.5rem] right-[-1.5rem] top-[7.5rem] w-6 border-y border-r border-[color:var(--line3)]" />
              </div>
              {/* Final */}
              <div className="flex h-[31.5rem] items-center">
                {fin && <div className="relative w-full">{stub}{card(fin)}</div>}
              </div>
            </div>
          </div>
        </div>
        <div className={`${CARD} mt-6 flex items-center gap-4 p-5`} aria-live="polite">
          <span className="grid h-12 w-12 shrink-0 place-items-center border border-[color:var(--accent)] bg-[color:var(--accent-glow)]"><Trophy size={22} className="pb-accent-text" aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className={EYEBROW}>{cfg.seasonLabel} champion</p>
            {champ ? (
              <div className="pb-display mt-1 flex items-center gap-3 text-4xl font-extrabold leading-none tracking-tight"><TeamBadge team={champ} size={34} /> {champ.name}</div>
            ) : (
              <p className="pb-display mt-1 text-4xl font-extrabold leading-none tracking-tight text-[color:var(--dim)]">To be decided</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---- Admin: Bracket tab --------------------------------------------------------------------- */
function AdminBracket() {
  const { data } = usePortal();
  const be = useBracketEditors();
  const matches = resolveBracket(data.bracket || []);
  const nm = (id) => (TEAMS_BY_ID[id] ? TEAMS_BY_ID[id].name : "TBD");
  const teamOpts = [{ value: "", label: "TBD" }, ...[...data.teams].sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)).map((t) => ({ value: t.id, label: `${t.group} · ${t.name}` }))];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-[color:var(--mute)]">Seed the quarterfinals, enter scores and dates. Semifinal and final teams are filled in automatically from the winners; changing a result clears the later rounds that depended on it.</p>
        <span className="flex gap-2">
          <AddButton onClick={be.fill}>Fill from standings</AddButton>
          <button type="button" onClick={be.clear} className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]"><RotateCcw size={14} aria-hidden="true" /> Clear</button>
        </span>
      </div>
      <div className={`${CARD} overflow-x-auto pb-scroll`}>
        <table className={`${ADM_TABLE} min-w-[980px]`}>
          <caption className="sr-only">Playoff bracket</caption>
          <thead className={ADM_THEAD}><tr><th className={ADM_TH}>Match</th><th className={ADM_TH}>Team A</th><th className={ADM_TH}>Score A</th><th className={ADM_TH}>Score B</th><th className={ADM_TH}>Team B</th><th className={ADM_TH}>Date</th><th className={ADM_TH}>Time</th><th className={ADM_TH}>Winner</th></tr></thead>
          <tbody>
            {matches.map((m) => {
              const qf = m.round === "qf";
              return (
                <tr key={m.id} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                  <td className="whitespace-nowrap px-3 py-2 font-semibold">{m.label}{qf && <span className="block text-xs font-normal text-[color:var(--faint)]">{m.seedA} vs {m.seedB}</span>}</td>
                  <td className="min-w-[190px] px-1">{qf ? <EditableCell label={`${m.label} team A`} value={m.teamA || ""} options={teamOpts} onCommit={(v) => be.patchMatch(m.id, { teamA: v || null })} /> : <span className="px-2 text-[color:var(--mute)]">{nm(m.teamA)}</span>}</td>
                  <td className="w-24 px-1"><EditableCell label={`${m.label} score A`} type="number" min={0} max={300} allowEmpty value={m.scoreA ?? ""} onCommit={(v) => be.patchMatch(m.id, { scoreA: v })} /></td>
                  <td className="w-24 px-1"><EditableCell label={`${m.label} score B`} type="number" min={0} max={300} allowEmpty value={m.scoreB ?? ""} onCommit={(v) => be.patchMatch(m.id, { scoreB: v })} /></td>
                  <td className="min-w-[190px] px-1">{qf ? <EditableCell label={`${m.label} team B`} value={m.teamB || ""} options={teamOpts} onCommit={(v) => be.patchMatch(m.id, { teamB: v || null })} /> : <span className="px-2 text-[color:var(--mute)]">{nm(m.teamB)}</span>}</td>
                  <td className="w-36 px-1"><EditableCell label={`${m.label} date`} value={m.date || ""} onCommit={(v) => be.patchMatch(m.id, { date: v })} /></td>
                  <td className="w-24 px-1"><EditableCell label={`${m.label} time`} value={m.time || ""} onCommit={(v) => be.patchMatch(m.id, { time: v })} /></td>
                  <td className="px-3 font-bold pb-accent-text">{m.winner ? nm(m.winner) : <span className="font-normal text-[color:var(--dim)]">—</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. Schedule
 * ========================================================================== */
function StreamBadge({ game }) {
  const s = game.stream || { status: "none" };
  if (s.status === "live")
    return (
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="pb-accent-bg pb-display inline-flex items-center gap-2 px-3 py-1.5 text-sm font-extrabold tracking-tight hover:brightness-110">
        <span className="pb-dot inline-block h-1.5 w-1.5 rounded-full bg-black" /> Watch stream
      </a>
    );
  if (s.status === "scheduled")
    return (
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-3 py-1.5 text-sm font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]">
        <Tv size={14} aria-hidden="true" /> Watch stream
        <span className="pb-num hidden text-xs font-normal normal-case tracking-normal text-[color:var(--faint)] sm:inline">· {s.channel}</span>
      </a>
    );
  if (s.status === "vod")
    return (
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="pb-display inline-flex items-center gap-2 px-1 py-1.5 text-sm font-extrabold tracking-tight text-[color:var(--mute)] hover:text-[color:var(--fg)]">
        <Tv size={14} aria-hidden="true" /> Replay
      </a>
    );
  return <span className="pb-num inline-flex items-center gap-2 px-1 py-1.5 text-xs text-[color:var(--dim)]">No stream</span>;
}

function GameCard({ game }) {
  const { isCommish } = usePortal();
  const ge = useGameEditors();
  const [open, setOpen] = useState(false);
  const hasQ = Array.isArray(game.homeQ) && Array.isArray(game.awayQ) && game.homeQ.length === 4;
  const home = TEAMS_BY_ID[game.home];
  const away = TEAMS_BY_ID[game.away];
  const final = game.status === "final";
  const live = game.status === "live";
  const hw = final && game.homeScore > game.awayScore;
  const aw = final && game.awayScore > game.homeScore;
  const teamBlock = (t, side, win, lose) => (
    <div className={`flex min-w-0 flex-1 items-center gap-3 ${side === "right" ? "flex-row-reverse text-right" : ""} ${lose ? "opacity-55" : ""}`}>
      <TeamBadge team={t} size={44} />
      <div className="min-w-0">
        <span className="sr-only">{side === "right" ? "Away" : "Home"}</span>
        <p className={`pb-display truncate text-3xl ${win ? "" : "text-[color:var(--soft)]"}`}>
          <span className="hidden sm:inline">{t.name}</span>
          <span className="sm:hidden">{t.abbreviation}</span>
        </p>
        <p className="pb-num mt-0.5 text-sm text-[color:var(--faint)]">{t.wins}-{t.losses}</p>
      </div>
    </div>
  );
  const score = (n, win) => (
    <span className={`pb-display text-5xl ${win ? "" : "text-[color:var(--dim)]"}`}>{n}</span>
  );

  return (
    <article className="pb-fade-up border-t border-[color:var(--line)] py-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        {live ? (
          <span className="pb-num flex items-center gap-2 text-[color:var(--accent)]">
            <span className="pb-dot inline-block h-2 w-2 rounded-full bg-[color:var(--accent)]" /> Live, {game.quarter} {game.clock}
          </span>
        ) : final ? (
          <span className="pb-num text-[color:var(--mute)]">Final</span>
        ) : (
          <span className="pb-num flex items-center gap-1.5 text-[color:var(--mute)]"><Clock size={13} aria-hidden="true" /> {game.time} {game.tz}</span>
        )}
        {game.featured && <span className="text-[color:var(--accent)]">{game.featured}</span>}
      </div>

      <div className="mt-3 flex items-center gap-3">
        {teamBlock(home, "left", hw, aw)}
        <div className="flex shrink-0 items-center gap-2">
          {final || live ? (
            <>
              {score(game.homeScore, hw || (live && game.homeScore > game.awayScore))}
              <span className="text-[color:var(--dim)]">:</span>
              {score(game.awayScore, aw || (live && game.awayScore > game.homeScore))}
            </>
          ) : (
            <span className="pb-display text-3xl text-[color:var(--dim)]">vs</span>
          )}
        </div>
        {teamBlock(away, "right", aw, hw)}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex items-center gap-1.5 text-sm text-[color:var(--mute)]"><MapPin size={13} aria-hidden="true" /> {game.court}, {game.server} server</p>
        <div className="flex items-center gap-2">
          <StreamBadge game={game} />
          {final && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls={`box-${game.id}`}
              className="pb-display inline-flex items-center gap-1.5 px-2 py-1.5 text-xl text-[color:var(--soft)] hover:text-[color:var(--fg)]"
            >
              Box score <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {isCommish && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border border-dashed border-[color:var(--accent-line)] bg-[color:var(--accent-glow)] px-3 py-2">
          <span className="mr-auto text-sm font-semibold pb-accent-text">Commissioner</span>
          {!final && (
            <button type="button" onClick={() => ge.openLogScore(game)} className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-1.5 px-3 py-1.5 text-lg hover:brightness-110">
              <Flag size={13} aria-hidden="true" /> Log score
            </button>
          )}
          <EditButton label="Edit game" onClick={() => ge.openEdit(game)} />
          <EditButton label="Delete game" icon={Trash2} danger onClick={() => ge.remove(game)} />
        </div>
      )}

      {final && (
        <div id={`box-${game.id}`} className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden">
            <div className="mt-3 bg-[color:var(--sunk)] p-4">
              <table className="pb-num w-full text-sm">
                <thead>
                  <tr className="text-left text-[color:var(--faint)]">
                    <th className="py-1 font-medium">Team</th>
                    {(hasQ ? ["Q1", "Q2", "Q3", "Q4"] : []).map((q) => <th key={q} className="py-1 text-right font-medium">{q}</th>)}
                    <th className="py-1 text-right font-medium">T</th>
                  </tr>
                </thead>
                <tbody>
                  {[[home, game.homeQ, game.homeScore, hw], [away, game.awayQ, game.awayScore, aw]].map(([t, q, total, win]) => (
                    <tr key={t.id} className="border-t border-[color:var(--line2)]">
                      <td className={`py-1.5 font-bold ${win ? "" : "text-[color:var(--mute)]"}`}>{t.abbreviation}</td>
                      {(hasQ ? q : []).map((v, i) => <td key={i} className="py-1.5 text-right text-[color:var(--mute)]">{v}</td>)}
                      <td className={`py-1.5 text-right font-bold ${win ? "" : "text-[color:var(--mute)]"}`}>{total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {game.mvp && (
                <div className="mt-3 flex items-center gap-3 border-t border-[color:var(--line2)] pt-3">
                  <InitialChip name={game.mvp} size={32} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold pb-accent-text">Game MVP</p>
                    <p className="truncate text-sm font-semibold">{game.mvp}</p>
                  </div>
                  <p className="pb-num ml-auto text-right text-sm text-[color:var(--mute)]">{game.mvpLine}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

function Schedule({ cfg }) {
  const { isCommish } = usePortal();
  const ge = useGameEditors();
  const [tab, setTab] = useState("upcoming");
  const upcoming = useMemo(() => cfg.schedule.filter((g) => g.status !== "final").sort(byAsc), [cfg.schedule]);
  const completed = useMemo(() => cfg.schedule.filter((g) => g.status === "final").sort(byDesc), [cfg.schedule]);
  const list = tab === "upcoming" ? upcoming : completed;
  const groups = useMemo(() => {
    const map = new Map();
    list.forEach((g) => map.set(g.date, [...(map.get(g.date) || []), g]));
    return [...map.entries()];
  }, [list]);

  return (
    <section id="schedule" className="pb-chalk scroll-mt-20 border-b-4 border-[color:var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader
          title="Schedule"
          subtitle="Times are WIB (UTC+7). Games run on private Singapore servers."
          right={
            <div className="flex flex-col gap-4 lg:items-end">
              {isCommish && <AddButton onClick={ge.openNew}>Add game</AddButton>}
              <Segmented
                label="Schedule filter"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "upcoming", label: "Upcoming", count: upcoming.length },
                  { value: "completed", label: "Results", count: completed.length },
                ]}
              />
            </div>
          }
        />
        {groups.length === 0 && (
          <div className="border-y-2 border-[color:var(--fg)] py-12">
            <p className="pb-display text-4xl">No games scheduled</p>
            <p className="mt-2 text-base text-[color:var(--mute)]">{isCommish ? "Use Add game to schedule one." : "The next tip-off isn't scheduled yet."}</p>
          </div>
        )}
        <div key={tab} className="space-y-10">
          {groups.map(([date, games]) => {
            const rel = relLabel(date, cfg.asOfDate);
            return (
              <div key={date} className="grid gap-4 border-t-2 border-[color:var(--fg)] pt-5 lg:grid-cols-[13rem_1fr] lg:gap-10">
                <div>
                  <p className="pb-display text-5xl lg:text-6xl">{fmtDate(date, { weekday: "short" })} {fmtDate(date, { day: "numeric" })}</p>
                  <p className="mt-1 text-sm font-semibold text-[color:var(--mute)]">{rel ? `${rel}, ` : ""}{fmtDate(date, { month: "long" })}</p>
                </div>
                <div>{games.map((g) => <GameCard key={g.id} game={g} />)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 6. Stat leaders
 * ========================================================================== */
function StatLeaders({ cfg, onSelectTeam }) {
  const { isCommish, data, commit, ui, notify } = usePortal();
  const [cat, setCat] = useState(cfg.statCategories[0].key);
  const meta = cfg.statCategories.find((c) => c.key === cat);
  // _i = index in the stored array so edits hit the right row even after sorting by value.
  const rows = (data.statLeaders[cat] || [])
    .map((r, i) => ({ ...r, _i: i }))
    .filter((r) => TEAMS_BY_ID[r.teamId])
    .sort((a, b) => b.value - a.value);
  const [first, ...rest] = rows;

  const patchRows = (fn) => commit((d) => ({ ...d, statLeaders: { ...d.statLeaders, [cat]: fn(d.statLeaders[cat] || []) } }));
  const openLeader = (row) =>
    ui.form({
      title: row ? `Edit ${meta.key} Leader` : `Add ${meta.key} Leader`,
      subtitle: meta.full,
      deleteLabel: "Remove from board",
      onDelete: row ? () => { patchRows((a) => a.filter((_, i) => i !== row._i)); notify("Leader removed"); } : undefined,
      initial: row
        ? { username: row.username, robloxUserId: row.robloxUserId ?? "", teamId: row.teamId, gp: row.gp, value: row.value }
        : { username: "", robloxUserId: "", teamId: cfg.teams[0]?.id, gp: 12, value: "" },
      fields: [
        { key: "username", label: "Roblox username", required: true, maxLength: 20 },
        { key: "teamId", label: "Team", type: "select", options: cfg.teams.map((t) => ({ value: t.id, label: t.name })) },
        { key: "gp", label: "Games played (GP)", type: "number", min: 0, max: 200, required: true },
        { key: "value", label: `${meta.key} value`, type: "number", step: "0.1", min: 0, max: meta.suffix === "%" ? 100 : 200, required: true },
        { key: "robloxUserId", label: "Roblox user ID (optional, for avatar)", type: "number", min: 1, full: true },
      ],
      onSubmit: (v) => {
        const entry = { username: v.username, teamId: v.teamId, gp: v.gp, value: v.value };
        if (v.robloxUserId) entry.robloxUserId = v.robloxUserId;
        patchRows((a) => (row ? a.map((r, i) => (i === row._i ? { ...r, ...entry, robloxUserId: entry.robloxUserId } : r)) : [...a, entry]));
        notify(row ? "Leader updated" : "Leader added");
        return undefined;
      },
    });
  const rowControls = (r) => (
    <span className="flex shrink-0 items-center gap-1.5 pr-3">
      <EditButton label={`Edit ${r.username}`} onClick={() => openLeader(r)} />
      <EditButton label={`Remove ${r.username}`} icon={Trash2} danger onClick={() => ui.confirm({ title: "Remove leader?", message: `${r.username} will be removed from the ${meta.key} board.`, confirmLabel: "Remove", onConfirm: () => { patchRows((a) => a.filter((_, i) => i !== r._i)); notify("Leader removed"); } })} />
    </span>
  );
  const fmt = (v) => `${v.toFixed(meta.decimals)}${meta.suffix || ""}`;
  const firstTeam = first ? TEAMS_BY_ID[first.teamId] : null;

  return (
    <section id="stats" className="pb-ink scroll-mt-20 border-b-4 border-[color:var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader title="Stat leaders" subtitle="Per-game averages, regular season." right={isCommish && <AddButton onClick={() => openLeader(null)}>Add {meta.key} leader</AddButton>} />
        <div className="mb-8">
          <Segmented label="Stat category" value={cat} onChange={setCat} options={cfg.statCategories.map((c) => ({ value: c.key, label: c.label }))} />
        </div>

        {!first && (
          <div className="border-y-2 border-[color:var(--fg)] py-12">
            <p className="pb-display text-4xl">No {meta.key} leaders yet</p>
            <p className="mt-2 text-sm text-[color:var(--mute)]">{isCommish ? "Use Add leader to start this board." : "Stats appear after the first games are logged."}</p>
          </div>
        )}
        {first && (
          <div key={cat} className="pb-fade-up grid gap-4 lg:grid-cols-12">
            <div className="relative overflow-hidden border-t-8 bg-[color:var(--panel)] p-5 lg:col-span-5" style={{ borderTopColor: firstTeam.primaryColor }}>
              <p className="relative mb-4 flex items-center gap-2 text-sm font-semibold pb-accent2-text"><Target size={14} aria-hidden="true" /> League leader, {meta.full.toLowerCase()}</p>
              <div className="relative flex gap-4">
                <div className="w-32 shrink-0 sm:w-36">
                  <RobloxAvatar userId={first.robloxUserId} username={first.username} />
                </div>
                <div className="min-w-0 self-end">
                  <h3 className="pb-display break-words text-3xl font-extrabold leading-[0.95] tracking-tight sm:text-4xl">{first.username}</h3>
                  <button type="button" onClick={() => onSelectTeam(firstTeam.id)} className="mt-3 inline-flex items-center gap-2 text-left hover:opacity-80">
                    <TeamBadge team={firstTeam} size={26} />
                    <span className="text-sm text-[color:var(--soft)]">{firstTeam.name}</span>
                  </button>
                  {isCommish && (
                    <div className="mt-3 flex gap-1.5">
                      <EditButton label={`Edit ${first.username}`} onClick={() => openLeader(first)} />
                      <EditButton label={`Remove ${first.username}`} icon={Trash2} danger onClick={() => ui.confirm({ title: "Remove leader?", message: `${first.username} will be removed from the ${meta.key} board.`, confirmLabel: "Remove", onConfirm: () => { patchRows((a) => a.filter((_, i) => i !== first._i)); notify("Leader removed"); } })} />
                    </div>
                  )}
                </div>
              </div>
              <div className="relative mt-6 flex items-end justify-between border-t border-[color:var(--line)] pt-4">
                <div>
                  <p className="pb-display text-[7rem] leading-[.82] sm:text-[9rem]">{fmt(first.value)}</p>
                  <p className="pb-display mt-3 text-2xl text-[color:var(--mute)]">{meta.key}</p>
                </div>
                <div className="text-right">
                  <p className="pb-num text-xs text-[color:var(--faint)]">GP</p>
                  <p className="pb-num text-2xl font-bold">{first.gp}</p>
                </div>
              </div>
            </div>

            <div className={`${CARD} lg:col-span-7`}>
              <div className="pb-num flex items-center border-b border-[color:var(--line)] bg-[color:var(--sunk)] px-4 py-3 text-xs text-[color:var(--faint)]">
                <span className="w-8">#</span>
                <span className="flex-1">Player</span>
                <span className="w-10 text-right">GP</span>
                <span className="w-20 text-right">{meta.key}</span>
              </div>
              <ol>
                {rest.map((r, i) => {
                  const t = TEAMS_BY_ID[r.teamId];
                  const pct = Math.max(8, (r.value / first.value) * 100);
                  return (
                    <li key={`${r.username}-${i}`} className="flex items-stretch border-b border-[color:var(--line2)] last:border-b-0">
                      <button type="button" onClick={() => onSelectTeam(t.id)} className="group relative flex min-w-0 flex-1 items-center px-4 py-3.5 text-left hover:bg-[color:var(--hover)]">
                        <span className="pb-num w-8 text-sm text-[color:var(--faint)]">{i + 2}</span>
                        <span className="flex min-w-0 flex-1 items-center gap-3">
                          <InitialChip name={r.username} size={34} color={t.primaryColor} />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{r.username}</span>
                            <span className="mt-0.5 flex items-center gap-2">
                              <TeamBadge team={t} size={16} />
                              <span className="pb-num text-xs text-[color:var(--faint)]">{t.abbreviation}</span>
                            </span>
                          </span>
                        </span>
                        <span className="pb-num w-10 text-right text-sm text-[color:var(--mute)]">{r.gp}</span>
                        <span className="pb-num w-20 text-right text-lg font-bold">{fmt(r.value)}</span>
                        <span aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] transition-all duration-500" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${t.primaryColor}, transparent)` }} />
                      </button>
                      {isCommish && <span className="flex items-center bg-[color:var(--panel)]">{rowControls(r)}</span>}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ============================================================================
 * 7. Rulebook
 * ========================================================================== */
function Highlight({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  return parts.map((p, i) =>
    p.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="bg-transparent pb-accent-text underline decoration-[var(--accent)] decoration-2 underline-offset-2">{p}</mark>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}

function Rulebook({ cfg }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [openIds, setOpenIds] = useState(() => new Set([cfg.rules[0]?.items[0]?.id]));
  const q = query.trim().toLowerCase();

  const visible = useMemo(
    () =>
      cfg.rules
        .map((c, ci) => ({
          ...c,
          ci,
          items: c.items
            .map((it, ii) => ({ ...it, ii }))
            .filter((it) => (cat === "all" || cat === c.id) && (!q || `${it.title} ${it.body}`.toLowerCase().includes(q))),
        }))
        .filter((c) => c.items.length),
    [cfg.rules, cat, q]
  );
  const total = visible.reduce((s, c) => s + c.items.length, 0);

  useEffect(() => {
    if (q) setOpenIds(new Set(visible.flatMap((c) => c.items.map((i) => i.id))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat]);

  const toggle = (id) =>
    setOpenIds((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <section id="rules" className="pb-chalk scroll-mt-20 border-b-4 border-[color:var(--ink)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader title="Rulebook" subtitle="Search by keyword or pick a category." />
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <label className="relative block">
              <span className="sr-only">Search the rulebook</span>
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--faint)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rules, e.g. ping or forfeit"
                className="w-full border border-[color:var(--line)] bg-[color:var(--panel)] py-2.5 pl-9 pr-3 text-sm text-[color:var(--fg)] placeholder:text-[color:var(--dim)] focus:border-[color:var(--accent2)] focus:outline-none"
              />
            </label>
            <div className="flex gap-2 overflow-x-auto pb-scroll lg:flex-col lg:overflow-visible" role="group" aria-label="Rule category">
              {[{ id: "all", title: "All rules", icon: null }, ...cfg.rules].map((c) => {
                const on = cat === c.id;
                const Icon = c.icon ? RULE_ICONS[c.icon] : BookOpen;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCat(c.id)}
                    className={`flex shrink-0 items-center gap-3 border px-3 py-2.5 text-left transition-colors lg:w-full ${on ? "border-[color:var(--accent)] bg-[color:var(--hover)] text-[color:var(--fg)]" : "border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--mute)] hover:bg-[color:var(--hover)] hover:text-[color:var(--fg)]"}`}
                  >
                    <Icon size={16} className={on ? "pb-accent-text" : ""} aria-hidden="true" />
                    <span className="pb-display whitespace-nowrap text-lg font-extrabold leading-none tracking-tight lg:whitespace-normal">{c.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="hidden items-center justify-between lg:flex">
              <span className="pb-num text-xs text-[color:var(--faint)]">{total} rule{total === 1 ? "" : "s"}</span>
              <span className="flex gap-3 text-xs">
                <button type="button" className="text-[color:var(--mute)] underline-offset-2 hover:text-[color:var(--fg)] hover:underline" onClick={() => setOpenIds(new Set(visible.flatMap((c) => c.items.map((i) => i.id))))}>Expand all</button>
                <button type="button" className="text-[color:var(--mute)] underline-offset-2 hover:text-[color:var(--fg)] hover:underline" onClick={() => setOpenIds(new Set())}>Collapse all</button>
              </span>
            </div>
          </div>

          <div className="space-y-8">
            {visible.length === 0 && (
              <div className="border-y-2 border-[color:var(--fg)] py-12">
                <p className="pb-display text-4xl">No rules found</p>
                <p className="mt-2 text-sm text-[color:var(--mute)]">Nothing matches “{query}”. Try another keyword.</p>
                <button type="button" onClick={() => { setQuery(""); setCat("all"); }} className="pb-cut pb-accent-bg pb-display mt-5 px-5 py-2 text-base font-extrabold tracking-tight">Clear search</button>
              </div>
            )}
            {visible.map((c) => {
              const Icon = RULE_ICONS[c.icon] || Gavel;
              return (
                <div key={c.id}>
                  <div className="mb-3 flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center border border-[color:var(--line)] bg-[color:var(--panel)]"><Icon size={16} className="pb-accent-text" aria-hidden="true" /></span>
                    <div>
                      <h3 className="pb-display text-4xl">{c.title}</h3>
                      <p className="mt-1 text-sm text-[color:var(--mute)]">{c.summary}</p>
                    </div>
                  </div>
                  <ul className="divide-y divide-[color:var(--line2)] border-y-2 border-[color:var(--fg)]">
                    {c.items.map((it) => {
                      const isOpen = openIds.has(it.id);
                      return (
                        <li key={it.id}>
                          <h4>
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={`panel-${it.id}`}
                              id={`btn-${it.id}`}
                              onClick={() => toggle(it.id)}
                              className="flex w-full items-center gap-4 px-4 py-4 text-left hover:bg-[color:var(--hover)]"
                            >
                              <span className="pb-num w-10 shrink-0 text-sm font-semibold text-[color:var(--faint)]">{c.ci + 1}.{it.ii + 1}</span>
                              <span className="flex-1 text-lg font-semibold"><Highlight text={it.title} query={query} /></span>
                              <ChevronDown size={16} className={`shrink-0 text-[color:var(--faint)] transition-transform ${isOpen ? "rotate-180 text-[color:var(--fg)]" : ""}`} aria-hidden="true" />
                            </button>
                          </h4>
                          <div id={`panel-${it.id}`} role="region" aria-labelledby={`btn-${it.id}`} className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                            <div className="overflow-hidden">
                              <p className="pb-4 pl-[4.5rem] pr-6 text-sm leading-relaxed text-[color:var(--mute)]">
                                <Highlight text={it.body} query={query} />
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 8. Staff
 * ========================================================================== */
function StaffCard({ s, color, onCopy, onEdit, onDelete }) {
  const [copied, setCopied] = useState(false);
  const Icon = DEPT_ICONS[s.department] || Crown;
  const handle = `@${s.discordTag}`;
  const copy = async () => {
    const ok = await copyText(handle);
    if (ok) {
      setCopied(true);
      onCopy(`Copied ${handle}`);
      setTimeout(() => setCopied(false), 1800);
    } else {
      onCopy("Couldn't copy. Select the handle manually.");
    }
  };
  return (
    <article className="group relative grid gap-x-6 gap-y-3 border-b border-[color:var(--line)] py-5 pl-5 md:grid-cols-[minmax(0,1fr)_auto]">
      <span aria-hidden="true" className="absolute bottom-5 left-0 top-5 w-1" style={{ background: color }} />
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-sm font-semibold" style={{ color }}>
          <Icon size={14} aria-hidden="true" /> {s.role}
        </p>
        <h3 className="pb-display mt-1 break-words text-4xl">{s.robloxUsername}</h3>
        <p className="mt-1 text-sm text-[color:var(--faint)]">{s.displayName}, {s.department}</p>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-[color:var(--mute)]">{s.bio}</p>
      </div>
      <div className="flex flex-row items-center gap-2 md:flex-col md:items-end">
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy Discord handle ${handle}`}
          className="flex items-center gap-2 border border-[color:var(--line3)] px-3 py-2 text-left transition-colors hover:border-[color:var(--fg)]"
        >
          <span className="pb-num text-sm">{copied ? "Copied" : handle}</span>
          {copied ? <Check size={14} className="shrink-0 text-[color:var(--good)]" aria-hidden="true" /> : <Copy size={14} className="shrink-0 text-[color:var(--faint)]" aria-hidden="true" />}
        </button>
        <span className="flex items-center gap-1.5 text-sm text-[color:var(--faint)]"><Globe size={12} aria-hidden="true" /> {s.region}</span>
        {(onEdit || onDelete) && (
          <span className="flex gap-1.5">
            {onEdit && <EditButton label={s.department === "Franchise Owners" ? `Edit ${s.displayName} franchise` : `Edit ${s.robloxUsername}`} onClick={onEdit} />}
            {onDelete && <EditButton label={`Remove ${s.robloxUsername}`} icon={Trash2} danger onClick={onDelete} />}
          </span>
        )}
      </div>
    </article>
  );
}

function Staff({ cfg, onCopy }) {
  const { isCommish, commit, ui, notify } = usePortal();
  const teamEd = useTeamEditors();
  const [dept, setDept] = useState("all");
  const depts = Object.keys(cfg.departmentColors);
  const staffDepts = depts.filter((d) => d !== "Franchise Owners");
  const list = cfg.staff.filter((s) => dept === "all" || s.department === dept);

  const openStaff = (member) =>
    ui.form({
      title: member ? "Edit Staff Member" : "Add Staff Member",
      submitLabel: member ? "Save Staff" : "Add Staff",
      deleteLabel: "Remove staff",
      onDelete: member ? () => { commit((d) => ({ ...d, staff: d.staff.filter((x) => x.id !== member.id) })); notify(`${member.robloxUsername} removed`); } : undefined,
      initial: member ? { ...member } : { robloxUsername: "", displayName: "", robloxUserId: "", discordTag: "", role: "", department: staffDepts[0], region: "WIB · UTC+7", bio: "" },
      fields: [
        { key: "robloxUsername", label: "Roblox username", required: true, maxLength: 20 },
        { key: "displayName", label: "Display name", required: true, maxLength: 24 },
        { key: "role", label: "Role title", required: true, maxLength: 36 },
        { key: "department", label: "Department", type: "select", options: staffDepts },
        { key: "discordTag", label: "Discord handle", required: true, maxLength: 32, hint: "Without the @." },
        { key: "region", label: "Timezone badge", required: true, placeholder: "WIB · UTC+7" },
        { key: "bio", label: "Bio", type: "textarea", maxLength: 220 },
      ],
      onSubmit: (v) => {
        if (!/^[A-Za-z0-9_]{3,20}$/.test(v.robloxUsername)) return "Roblox username must be 3–20 letters, numbers or underscores.";
        const tag = v.discordTag.replace(/^@/, "");
        if (tag.length < 2) return "Discord handle is too short.";
        const entry = { ...v, discordTag: tag, id: member ? member.id : uid("st") };
        commit((d) => ({ ...d, staff: member ? d.staff.map((x) => (x.id === member.id ? entry : x)) : [...d.staff, entry] }));
        notify(member ? "Staff updated" : "Staff added");
        return undefined;
      },
    });
  return (
    <section id="staff" className="pb-ink relative scroll-mt-20 overflow-hidden border-b-4 border-[color:var(--ink)]">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeader
          title="Staff"
          subtitle="Commissioners, referees, media, broadcasters and franchise owners. Tap a handle to copy it."
          right={isCommish && <AddButton onClick={() => openStaff(null)}>Add staff</AddButton>}
        />
        <div className="mb-8">
          <Segmented
            label="Staff department filter"
            value={dept}
            onChange={setDept}
            options={[
              { value: "all", label: "Everyone", count: cfg.staff.length },
              ...depts.map((d) => ({ value: d, label: d, count: cfg.staff.filter((s) => s.department === d).length })),
            ]}
          />
        </div>
        <div key={dept} className="pb-fade-up grid gap-x-14 border-t-2 border-[color:var(--fg)] xl:grid-cols-2">
          {list.map((s) => (
            <StaffCard
              key={s.id}
              s={s}
              color={cfg.departmentColors[s.department] || "#E5B567"}
              onCopy={onCopy}
              onEdit={isCommish ? () => (s.teamId ? teamEd.openTeam(cfg.teams.find((t) => t.id === s.teamId)) : openStaff(s)) : undefined}
              onDelete={isCommish && !s.teamId ? () => ui.confirm({ title: "Remove staff member?", message: `${s.robloxUsername} will be removed from the directory.`, confirmLabel: "Remove", onConfirm: () => { commit((d) => ({ ...d, staff: d.staff.filter((x) => x.id !== s.id) })); notify(`${s.robloxUsername} removed`); } }) : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * League Portal: persisted data, auth, dialogs
 * ----------------------------------------------------------------------------
 * Edits made by the Commissioner / Franchise Owners are saved to localStorage
 * under STORAGE_KEY and layered over LEAGUE_CONFIG. Nothing is written until
 * the first edit, so changing the defaults above still shows up for visitors
 * who have never edited. If you do edit and later change the defaults, use
 * "Reset to Default" in the Commissioner toolbar (or bump the key below).
 * ========================================================================== */
const STORAGE_KEY = "pbl-league-data-v2";
const SESSION_KEY = "pbl-league-session-v1";
const EDITABLE_KEYS = ["teams", "schedule", "statLeaders", "staff", "bracket"];
const POSITIONS = ["PG", "SG", "SF", "PF", "C"];
const PLAYER_ROLES = ["Captain", "Starter", "Sixth Man", "Bench"];

const PortalContext = React.createContext(null);
const usePortal = () => React.useContext(PortalContext);

const clone = (v) => JSON.parse(JSON.stringify(v));
const defaultData = () => clone(Object.fromEntries(EDITABLE_KEYS.map((k) => [k, LEAGUE_CONFIG[k]])));
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const normalizeData = (d) => ({
  ...d,
  teams: d.teams.map((t) => ({ roster: [], motto: "", recruitment: "Open Tryouts", ...t, group: LEAGUE_CONFIG.groups.includes(t.group) ? t.group : LEAGUE_CONFIG.groups[0] })),
  bracket: Array.isArray(d.bracket) && d.bracket.length ? d.bracket : clone(LEAGUE_CONFIG.bracket),
});

function loadData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const ok =
        p && Array.isArray(p.teams) && p.teams.length && Array.isArray(p.schedule) &&
        Array.isArray(p.staff) && p.statLeaders && typeof p.statLeaders === "object";
      if (ok) return normalizeData(p);
    }
  } catch (e) {
    /* storage blocked or corrupt: fall back to defaults */
  }
  return normalizeData(defaultData());
}
function loadSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
function saveLS(key, value) {
  try {
    if (value == null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* ignore: edits still work for this page view */
  }
}

/** Franchise Owners appear in #staff as a derived department (edited via their team). */
const ownerStaff = (teams) =>
  teams
    .filter((t) => t.owner)
    .map((t) => ({
      id: `owner-${t.id}`,
      teamId: t.id,
      robloxUsername: t.owner,
      displayName: t.name,
      robloxUserId: t.ownerUserId,
      discordTag: t.ownerDiscord || t.owner,
      role: `Owner · ${t.abbreviation}`,
      department: "Franchise Owners",
      region: `Group ${t.group}`,
      bio: t.motto ? `“${t.motto}” Owner of the ${t.name}.` : `Owner of the ${t.name}.`,
    }));

/* ---- game result bookkeeping -------------------------------------------- */
// A game with `applied` has already been added to team W/L + points. Seed games have no
// `applied` flag (their results are already baked into the default team records).
const teamDelta = (t, g, sign) => {
  const isHome = t.id === g.home;
  const isAway = t.id === g.away;
  if (!isHome && !isAway) return t;
  const my = isHome ? g.homeScore : g.awayScore;
  const opp = isHome ? g.awayScore : g.homeScore;
  const nz = (n) => Math.max(0, n);
  return {
    ...t,
    wins: nz(t.wins + sign * (my > opp ? 1 : 0)),
    losses: nz(t.losses + sign * (my < opp ? 1 : 0)),
    pointsFor: nz(t.pointsFor + sign * my),
    pointsAgainst: nz(t.pointsAgainst + sign * opp),
  };
};
const reverseResult = (teams, applied) => (applied ? teams.map((t) => teamDelta(t, applied, -1)) : teams);
const applyResult = (teams, g) =>
  teams.map((t) => {
    if (t.id !== g.home && t.id !== g.away) return t;
    const next = teamDelta(t, g, 1);
    const my = t.id === g.home ? g.homeScore : g.awayScore;
    const opp = t.id === g.home ? g.awayScore : g.homeScore;
    const m = /^([WL])(\d+)$/.exec(t.streak || "");
    const won = my > opp;
    next.streak = won ? (m && m[1] === "W" ? `W${+m[2] + 1}` : "W1") : m && m[1] === "L" ? `L${+m[2] + 1}` : "L1";
    return next;
  });

function upsertGame(data, game, autoUpdate) {
  const prev = data.schedule.find((g) => g.id === game.id);
  let teams = prev && prev.applied ? reverseResult(data.teams, prev.applied) : data.teams;
  const next = { ...game };
  delete next.applied;
  if (next.status === "final" && autoUpdate) {
    teams = applyResult(teams, next);
    next.applied = { home: next.home, away: next.away, homeScore: next.homeScore, awayScore: next.awayScore };
  }
  const schedule = prev ? data.schedule.map((g) => (g.id === game.id ? next : g)) : [...data.schedule, next];
  return { ...data, teams, schedule };
}
function removeGame(data, id) {
  const g = data.schedule.find((x) => x.id === id);
  return {
    ...data,
    teams: g && g.applied ? reverseResult(data.teams, g.applied) : data.teams,
    schedule: data.schedule.filter((x) => x.id !== id),
  };
}
function removeTeam(data, id) {
  let bracket = data.bracket || [];
  bracket.filter((m) => m.round === "qf" && (m.teamA === id || m.teamB === id)).forEach((m) => {
    bracket = applyBracketEdit(bracket, m.id, { teamA: m.teamA === id ? null : m.teamA, teamB: m.teamB === id ? null : m.teamB, scoreA: null, scoreB: null });
  });
  let teams = data.teams;
  data.schedule.filter((g) => (g.home === id || g.away === id) && g.applied).forEach((g) => (teams = reverseResult(teams, g.applied)));
  return {
    ...data,
    teams: teams.filter((t) => t.id !== id),
    bracket,
    schedule: data.schedule.filter((g) => g.home !== id && g.away !== id),
    statLeaders: Object.fromEntries(Object.entries(data.statLeaders).map(([k, rows]) => [k, rows.filter((r) => r.teamId !== id)])),
  };
}

/* ---- Form modal (drives every add / edit screen) ------------------------- */
const INPUT =
  "w-full border border-[color:var(--line)] bg-[color:var(--sunk)] px-3 py-2 text-sm text-[color:var(--fg)] placeholder:text-[color:var(--dim)] focus:border-[color:var(--accent)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

function FormField({ f, id, value, onChange }) {
  const common = { id, disabled: f.disabled, className: INPUT };
  const opt = (o) => (typeof o === "string" ? { value: o, label: o } : o);
  if (f.type === "select")
    return (
      <select {...common} value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {(f.options || []).map((o) => (
          <option key={opt(o).value} value={opt(o).value}>{opt(o).label}</option>
        ))}
      </select>
    );
  if (f.type === "textarea")
    return <textarea {...common} rows={3} value={value ?? ""} placeholder={f.placeholder} maxLength={f.maxLength} onChange={(e) => onChange(e.target.value)} />;
  if (f.type === "color")
    return (
      <div className="flex gap-2">
        <input type="color" aria-label={`${f.label} picker`} disabled={f.disabled} value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#888888"} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer border border-[color:var(--line)] bg-[color:var(--sunk)] p-1" />
        <input {...common} value={value ?? ""} maxLength={7} onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  if (f.type === "checkbox")
    return (
      <label className="flex items-center gap-2.5 text-sm text-[color:var(--soft)]">
        <input id={id} type="checkbox" checked={!!value} disabled={f.disabled} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[color:var(--accent)]" />
        {f.checkLabel || f.label}
      </label>
    );
  return (
    <input {...common} type={f.type || "text"} value={value ?? ""} min={f.min} max={f.max} step={f.step} placeholder={f.placeholder} maxLength={f.maxLength} onChange={(e) => onChange(e.target.value)} />
  );
}

/**
 * spec: { title, subtitle?, fields[], initial, submitLabel?, onSubmit(values) -> errorString | void,
 *         onDelete?(), deleteLabel? }
 * field: { key, label, type (text|number|date|time|select|textarea|color|checkbox), options?, required?,
 *          disabled?, hint?, full?, min?, max?, showIf?(values) }
 */
function FormModal({ spec, onClose }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  const [values, setValues] = useState(() => ({ ...spec.initial }));
  const [error, setError] = useState("");
  const [armed, setArmed] = useState(false);
  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const visible = (f) => (f.showIf ? f.showIf(values) : true);

  const submit = (e) => {
    e.preventDefault();
    const out = { ...values };
    for (const f of spec.fields) {
      if (!visible(f)) continue;
      const v = values[f.key];
      const empty = v === "" || v == null;
      if (f.required && f.type !== "checkbox" && empty) return setError(`${f.label} is required.`);
      if (f.type === "number") {
        if (empty) {
          out[f.key] = undefined;
          continue;
        }
        const n = Number(v);
        if (Number.isNaN(n)) return setError(`${f.label} must be a number.`);
        if (f.min != null && n < f.min) return setError(`${f.label} must be at least ${f.min}.`);
        if (f.max != null && n > f.max) return setError(`${f.label} must be at most ${f.max}.`);
        out[f.key] = n;
      } else if (typeof v === "string") {
        out[f.key] = v.trim();
      }
    }
    const err = spec.onSubmit(out);
    if (err) return setError(err);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <div className="pb-fade absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <form
        ref={ref}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-modal-title"
        tabIndex={-1}
        className="pb-pop relative flex max-h-[92vh] w-full flex-col border border-[color:var(--line3)] bg-[color:var(--panel)] shadow-2xl sm:max-w-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[color:var(--line)] p-5">
          <div>
            <h3 id="form-modal-title" className="pb-display text-3xl font-extrabold leading-none tracking-tight">{spec.title}</h3>
            {spec.subtitle && <p className="mt-2 text-xs text-[color:var(--mute)]">{spec.subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)]">
            <X size={16} />
          </button>
        </div>
        <div className="grid flex-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
          {spec.fields.filter(visible).map((f) => {
            const id = `ff-${f.key}`;
            return (
              <div key={f.key} className={f.full || f.type === "textarea" || f.type === "checkbox" ? "sm:col-span-2" : ""}>
                {f.type !== "checkbox" && (
                  <label htmlFor={id} className="pb-num mb-1.5 block text-xs text-[color:var(--mute)]">
                    {f.label}{f.required && <span className="pb-accent-text"> *</span>}
                  </label>
                )}
                <FormField f={f} id={id} value={values[f.key]} onChange={(v) => set(f.key, v)} />
                {f.hint && <p className="mt-1.5 text-xs leading-snug text-[color:var(--faint)]">{f.hint}</p>}
              </div>
            );
          })}
        </div>
        <div className="border-t border-[color:var(--line)] p-4">
          {error && <p role="alert" className="mb-3 border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {spec.onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (!armed) return setArmed(true);
                  spec.onDelete();
                  onClose();
                }}
                className={`pb-display inline-flex items-center gap-2 border px-4 py-2 text-base font-extrabold tracking-tight ${armed ? "border-red-500 bg-red-500 text-[color:var(--fg)]" : "border-red-500/40 text-red-300 hover:bg-red-500/10"}`}
              >
                <Trash2 size={14} aria-hidden="true" /> {armed ? "Click again to confirm" : spec.deleteLabel || "Delete"}
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="pb-display border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]">Cancel</button>
              <button type="submit" className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-2 px-5 py-2 text-base font-extrabold tracking-tight hover:brightness-110">
                <Save size={14} aria-hidden="true" /> {spec.submitLabel || "Save"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function ConfirmModal({ spec, onClose }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
      <div className="pb-fade absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" tabIndex={-1} className="pb-pop relative w-full max-w-md border border-[color:var(--line3)] bg-[color:var(--panel)] p-6 shadow-2xl">
        <h3 id="confirm-title" className="pb-display text-3xl font-extrabold leading-none tracking-tight">{spec.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--mute)]">{spec.message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="pb-display border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]">Cancel</button>
          <button
            type="button"
            onClick={() => {
              spec.onConfirm();
              onClose();
            }}
            className="pb-display border border-red-500 bg-red-500 px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--fg)] hover:bg-red-600"
          >
            {spec.confirmLabel || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---- Login modal --------------------------------------------------------- */
function LoginModal({ teams, onLogin, onClose }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const p = pin.trim();
    if (p && p === LEAGUE_CONFIG.commissionerPin) return onLogin({ role: "commissioner" });
    const t = p && teams.find((x) => x.ownerPin && x.ownerPin === p);
    if (t) return onLogin({ role: "owner", teamId: t.id });
    setError("Invalid PIN. Pick one of the test PINs below.");
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-6">
      <div className="pb-fade absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="login-title" tabIndex={-1} className="pb-pop relative flex max-h-[92vh] w-full flex-col border border-[color:var(--line3)] bg-[color:var(--panel)] shadow-2xl sm:max-w-lg">
        <div aria-hidden="true" className="h-1 w-full" style={{ background: "linear-gradient(90deg, var(--accent), var(--accent2))" }} />
        <div className="flex items-start justify-between gap-4 p-5 pb-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center border border-[color:var(--line3)] bg-[color:var(--sunk)]"><KeyRound size={20} className="pb-accent-text" aria-hidden="true" /></span>
            <div>
              <h3 id="login-title" className="pb-display text-3xl font-extrabold leading-none tracking-tight">League Portal</h3>
              <p className="pb-num mt-1.5 text-xs text-[color:var(--faint)]">For commissioners and franchise owners</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)]"><X size={16} /></button>
        </div>

        <form onSubmit={submit} className="px-5 pb-4">
          <label htmlFor="portal-pin" className="pb-num mb-1.5 block text-xs text-[color:var(--mute)]">Enter PIN</label>
          <div className="flex gap-2">
            <input
              id="portal-pin"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              inputMode="numeric"
              autoComplete="off"
              placeholder="••••"
              aria-invalid={!!error}
              className="pb-num min-w-0 flex-1 border border-[color:var(--line)] bg-[color:var(--sunk)] px-4 py-3 text-2xl text-[color:var(--fg)] placeholder:text-[color:var(--dim)] focus:border-[color:var(--accent)] focus:outline-none"
            />
            <button type="submit" className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-2 px-6 text-xl font-extrabold tracking-tight hover:brightness-110">
              <LogIn size={16} aria-hidden="true" /> Enter
            </button>
          </div>
          {error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto border-t border-[color:var(--line)] bg-[color:var(--sunk)] p-5">
          <p className="pb-num mb-3 text-xs text-[color:var(--faint)]">Test PINs. Tap one to fill it in.</p>
          <button type="button" onClick={() => { setPin(LEAGUE_CONFIG.commissionerPin); setError(""); }} className="mb-2 flex w-full items-center gap-3 border border-[color:var(--accent-line)] bg-[color:var(--panel)] px-3 py-2.5 text-left hover:bg-[color:var(--hover)]">
            <ShieldCheck size={18} className="pb-accent-text" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="pb-display block text-xl font-extrabold leading-none tracking-tight">Commissioner</span>
              <span className="text-xs text-[color:var(--faint)]">Full league access</span>
            </span>
            <span className="pb-num text-lg font-bold pb-accent-text">{LEAGUE_CONFIG.commissionerPin}</span>
          </button>
          <ul className="space-y-1.5">
            {teams.filter((t) => t.ownerPin).map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => { setPin(t.ownerPin); setError(""); }} className="flex w-full items-center gap-3 border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-2 text-left hover:bg-[color:var(--hover)]">
                  <TeamBadge team={t} size={24} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{t.name} Owner</span>
                    <span className="block truncate text-xs text-[color:var(--faint)]">{t.owner} · own team only</span>
                  </span>
                  <span className="pb-num text-base font-bold text-[color:var(--soft)]">{t.ownerPin}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-[color:var(--faint)]">
            Demo gate only: PINs are checked in the browser and edits are saved to this browser's localStorage, so this is not real security.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---- Floating portal toolbar -------------------------------------------- */
function PortalBar({ session, team, onExport, onReset, onLogout, onAdmin }) {
  const commish = session.role === "commissioner";
  const btn = "pb-display inline-flex items-center gap-1.5 border border-[color:var(--line3)] px-3 py-1.5 text-sm font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]";
  return (
    <div className="fixed inset-x-0 bottom-3 z-[55] flex justify-center px-3">
      <div role="toolbar" aria-label="League portal toolbar" className="pb-fade-up flex w-full max-w-3xl flex-wrap items-center gap-2 border border-[color:var(--line3)] bg-[color:color-mix(in_srgb,var(--sunk)_95%,transparent)] px-3 py-2 shadow-2xl backdrop-blur-xl">
        <span className="pb-num inline-flex items-center gap-2 border px-2.5 py-1.5 text-xs font-bold" style={{ color: "var(--accent)", borderColor: "var(--accent)", background: "var(--accent-glow)" }}>
          {commish ? <ShieldCheck size={13} aria-hidden="true" /> : <Briefcase size={13} aria-hidden="true" />}
          {commish ? "Commissioner Mode" : `${team ? team.abbreviation : "Team"} Owner Mode`}
        </span>
        <span className="hidden flex-1 text-xs text-[color:var(--mute)] lg:block">
          {commish ? "Editing is on. Use the pencil and plus buttons, or open the admin dashboard." : "You can edit your own team. Everything else is read-only."}
        </span>
        <span className="flex-1 lg:hidden" />
        {commish && (
          <>
            <button type="button" onClick={onAdmin} className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-extrabold tracking-tight hover:brightness-110"><LayoutDashboard size={14} aria-hidden="true" /> <span className="hidden sm:inline">Admin Dashboard</span><span className="sm:hidden">Admin</span></button>
            <button type="button" onClick={onExport} className={btn}><Download size={14} aria-hidden="true" /> <span className="hidden sm:inline">Export Config JSON</span><span className="sm:hidden">Export</span></button>
            <button type="button" onClick={onReset} className={btn}><RotateCcw size={14} aria-hidden="true" /> <span className="hidden sm:inline">Reset to Default</span><span className="sm:hidden">Reset</span></button>
          </>
        )}
        <button type="button" onClick={onLogout} className={btn}><LogOut size={14} aria-hidden="true" /> Log out</button>
      </div>
    </div>
  );
}

/** Small inline edit / add controls reused across sections. */
function EditButton({ onClick, label, icon: Icon = Pencil, danger = false, className = "" }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      aria-label={label}
      title={label}
      className={`grid h-8 w-8 shrink-0 place-items-center border transition-colors ${danger ? "border-red-500/30 text-red-300 hover:bg-red-500/10" : "border-[color:var(--line3)] text-[color:var(--soft)] hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"} bg-[color:var(--sunk)] ${className}`}
    >
      <Icon size={14} aria-hidden="true" />
    </button>
  );
}
function AddButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="pb-display inline-flex items-center gap-2 border border-dashed border-[color:var(--accent)] px-4 py-2 text-base font-extrabold tracking-tight pb-accent-text hover:bg-[color:var(--accent-glow)]">
      <Plus size={15} aria-hidden="true" /> {children}
    </button>
  );
}

/** Public recruitment status pill ("Open Tryouts" / "Roster Locked"). */
function RecruitBadge({ team, compact = false }) {
  const open = (team.recruitment || "Open Tryouts") === "Open Tryouts";
  const Icon = open ? Users : Lock;
  return (
    <span
      className={`pb-num inline-flex items-center gap-1.5 border font-bold ${compact ? "px-1.5 py-0.5 text-xs" : "px-2.5 py-1 text-xs"} ${open ? "border-[color:var(--accent-line)] bg-[color:var(--accent-glow)] pb-accent-text" : "border-[color:var(--line3)] bg-[color:var(--sunk)] text-[color:var(--mute)]"}`}
    >
      <Icon size={compact ? 9 : 11} aria-hidden="true" /> {team.recruitment || "Open Tryouts"}
    </span>
  );
}

/* ---- Team / roster editors (shared by Standings + TeamModal) -------------- */
function useTeamEditors() {
  const { commit, ui, notify, isCommish, data } = usePortal();

  const patchTeam = (id, fn) => commit((d) => ({ ...d, teams: d.teams.map((t) => (t.id === id ? fn(t) : t)) }));

  /** Commissioner: add (existing = null) or fully edit a franchise. */
  const openTeam = (existing) => {
    const others = data.teams.filter((t) => !existing || t.id !== existing.id);
    ui.form({
      title: existing ? "Edit Franchise" : "Add Franchise",
      subtitle: existing
        ? "Records are normally updated by logging final scores; edit them here to correct by hand."
        : "Creates an empty roster. Add players from the team page once it exists.",
      submitLabel: existing ? "Save Team" : "Create Team",
      deleteLabel: "Delete franchise",
      onDelete: existing
        ? () => {
            commit((d) => removeTeam(d, existing.id));
            notify(`${existing.name} deleted (and its games / stat rows)`);
          }
        : undefined,
      initial: existing
        ? { ...existing }
        : { name: "", abbreviation: "", group: "A", primaryColor: "#64748b", wins: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, streak: "W0", gm: "", owner: "", ownerDiscord: "", ownerPin: "", motto: "", recruitment: "Open Tryouts" },
      fields: [
        { key: "name", label: "Team name", required: true, maxLength: 32 },
        { key: "abbreviation", label: "Abbreviation (2–4)", required: true, maxLength: 4 },
        { key: "group", label: "Group", type: "select", options: LEAGUE_CONFIG.groups.map((g) => ({ value: g, label: `Group ${g}` })) },
        { key: "primaryColor", label: "Primary color", type: "color" },
        { key: "gm", label: "General Manager", required: true },
        { key: "recruitment", label: "Recruitment status", type: "select", options: LEAGUE_CONFIG.recruitmentStatuses },
        { key: "motto", label: "Team motto", full: true, maxLength: 80 },
        { key: "owner", label: "Franchise Owner (Roblox)" },
        { key: "ownerDiscord", label: "Owner Discord handle" },
        { key: "ownerPin", label: "Owner PIN (4 digits)", maxLength: 4, full: true, hint: "Assigns this franchise's Owner login. Must be unique; leave blank for no owner login." },
        { key: "wins", label: "Wins", type: "number", min: 0, required: true },
        { key: "losses", label: "Losses", type: "number", min: 0, required: true },
        { key: "pointsFor", label: "Points for", type: "number", min: 0, required: true },
        { key: "pointsAgainst", label: "Points against", type: "number", min: 0, required: true },
        { key: "streak", label: "Streak (W3 / L2)", required: true, maxLength: 4 },
      ],
      onSubmit: (v) => {
        const abbr = v.abbreviation.toUpperCase();
        if (!/^[A-Z0-9]{2,4}$/.test(abbr)) return "Abbreviation must be 2–4 letters or digits.";
        if (others.some((t) => t.abbreviation === abbr)) return `${abbr} is already used by another team.`;
        if (others.some((t) => t.name.toLowerCase() === v.name.toLowerCase())) return "Another team already has that name.";
        if (!/^#[0-9a-fA-F]{6}$/.test(v.primaryColor)) return "Primary color must be a hex value like #1e90ff.";
        const streak = v.streak.toUpperCase();
        if (!/^[WL]\d{1,2}$/.test(streak)) return "Streak must look like W3 or L2.";
        const pin = v.ownerPin || "";
        if (pin) {
          if (!/^\d{4}$/.test(pin)) return "Owner PIN must be exactly 4 digits.";
          if (pin === LEAGUE_CONFIG.commissionerPin) return "That PIN is reserved for the Commissioner.";
          if (others.some((t) => t.ownerPin === pin)) return "That PIN is already assigned to another franchise.";
        }
        const base = { ...v, abbreviation: abbr, streak, ownerPin: pin };
        if (existing) {
          patchTeam(existing.id, (t) => ({ ...t, ...base }));
          notify(`${v.name} updated`);
        } else {
          let id = abbr.toLowerCase();
          while (data.teams.some((t) => t.id === id)) id += "x";
          commit((d) => ({ ...d, teams: [...d.teams, { ...base, id, roster: [] }] }));
          notify(`${v.name} added to the league`);
        }
        return undefined;
      },
    });
  };

  /** Franchise Owner (or Commissioner): motto + recruitment status only. */
  const openProfile = (team) =>
    ui.form({
      title: "Team Profile",
      subtitle: `${team.name} · public-facing team info`,
      initial: { motto: team.motto || "", recruitment: team.recruitment || "Open Tryouts" },
      fields: [
        { key: "motto", label: "Team motto", type: "textarea", maxLength: 80, placeholder: "Short and loud." },
        { key: "recruitment", label: "Recruitment status", type: "select", options: LEAGUE_CONFIG.recruitmentStatuses },
      ],
      onSubmit: (v) => {
        patchTeam(team.id, (t) => ({ ...t, motto: v.motto, recruitment: v.recruitment }));
        notify("Team profile updated");
        return undefined;
      },
    });

  /** Sign (player = null) or edit a player on `team`. Owners can't rename players; Commissioner can. */
  const openPlayer = (team, player) => {
    const editing = !!player;
    ui.form({
      title: editing ? "Edit Player" : "Sign Player",
      subtitle: `${team.name} · ${team.roster.length}/${LEAGUE_CONFIG.rosterMax} roster spots used`,
      submitLabel: editing ? "Save Player" : "Sign Player",
      deleteLabel: "Release player",
      onDelete: editing
        ? () => {
            patchTeam(team.id, (t) => ({ ...t, roster: t.roster.filter((p) => p.username !== player.username) }));
            notify(`Released ${player.username}`);
          }
        : undefined,
      initial: player ? { ...player } : { username: "", position: "PG", number: "", role: "Bench" },
      fields: [
        { key: "username", label: "Roblox username", required: true, maxLength: 20, disabled: editing && !isCommish, full: true, hint: editing && !isCommish ? "Only the Commissioner can change a player's username." : "3–20 letters, numbers or underscores." },
        { key: "position", label: "Position", type: "select", options: POSITIONS },
        { key: "number", label: "Jersey #", type: "number", min: 0, max: 99, required: true },
        { key: "role", label: "Role", type: "select", options: PLAYER_ROLES },
      ],
      onSubmit: (v) => {
        if (!/^[A-Za-z0-9_]{3,20}$/.test(v.username)) return "Username must be 3–20 letters, numbers or underscores.";
        const key = v.username.toLowerCase();
        const clash = data.teams.find((t) => t.roster.some((p) => p.username.toLowerCase() === key && !(t.id === team.id && editing && p.username === player.username)));
        if (clash) return clash.id === team.id ? `${v.username} is already on this roster.` : `${v.username} is already on the ${clash.name} roster (one team per player).`;
        if (team.roster.some((p) => p.number === v.number && !(editing && p.username === player.username))) return `Jersey #${v.number} is taken on this team.`;
        if (!editing && team.roster.length >= LEAGUE_CONFIG.rosterMax) return `Roster is full (${LEAGUE_CONFIG.rosterMax} max).`;
        const next = { username: v.username, position: v.position, number: v.number, role: v.role };
        patchTeam(team.id, (t) => ({
          ...t,
          roster: editing ? t.roster.map((p) => (p.username === player.username ? { ...p, ...next } : p)) : [...t.roster, next],
        }));
        notify(editing ? `${v.username} updated` : `Signed ${v.username}`);
        return undefined;
      },
    });
  };

  const releasePlayer = (team, player) => {
    patchTeam(team.id, (t) => ({ ...t, roster: t.roster.filter((p) => p.username !== player.username) }));
    notify(`Released ${player.username}`);
  };

  return { openTeam, openProfile, openPlayer, releasePlayer };
}

/* ---- Schedule / score editors (Commissioner) ------------------------------ */
function useGameEditors() {
  const { commit, ui, notify, data } = usePortal();
  const teamOpts = data.teams.map((t) => ({ value: t.id, label: `${t.name} (${t.abbreviation})` }));

  /** existing = game to edit (null = new). preset = initial overrides (e.g. { status: "final" } for Log Score). */
  const open = (existing, preset = {}) => {
    const s = existing && existing.stream ? existing.stream : { status: "none" };
    const defaultAuto = existing && existing.status === "final" ? !!existing.applied : true;
    ui.form({
      title: preset.status === "final" ? "Log Final Score" : existing ? "Edit Game" : "Add Game",
      subtitle: "Times are shown on the site exactly as entered.",
      submitLabel: "Save Game",
      deleteLabel: "Delete game",
      onDelete: existing
        ? () => {
            commit((d) => removeGame(d, existing.id));
            notify("Game deleted");
          }
        : undefined,
      initial: {
        status: "upcoming", date: LEAGUE_CONFIG.asOfDate, time: "20:00", tz: "WIB",
        home: data.teams[0]?.id, away: data.teams[1]?.id,
        court: "Practical Court A", server: "Singapore", featured: "",
        quarter: "Q1", clock: "6:00", homeScore: "", awayScore: "", mvp: "", mvpLine: "",
        ...(existing || {}),
        homeQ: existing && existing.homeQ ? existing.homeQ.join(", ") : "",
        awayQ: existing && existing.awayQ ? existing.awayQ.join(", ") : "",
        streamStatus: s.status || "none", streamChannel: s.channel || "PBL TV", streamUrl: s.url || "",
        autoUpdate: defaultAuto,
        ...preset,
      },
      fields: [
        { key: "status", label: "Status", type: "select", options: [{ value: "upcoming", label: "Upcoming" }, { value: "live", label: "Live now" }, { value: "final", label: "Final" }] },
        { key: "featured", label: "Featured tag (optional)", placeholder: "Game of the Week", maxLength: 28 },
        { key: "home", label: "Home team", type: "select", options: teamOpts },
        { key: "away", label: "Away team", type: "select", options: teamOpts },
        { key: "date", label: "Date", type: "date", required: true },
        { key: "time", label: "Tip-off time", type: "time", required: true },
        { key: "tz", label: "Timezone", type: "select", options: ["WIB", "WITA", "WIT"] },
        { key: "court", label: "Court", required: true },
        { key: "server", label: "Server region", required: true },
        { key: "quarter", label: "Quarter", type: "select", options: ["Q1", "Q2", "Q3", "Q4", "OT"], showIf: (v) => v.status === "live" },
        { key: "clock", label: "Game clock", placeholder: "4:12", showIf: (v) => v.status === "live" },
        { key: "homeScore", label: "Home score", type: "number", min: 0, max: 300, required: true, showIf: (v) => v.status !== "upcoming" },
        { key: "awayScore", label: "Away score", type: "number", min: 0, max: 300, required: true, showIf: (v) => v.status !== "upcoming" },
        { key: "homeQ", label: "Home by quarter", placeholder: "22, 20, 18, 24", showIf: (v) => v.status === "final", hint: "Optional: 4 numbers that add up to the final score." },
        { key: "awayQ", label: "Away by quarter", placeholder: "17, 19, 16, 19", showIf: (v) => v.status === "final" },
        { key: "mvp", label: "Game MVP (Roblox)", showIf: (v) => v.status === "final" },
        { key: "mvpLine", label: "MVP stat line", placeholder: "31 PTS · 7 AST", showIf: (v) => v.status === "final" },
        { key: "streamStatus", label: "Stream", type: "select", options: [{ value: "none", label: "No stream" }, { value: "scheduled", label: "Scheduled" }, { value: "live", label: "Live" }, { value: "vod", label: "Replay (VOD)" }] },
        { key: "streamChannel", label: "Channel name", showIf: (v) => v.streamStatus !== "none" },
        { key: "streamUrl", label: "Stream URL", placeholder: "https://twitch.tv/…", full: true, showIf: (v) => v.streamStatus !== "none" },
        {
          key: "autoUpdate", type: "checkbox", label: "Auto-update standings",
          checkLabel: "Auto-update team W/L, points and streak from this result",
          hint: "Re-saving a game that was already applied reverses its old result first. The default seed results are already counted in team records, so this starts unchecked for them.",
          showIf: (v) => v.status === "final",
        },
      ],
      onSubmit: (v) => {
        if (v.home === v.away) return "Home and away must be different teams.";
        const final = v.status === "final";
        const scored = v.status !== "upcoming";
        const hs = Number.isFinite(v.homeScore) ? v.homeScore : 0;
        const as = Number.isFinite(v.awayScore) ? v.awayScore : 0;
        if (scored && (!Number.isInteger(hs) || !Number.isInteger(as))) return "Scores must be whole numbers.";
        if (final && hs === as) return "A final score can't be tied. Include overtime points.";
        let homeQ;
        let awayQ;
        if (final && (v.homeQ || v.awayQ)) {
          const parse = (x) => String(x || "").split(",").map((n) => n.trim()).filter(Boolean).map(Number);
          homeQ = parse(v.homeQ);
          awayQ = parse(v.awayQ);
          const ok = (q, t) => q.length === 4 && q.every((n) => Number.isInteger(n) && n >= 0) && q.reduce((a, b) => a + b, 0) === t;
          if (!ok(homeQ, hs) || !ok(awayQ, as)) return "Quarter scores need 4 whole numbers per team that add up to the final score (or leave both blank).";
        }
        if (v.streamStatus !== "none" && !/^https?:\/\//i.test(v.streamUrl || "")) return "Stream URL must start with http:// or https://";
        const g = {
          id: existing ? existing.id : uid("g"),
          status: v.status, date: v.date, time: v.time, tz: v.tz,
          home: v.home, away: v.away, court: v.court, server: v.server,
          stream: v.streamStatus === "none" ? { status: "none" } : { status: v.streamStatus, channel: v.streamChannel || "Stream", url: v.streamUrl },
        };
        if (v.featured) g.featured = v.featured;
        if (v.status === "live") Object.assign(g, { quarter: v.quarter, clock: v.clock || "", homeScore: hs, awayScore: as });
        if (final) {
          Object.assign(g, { homeScore: hs, awayScore: as, mvp: v.mvp || "", mvpLine: v.mvpLine || "" });
          if (homeQ) Object.assign(g, { homeQ, awayQ });
        }
        commit((d) => upsertGame(d, g, final && !!v.autoUpdate));
        notify(final && v.autoUpdate ? "Score logged and standings updated" : existing ? "Game updated" : "Game added");
        return undefined;
      },
    });
  };

  const remove = (game) =>
    ui.confirm({
      title: "Delete game?",
      message: game.applied ? "This game's result was added to team records; deleting it reverses that." : "This removes the game from the schedule.",
      confirmLabel: "Delete game",
      onConfirm: () => {
        commit((d) => removeGame(d, game.id));
        notify("Game deleted");
      },
    });

  return { openNew: () => open(null), openEdit: (g) => open(g), openLogScore: (g) => open(g, { status: "final" }), remove };
}

/* ============================================================================
 * Admin Dashboard (Commissioner only)
 * ----------------------------------------------------------------------------
 * Spreadsheet-style control room: every team record, roster, game, stat leader
 * and the raw league JSON can be changed from here. Cells save on blur / Enter.
 * ========================================================================== */
const ADM_INPUT =
  "w-full min-w-0 border border-transparent bg-transparent px-2 py-1.5 text-sm text-[color:var(--soft)] hover:border-[color:var(--line3)] focus:border-[color:var(--accent)] focus:bg-[color:var(--sunk)] focus:outline-none";

/** Inline-editable cell. onCommit(value) may return an error string to reject (cell reverts + toast). */
function EditableCell({ value, onCommit, type = "text", min, max, step, options, label, className = "", mono = false, allowEmpty = false }) {
  const { notify } = usePortal();
  const [draft, setDraft] = useState(value ?? "");
  const [bad, setBad] = useState(false);
  useEffect(() => setDraft(value ?? ""), [value]);

  if (options) {
    return (
      <select aria-label={label} value={value ?? ""} onChange={(e) => { const err = onCommit(e.target.value); if (typeof err === "string") notify(err); }} className={`${ADM_INPUT} bg-[color:var(--sunk)] ${className}`}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    );
  }

  const revert = () => { setDraft(value ?? ""); };
  const commit = () => {
    if (String(draft) === String(value ?? "")) return setBad(false);
    let out = draft;
    if (type === "number") {
      if (draft === "" && allowEmpty) {
        out = null;
      } else {
        const n = Number(draft);
        if (draft === "" || Number.isNaN(n) || (min != null && n < min) || (max != null && n > max)) {
          setBad(true);
          notify(`${label || "Value"} must be a number${min != null ? ` ≥ ${min}` : ""}${max != null ? ` and ≤ ${max}` : ""}.`);
          return revert();
        }
        out = n;
      }
    } else {
      out = String(draft).trim();
    }
    const err = onCommit(out);
    if (typeof err === "string") {
      setBad(true);
      notify(err);
      return revert();
    }
    setBad(false);
  };

  return (
    <input
      aria-label={label}
      aria-invalid={bad}
      type={type === "number" ? "number" : "text"}
      min={min}
      max={max}
      step={step}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape" && String(draft) !== String(value ?? "")) {
          e.stopPropagation();
          revert();
        }
      }}
      className={`${ADM_INPUT} ${mono || type === "number" ? "pb-num" : ""} ${bad ? "border-red-500/60" : ""} ${className}`}
    />
  );
}

/** Validates + normalises a partial team edit. Returns { error } or { patch }. */
function checkTeamPatch(teams, team, patch) {
  const others = teams.filter((t) => t.id !== team.id);
  const out = { ...patch };
  if ("name" in out) {
    if (!out.name) return { error: "Team name is required." };
    if (others.some((t) => t.name.toLowerCase() === out.name.toLowerCase())) return { error: "Another team already has that name." };
  }
  if ("abbreviation" in out) {
    out.abbreviation = out.abbreviation.toUpperCase();
    if (!/^[A-Z0-9]{2,4}$/.test(out.abbreviation)) return { error: "Abbreviation must be 2–4 letters or digits." };
    if (others.some((t) => t.abbreviation === out.abbreviation)) return { error: `${out.abbreviation} is already used by another team.` };
  }
  if ("streak" in out) {
    out.streak = out.streak.toUpperCase();
    if (!/^[WL]\d{1,2}$/.test(out.streak)) return { error: "Streak must look like W3 or L2." };
  }
  if ("ownerPin" in out && out.ownerPin) {
    if (!/^\d{4}$/.test(out.ownerPin)) return { error: "Owner PIN must be exactly 4 digits." };
    if (out.ownerPin === LEAGUE_CONFIG.commissionerPin) return { error: "That PIN is reserved for the Commissioner." };
    if (others.some((t) => t.ownerPin === out.ownerPin)) return { error: "That PIN is already assigned to another franchise." };
  }
  return { patch: out };
}

const ADM_TH = "px-2 py-2.5 text-left font-semibold whitespace-nowrap";
const ADM_TABLE = "pb-num w-full text-sm";
const ADM_THEAD = "sticky top-0 z-10 border-b border-[color:var(--line)] bg-[color:var(--sunk)] text-xs text-[color:var(--faint)]";

/* ---- Teams & standings points --------------------------------------------- */
function AdminTeams() {
  const { data, commit, notify, ui } = usePortal();
  const ed = useTeamEditors();

  const patch = (team, p) => {
    const r = checkTeamPatch(data.teams, team, p);
    if (r.error) return r.error;
    commit((d) => ({ ...d, teams: d.teams.map((t) => (t.id === team.id ? { ...t, ...r.patch } : t)) }));
    return undefined;
  };
  const del = (t) =>
    ui.confirm({
      title: "Delete franchise?",
      message: `${t.name} will be removed together with its games and stat-leader rows.`,
      confirmLabel: "Delete franchise",
      onConfirm: () => { commit((d) => removeTeam(d, t.id)); notify(`${t.name} deleted`); },
    });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-[color:var(--mute)]">
          Edit any cell and press Enter or click away to save. W / L / PF / PA drive the public standings (PCT, DIFF and rank recalculate automatically).
        </p>
        <AddButton onClick={() => ed.openTeam(null)}>Add Team</AddButton>
      </div>
      <div className={`${CARD} overflow-x-auto pb-scroll`}>
        <table className={`${ADM_TABLE} min-w-[1100px]`}>
          <caption className="sr-only">Teams and standings points</caption>
          <thead className={ADM_THEAD}>
            <tr>
              <th className={ADM_TH}>Team</th><th className={ADM_TH}>Abbr</th><th className={ADM_TH}>Group</th>
              <th className={ADM_TH}>W</th><th className={ADM_TH}>L</th><th className={ADM_TH}>PF</th><th className={ADM_TH}>PA</th>
              <th className={ADM_TH}>Diff</th><th className={ADM_TH}>Streak</th><th className={ADM_TH}>GM</th>
              <th className={ADM_TH}>Owner</th><th className={ADM_TH}>PIN</th><th className={ADM_TH}>Recruitment</th><th className={ADM_TH} />
            </tr>
          </thead>
          <tbody>
            {data.teams.map((t) => {
              const d = pointDiff(t);
              return (
                <tr key={t.id} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                  <td className="min-w-[190px] px-1"><div className="flex items-center gap-2"><TeamBadge team={t} size={22} /><EditableCell label={`${t.name} name`} value={t.name} onCommit={(v) => patch(t, { name: v })} className="font-semibold" /></div></td>
                  <td className="w-20 px-1"><EditableCell label={`${t.name} abbreviation`} value={t.abbreviation} onCommit={(v) => patch(t, { abbreviation: v })} /></td>
                  <td className="w-28 px-1"><EditableCell label={`${t.name} group`} value={t.group} options={LEAGUE_CONFIG.groups.map((g) => ({ value: g, label: `Group ${g}` }))} onCommit={(v) => patch(t, { group: v })} /></td>
                  <td className="w-20 px-1"><EditableCell label={`${t.name} wins`} type="number" min={0} value={t.wins} onCommit={(v) => patch(t, { wins: v })} /></td>
                  <td className="w-20 px-1"><EditableCell label={`${t.name} losses`} type="number" min={0} value={t.losses} onCommit={(v) => patch(t, { losses: v })} /></td>
                  <td className="w-24 px-1"><EditableCell label={`${t.name} points for`} type="number" min={0} value={t.pointsFor} onCommit={(v) => patch(t, { pointsFor: v })} /></td>
                  <td className="w-24 px-1"><EditableCell label={`${t.name} points against`} type="number" min={0} value={t.pointsAgainst} onCommit={(v) => patch(t, { pointsAgainst: v })} /></td>
                  <td className={`w-16 px-2 font-semibold ${d >= 0 ? "text-[color:var(--good)]" : "text-[color:var(--bad)]"}`}>{fmtDiff(d)}</td>
                  <td className="w-20 px-1"><EditableCell label={`${t.name} streak`} value={t.streak} onCommit={(v) => patch(t, { streak: v })} /></td>
                  <td className="min-w-[140px] px-1"><EditableCell label={`${t.name} GM`} value={t.gm} onCommit={(v) => patch(t, { gm: v })} /></td>
                  <td className="min-w-[140px] px-1"><EditableCell label={`${t.name} owner`} value={t.owner || ""} onCommit={(v) => patch(t, { owner: v })} /></td>
                  <td className="w-20 px-1"><EditableCell label={`${t.name} owner PIN`} value={t.ownerPin || ""} onCommit={(v) => patch(t, { ownerPin: v })} /></td>
                  <td className="w-36 px-1"><EditableCell label={`${t.name} recruitment`} value={t.recruitment || "Open Tryouts"} options={LEAGUE_CONFIG.recruitmentStatuses} onCommit={(v) => patch(t, { recruitment: v })} /></td>
                  <td className="px-2"><span className="flex justify-end gap-1.5"><EditButton label={`Full edit ${t.name}`} onClick={() => ed.openTeam(t)} /><EditButton label={`Delete ${t.name}`} icon={Trash2} danger onClick={() => del(t)} /></span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---- Rosters ---------------------------------------------------------------- */
function AdminRosters() {
  const { data, commit, ui, notify } = usePortal();
  const ed = useTeamEditors();
  const [teamId, setTeamId] = useState(data.teams[0]?.id);
  const team = data.teams.find((t) => t.id === teamId) || data.teams[0];
  if (!team) return <p className="text-sm text-[color:var(--mute)]">No teams yet. Add one in the Teams tab.</p>;

  const patchPlayer = (p, change) => {
    const next = { ...p, ...change };
    if ("username" in change) {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(next.username)) return "Username must be 3–20 letters, numbers or underscores.";
      const clash = data.teams.find((t) => t.roster.some((x) => x.username.toLowerCase() === next.username.toLowerCase() && !(t.id === team.id && x.username === p.username)));
      if (clash) return `${next.username} is already on the ${clash.name} roster.`;
    }
    if ("number" in change && team.roster.some((x) => x.number === next.number && x.username !== p.username)) return `Jersey #${next.number} is taken on this team.`;
    commit((d) => ({ ...d, teams: d.teams.map((t) => (t.id === team.id ? { ...t, roster: t.roster.map((x) => (x.username === p.username ? next : x)) } : t)) }));
    return undefined;
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-3">
          <span className="pb-num text-xs text-[color:var(--mute)]">Team</span>
          <select value={team.id} onChange={(e) => setTeamId(e.target.value)} aria-label="Choose team" className="border border-[color:var(--line3)] bg-[color:var(--sunk)] px-3 py-2 text-sm">
            {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <span className="flex items-center gap-3">
          <span className="pb-num text-xs text-[color:var(--faint)]">{team.roster.length}/{LEAGUE_CONFIG.rosterMax} spots</span>
          <AddButton onClick={() => ed.openPlayer(team, null)}>Sign Player</AddButton>
        </span>
      </div>
      <div className={`${CARD} overflow-x-auto pb-scroll`}>
        <table className={`${ADM_TABLE} min-w-[640px]`}>
          <caption className="sr-only">{team.name} roster</caption>
          <thead className={ADM_THEAD}><tr><th className={ADM_TH}>#</th><th className={ADM_TH}>Player</th><th className={ADM_TH}>Pos</th><th className={ADM_TH}>Role</th><th className={ADM_TH} /></tr></thead>
          <tbody>
            {team.roster.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-[color:var(--faint)]">No players signed.</td></tr>}
            {team.roster.map((p) => (
              <tr key={p.username} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                <td className="w-20 px-1"><EditableCell label={`${p.username} jersey number`} type="number" min={0} max={99} value={p.number} onCommit={(v) => patchPlayer(p, { number: v })} /></td>
                <td className="min-w-[200px] px-1"><EditableCell label={`${p.username} username`} value={p.username} onCommit={(v) => patchPlayer(p, { username: v })} /></td>
                <td className="w-24 px-1"><EditableCell label={`${p.username} position`} value={p.position} options={POSITIONS} onCommit={(v) => patchPlayer(p, { position: v })} /></td>
                <td className="w-36 px-1"><EditableCell label={`${p.username} role`} value={p.role} options={PLAYER_ROLES} onCommit={(v) => patchPlayer(p, { role: v })} /></td>
                <td className="px-2">
                  <span className="flex justify-end">
                    <EditButton label={`Release ${p.username}`} icon={Trash2} danger onClick={() => ui.confirm({ title: "Release player?", message: `${p.username} will be removed from the ${team.name} roster.`, confirmLabel: "Release", onConfirm: () => { ed.releasePlayer(team, p); } })} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---- Schedule & scores -------------------------------------------------------- */
function AdminGames() {
  const { data } = usePortal();
  const ge = useGameEditors();
  const [filter, setFilter] = useState("all");
  const rows = [...data.schedule].sort(byDesc).filter((g) => filter === "all" || g.status === filter);
  const abbr = (id) => (TEAMS_BY_ID[id] ? TEAMS_BY_ID[id].abbreviation : "?");
  const badge = {
    live: "bg-emerald-500/10 text-[color:var(--good)]",
    final: "bg-white/5 text-[color:var(--soft)]",
    upcoming: "bg-[color:var(--accent-glow)] pb-accent-text",
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Game status filter"
          value={filter}
          onChange={setFilter}
          options={[{ value: "all", label: "All", count: data.schedule.length }, ...["upcoming", "live", "final"].map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1), count: data.schedule.filter((g) => g.status === s).length }))]}
        />
        <AddButton onClick={ge.openNew}>Add Game</AddButton>
      </div>
      <div className={`${CARD} overflow-x-auto pb-scroll`}>
        <table className={`${ADM_TABLE} min-w-[780px]`}>
          <caption className="sr-only">Schedule and scores</caption>
          <thead className={ADM_THEAD}><tr><th className={ADM_TH}>Date</th><th className={ADM_TH}>Time</th><th className={ADM_TH}>Home</th><th className={ADM_TH}>Score</th><th className={ADM_TH}>Away</th><th className={ADM_TH}>Status</th><th className={ADM_TH}>Standings</th><th className={ADM_TH} /></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-[color:var(--faint)]">No games match this filter.</td></tr>}
            {rows.map((g) => (
              <tr key={g.id} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                <td className="px-3 py-2.5 text-[color:var(--soft)]">{g.date}</td>
                <td className="px-3 py-2.5 text-[color:var(--mute)]">{g.time} {g.tz}</td>
                <td className="px-3 py-2.5 font-bold">{abbr(g.home)}</td>
                <td className="px-3 py-2.5">{g.status === "upcoming" ? <span className="text-[color:var(--dim)]">vs</span> : `${g.homeScore} – ${g.awayScore}`}</td>
                <td className="px-3 py-2.5 font-bold">{abbr(g.away)}</td>
                <td className="px-3 py-2.5"><span className={`px-2 py-0.5 text-xs font-bold ${badge[g.status]}`}>{g.status}</span></td>
                <td className="px-3 py-2.5 text-xs text-[color:var(--faint)]">{g.applied ? "Counted" : g.status === "final" ? "Baked in / manual" : "—"}</td>
                <td className="px-2">
                  <span className="flex justify-end gap-1.5">
                    {g.status !== "final" && (
                      <button type="button" onClick={() => ge.openLogScore(g)} className="pb-display border border-[color:var(--accent)] px-2.5 py-1 text-sm font-extrabold tracking-tight pb-accent-text hover:bg-[color:var(--accent-glow)]">Log score</button>
                    )}
                    <EditButton label={`Edit game ${abbr(g.home)} vs ${abbr(g.away)}`} onClick={() => ge.openEdit(g)} />
                    <EditButton label={`Delete game ${abbr(g.home)} vs ${abbr(g.away)}`} icon={Trash2} danger onClick={() => ge.remove(g)} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---- Stat leaders ---------------------------------------------------------------- */
function AdminStats() {
  const { data, commit, notify, ui } = usePortal();
  const [cat, setCat] = useState(LEAGUE_CONFIG.statCategories[0].key);
  const meta = LEAGUE_CONFIG.statCategories.find((c) => c.key === cat);
  const rows = data.statLeaders[cat] || [];
  const rankOf = (i) => 1 + rows.filter((r) => r.value > rows[i].value).length;
  const teamOpts = data.teams.map((t) => ({ value: t.id, label: t.abbreviation }));
  const patchRows = (fn) => commit((d) => ({ ...d, statLeaders: { ...d.statLeaders, [cat]: fn(d.statLeaders[cat] || []) } }));
  const patchRow = (i, change) => {
    if ("username" in change && !/^[A-Za-z0-9_]{3,20}$/.test(change.username)) return "Username must be 3–20 letters, numbers or underscores.";
    patchRows((a) => a.map((r, j) => (j === i ? { ...r, ...change } : r)));
    return undefined;
  };
  const add = () => {
    if (!data.teams.length) return notify("Add a team first.");
    patchRows((a) => [...a, { username: `Player${a.length + 1}`, teamId: data.teams[0].id, gp: 0, value: 0 }]);
    notify("Row added. Edit the cells to fill it in.");
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Stat category">
          {LEAGUE_CONFIG.statCategories.map((c) => (
            <button key={c.key} type="button" aria-pressed={c.key === cat} onClick={() => setCat(c.key)} className={`pb-cut pb-num px-4 py-2 text-sm font-bold transition-colors ${c.key === cat ? "pb-accent-bg" : "border border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--mute)] hover:bg-[color:var(--hover)] hover:text-[color:var(--fg)]"}`}>{c.key}</button>
          ))}
        </div>
        <AddButton onClick={add}>Add {cat} row</AddButton>
      </div>
      <p className="mb-3 text-sm text-[color:var(--mute)]">{meta.full}. The public board sorts by value, so changing a number re-ranks it automatically.</p>
      <div className={`${CARD} overflow-x-auto pb-scroll`}>
        <table className={`${ADM_TABLE} min-w-[640px]`}>
          <caption className="sr-only">{meta.full}</caption>
          <thead className={ADM_THEAD}><tr><th className={ADM_TH}>Rank</th><th className={ADM_TH}>Player</th><th className={ADM_TH}>Team</th><th className={ADM_TH}>GP</th><th className={ADM_TH}>{cat}</th><th className={ADM_TH} /></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-[color:var(--faint)]">No rows in this category.</td></tr>}
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                <td className="w-16 px-3 text-[color:var(--mute)]">{rankOf(i)}</td>
                <td className="min-w-[200px] px-1"><EditableCell label={`Row ${i + 1} player`} value={r.username} onCommit={(v) => patchRow(i, { username: v })} /></td>
                <td className="w-28 px-1"><EditableCell label={`Row ${i + 1} team`} value={r.teamId} options={teamOpts} onCommit={(v) => patchRow(i, { teamId: v })} /></td>
                <td className="w-24 px-1"><EditableCell label={`Row ${i + 1} games played`} type="number" min={0} max={200} value={r.gp} onCommit={(v) => patchRow(i, { gp: v })} /></td>
                <td className="w-28 px-1"><EditableCell label={`Row ${i + 1} ${cat} value`} type="number" min={0} max={meta.suffix === "%" ? 100 : 200} step="0.1" value={r.value} onCommit={(v) => patchRow(i, { value: v })} /></td>
                <td className="px-2"><span className="flex justify-end"><EditButton label={`Remove row ${i + 1}`} icon={Trash2} danger onClick={() => ui.confirm({ title: "Remove row?", message: `${r.username} will be removed from the ${cat} board.`, confirmLabel: "Remove", onConfirm: () => { patchRows((a) => a.filter((_, j) => j !== i)); notify("Row removed"); } })} /></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---- Data & backup ------------------------------------------------------------------ */
function validateImport(o) {
  if (!o || typeof o !== "object" || Array.isArray(o)) return "JSON must be an object with teams, schedule, staff and statLeaders.";
  if (!Array.isArray(o.teams) || !o.teams.length) return '"teams" must be a non-empty array.';
  const ids = new Set();
  const abbrs = new Set();
  const pins = new Set();
  for (const t of o.teams) {
    if (!t || typeof t.id !== "string" || !t.id) return "Every team needs a string id.";
    if (ids.has(t.id)) return `Duplicate team id "${t.id}".`;
    ids.add(t.id);
    if (typeof t.name !== "string" || typeof t.abbreviation !== "string") return `Team "${t.id}" needs a name and abbreviation.`;
    if (abbrs.has(t.abbreviation)) return `Duplicate abbreviation "${t.abbreviation}".`;
    abbrs.add(t.abbreviation);
    for (const k of ["wins", "losses", "pointsFor", "pointsAgainst"]) if (!Number.isFinite(t[k])) return `Team "${t.id}": ${k} must be a number.`;
    if (!LEAGUE_CONFIG.groups.includes(t.group)) return `Team "${t.id}": group must be one of ${LEAGUE_CONFIG.groups.join(", ")}.`;
    if (!/^[WL]\d+$/.test(t.streak || "")) return `Team "${t.id}": streak must look like W3 or L2.`;
    if (!/^#[0-9a-fA-F]{6}$/.test(t.primaryColor || "")) return `Team "${t.id}": primaryColor must be a hex color.`;
    if (!Array.isArray(t.roster)) return `Team "${t.id}": roster must be an array.`;
    for (const p of t.roster) if (!p || typeof p.username !== "string" || !POSITIONS.includes(p.position) || !Number.isFinite(p.number)) return `Team "${t.id}": every player needs username, position (PG/SG/SF/PF/C) and number.`;
    if (t.ownerPin) {
      if (!/^\d{4}$/.test(t.ownerPin)) return `Team "${t.id}": ownerPin must be 4 digits.`;
      if (t.ownerPin === LEAGUE_CONFIG.commissionerPin) return `Team "${t.id}": ownerPin clashes with the Commissioner PIN.`;
      if (pins.has(t.ownerPin)) return `Duplicate ownerPin ${t.ownerPin}.`;
      pins.add(t.ownerPin);
    }
  }
  if (!Array.isArray(o.schedule)) return '"schedule" must be an array.';
  for (const g of o.schedule) {
    if (!g || typeof g.id !== "string") return "Every game needs a string id.";
    if (!ids.has(g.home) || !ids.has(g.away)) return `Game "${g.id}" references an unknown team.`;
    if (!["upcoming", "live", "final"].includes(g.status)) return `Game "${g.id}": status must be upcoming, live or final.`;
    if (g.status !== "upcoming" && (!Number.isFinite(g.homeScore) || !Number.isFinite(g.awayScore))) return `Game "${g.id}" needs numeric scores.`;
  }
  if (!Array.isArray(o.staff)) return '"staff" must be an array.';
  if (o.bracket != null) {
    if (!Array.isArray(o.bracket)) return '"bracket" must be an array.';
    for (const m of o.bracket) {
      if (!m || typeof m.id !== "string" || !ROUND_ORDER.includes(m.round)) return "Every bracket match needs an id and a round (qf, sf or final).";
      for (const k of ["teamA", "teamB"]) if (m[k] && !ids.has(m[k])) return `Bracket match "${m.id}" references an unknown team.`;
    }
  }
  if (!o.statLeaders || typeof o.statLeaders !== "object" || Array.isArray(o.statLeaders)) return '"statLeaders" must be an object keyed by category.';
  for (const [k, rows] of Object.entries(o.statLeaders)) {
    if (!Array.isArray(rows)) return `statLeaders.${k} must be an array.`;
    for (const r of rows) if (!r || !ids.has(r.teamId) || !Number.isFinite(r.value)) return `statLeaders.${k}: every row needs a known teamId and numeric value.`;
  }
  return null;
}

function AdminData({ onExport, onReset, onClose }) {
  const { data, commit, notify } = usePortal();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const players = data.teams.reduce((n, t) => n + t.roster.length, 0);
  const apply = () => {
    let obj;
    try {
      obj = JSON.parse(text);
    } catch (e) {
      return setError(`Not valid JSON: ${e.message}`);
    }
    const err = validateImport(obj);
    if (err) return setError(err);
    commit(() => normalizeData({ teams: obj.teams, schedule: obj.schedule, staff: obj.staff, statLeaders: obj.statLeaders, bracket: obj.bracket }));
    setError("");
    setText("");
    notify(`Imported ${obj.teams.length} teams and ${obj.schedule.length} games`);
  };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { setText(String(r.result || "")); setError(""); };
    r.readAsText(f);
    e.target.value = "";
  };
  const box = `${CARD} p-5`;
  const btn = "pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight text-[color:var(--soft)] hover:bg-[color:var(--hover)]";
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={box}>
        <h3 className="pb-display text-2xl font-extrabold tracking-tight">Backup &amp; restore</h3>
        <p className="mt-2 text-sm text-[color:var(--mute)]">Everything you change is stored in this browser ({data.teams.length} teams, {players} players, {data.schedule.length} games). Export a JSON backup before clearing site data.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onExport} className={btn}><Download size={15} aria-hidden="true" /> Export Config JSON</button>
          <button type="button" onClick={() => { onReset(); }} className={`${btn} border-red-500/40 text-red-300 hover:bg-red-500/10`}><RotateCcw size={15} aria-hidden="true" /> Reset to Default</button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[color:var(--faint)]">To make your edits the new defaults for every visitor, export the JSON and paste its teams, schedule, staff and statLeaders into LEAGUE_CONFIG, then Reset.</p>
      </div>
      <div className={box}>
        <h3 className="pb-display text-2xl font-extrabold tracking-tight">Import JSON</h3>
        <p className="mt-2 text-sm text-[color:var(--mute)]">Replaces teams, schedule, staff and stat leaders with a previously exported file. It is validated first; nothing changes if anything is wrong.</p>
        <label className="mt-3 block">
          <span className="sr-only">League JSON</span>
          <textarea value={text} onChange={(e) => { setText(e.target.value); setError(""); }} rows={7} placeholder='{ "teams": [...], "schedule": [...], "staff": [...], "statLeaders": {...} }' className="pb-num w-full border border-[color:var(--line)] bg-[color:var(--sunk)] p-3 text-xs text-[color:var(--soft)] placeholder:text-[color:var(--dim)] focus:border-[color:var(--accent)] focus:outline-none" />
        </label>
        {error && <p role="alert" className="mt-2 border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={apply} disabled={!text.trim()} className="pb-cut pb-accent-bg pb-display inline-flex items-center gap-2 px-5 py-2 text-base font-extrabold tracking-tight hover:brightness-110 disabled:opacity-40">Apply import</button>
          <label className={`${btn} cursor-pointer`}>
            Load file
            <input type="file" accept="application/json,.json" onChange={onFile} className="sr-only" />
          </label>
        </div>
      </div>
    </div>
  );
}

/* ---- Dashboard shell ---------------------------------------------------------------------- */
function AdminDashboard({ onClose, onExport, onReset }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  const { data } = usePortal();
  const [tab, setTab] = useState("teams");
  const tabs = [
    { id: "teams", label: "Teams & Points", icon: Users },
    { id: "rosters", label: "Rosters", icon: UserPlus },
    { id: "games", label: "Schedule & Scores", icon: Calendar },
    { id: "bracket", label: "Bracket", icon: Trophy },
    { id: "stats", label: "Stat Leaders", icon: Target },
    { id: "data", label: "Data & Backup", icon: Download },
  ];
  const players = data.teams.reduce((n, t) => n + t.roster.length, 0);
  const finals = data.schedule.filter((g) => g.status === "final").length;
  const kpis = [
    ["Teams", data.teams.length],
    ["Players", players],
    ["Games", `${finals}/${data.schedule.length} final`],
    ["Leader rows", Object.values(data.statLeaders).reduce((n, r) => n + r.length, 0)],
  ];
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="admin-title" tabIndex={-1} className="pb-fade fixed inset-0 z-[62] overflow-y-auto bg-[color:var(--bg)]">
      <div className="sticky top-0 z-20 border-b border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--bg)_95%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center border border-[color:var(--accent)] bg-[color:var(--accent-glow)]"><LayoutDashboard size={18} className="pb-accent-text" aria-hidden="true" /></span>
            <div>
              <h2 id="admin-title" className="pb-display text-3xl font-extrabold leading-none tracking-tight">Admin Dashboard</h2>
              <p className="pb-num mt-1 text-xs text-[color:var(--faint)]">Commissioner. Changes save instantly.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-base font-extrabold tracking-tight hover:bg-[color:var(--hover)]"><X size={15} aria-hidden="true" /> Close</button>
        </div>
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6 pb-scroll">
          <div role="tablist" aria-label="Admin sections" className="flex gap-1">
            {tabs.map((t) => (
              <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`pb-display inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-lg font-extrabold tracking-tight transition-colors ${tab === t.id ? "border-[color:var(--accent)] text-[color:var(--fg)]" : "border-transparent text-[color:var(--faint)] hover:text-[color:var(--soft)]"}`}>
                <t.icon size={15} aria-hidden="true" /> {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <dl className="mb-6 grid grid-cols-2 border border-[color:var(--line)] bg-[color:var(--panel)] sm:grid-cols-4">
          {kpis.map(([k, v], i) => (
            <div key={k} className={`p-4 ${i % 2 === 1 ? "border-l border-[color:var(--line)]" : ""} ${i > 1 ? "border-t border-[color:var(--line)] sm:border-t-0" : ""} ${i > 0 ? "sm:border-l sm:border-[color:var(--line)]" : ""}`}>
              <dt className="pb-num text-xs text-[color:var(--faint)]">{k}</dt>
              <dd className="pb-num mt-1.5 text-2xl font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <div role="tabpanel" aria-label={tabs.find((t) => t.id === tab).label}>
          {tab === "teams" && <AdminTeams />}
          {tab === "rosters" && <AdminRosters />}
          {tab === "games" && <AdminGames />}
          {tab === "bracket" && <AdminBracket />}
          {tab === "stats" && <AdminStats />}
          {tab === "data" && <AdminData onExport={onExport} onReset={onReset} onClose={onClose} />}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. Footer + Toast
 * ========================================================================== */
function Footer({ cfg }) {
  return (
    <footer className="pb-ink border-t-4 border-[color:var(--accent2)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <Logo size={40} />
              <p className="pb-display text-3xl">{cfg.leagueName}</p>
            </div>
            <p className="pb-display mt-6 text-5xl pb-accent2-text sm:text-7xl">{cfg.leagueTagline}</p>
            <p className="mt-4 max-w-sm text-sm text-[color:var(--mute)]">A player-run Practical Basketball league in Indonesia.</p>
          </div>
          <nav className="lg:col-span-2" aria-label="Footer">
            <p className={`${EYEBROW} mb-3`}>Pages</p>
            <ul className="space-y-2">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={goTo(l.id)} className="text-base text-[color:var(--soft)] hover:text-[color:var(--fg)] hover:underline">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3">
            <p className={`${EYEBROW} mb-3`}>Join in</p>
            <div className="flex flex-col items-start gap-2">
              <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-2xl hover:bg-[color:var(--hover)]">
                <MessageCircle size={16} aria-hidden="true" /> Discord <ExternalLink size={12} className="text-[color:var(--faint)]" aria-hidden="true" />
              </a>
              <a href={cfg.robloxGroupUrl} target="_blank" rel="noopener noreferrer" className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-4 py-2 text-2xl hover:bg-[color:var(--hover)]">
                <Users size={16} aria-hidden="true" /> Roblox group <ExternalLink size={12} className="text-[color:var(--faint)]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[color:var(--line)] pt-6">
          <p className="max-w-2xl text-sm leading-relaxed text-[color:var(--faint)]">
            Not affiliated with Roblox Corporation or Practical Basketball. All trademarks and game assets belong to their owners.
          </p>
          <a href="#home" onClick={goTo("home")} className="inline-flex items-center gap-2 text-sm text-[color:var(--mute)] hover:text-[color:var(--fg)]">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function Toast({ toast, lifted }) {
  return (
    <div className={`pointer-events-none fixed inset-x-0 z-[80] ${lifted ? "bottom-24" : "bottom-6"} flex justify-center px-4`} role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className="pb-pop pb-cut flex items-center gap-2.5 border border-[color:var(--line3)] bg-[color:var(--hover)] px-4 py-2.5 text-sm shadow-2xl">
          <Check size={15} className="text-[color:var(--good)]" aria-hidden="true" />
          <span className="pb-num text-xs">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * App
 * ========================================================================== */
export default function PracticalBasketballLeagueHub() {
  const [data, setDataState] = useState(loadData);
  const dataRef = useRef(data);
  const [session, setSession] = useState(loadSession);
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [toast, setToast] = useState(null);
  const [dialog, setDialog] = useState(null); // { kind: "login" | "form" | "confirm", spec?, id }
  const [adminOpen, setAdminOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  /** Apply an edit: fn(currentData) -> newData. Persisted immediately. */
  const commit = useCallback((fn) => {
    const next = fn(dataRef.current);
    dataRef.current = next;
    setDataState(next);
    saveLS(STORAGE_KEY, next);
  }, []);

  // A persisted session is only honoured while its PIN still matches the team's current PIN.
  const vs = useMemo(() => {
    if (!session) return null;
    if (session.role === "commissioner") return session;
    if (session.role === "owner" && data.teams.some((t) => t.id === session.teamId && t.ownerPin === session.pin)) return session;
    return null;
  }, [session, data.teams]);
  const isCommish = vs?.role === "commissioner";
  const ownTeamId = vs?.role === "owner" ? vs.teamId : null;

  // Keep the runtime team lookup in sync before children render.
  syncTeams(data.teams);

  const cfg = useMemo(() => {
    const ids = new Set(data.teams.map((t) => t.id));
    return {
      ...LEAGUE_CONFIG,
      teams: data.teams,
      schedule: data.schedule.filter((g) => ids.has(g.home) && ids.has(g.away)),
      statLeaders: Object.fromEntries(
        Object.entries(data.statLeaders).map(([k, rows]) => [k, (rows || []).filter((r) => ids.has(r.teamId))])
      ),
      staff: [...data.staff, ...ownerStaff(data.teams)],
      bracket: data.bracket,
    };
  }, [data]);

  const ranks = useMemo(() => computeRanks(data.teams), [data.teams]);

  const closeDialog = useCallback(() => setDialog(null), []);
  const ui = useMemo(
    () => ({
      form: (spec) => setDialog({ kind: "form", spec, id: Date.now() }),
      confirm: (spec) => setDialog({ kind: "confirm", spec, id: Date.now() }),
    }),
    []
  );

  const login = (s) => {
    const sess = s.role === "owner" ? { ...s, pin: data.teams.find((t) => t.id === s.teamId)?.ownerPin } : s;
    setSession(sess);
    saveLS(SESSION_KEY, sess);
    setDialog(null);
    notify(s.role === "commissioner" ? "Commissioner mode unlocked" : `Signed in as ${TEAMS_BY_ID[s.teamId]?.name} owner`);
  };
  const logout = () => {
    setAdminOpen(false);
    setSession(null);
    saveLS(SESSION_KEY, null);
    notify("Logged out");
  };

  const exportConfig = () => {
    const json = JSON.stringify({ ...LEAGUE_CONFIG, ...dataRef.current, exportedAt: new Date().toISOString() }, null, 2);
    try {
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "pbl-league-config.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify("Exported pbl-league-config.json");
    } catch (e) {
      copyText(json).then((ok) => notify(ok ? "Download blocked, JSON copied to clipboard" : "Export failed"));
    }
  };
  const resetAll = () =>
    ui.confirm({
      title: "Reset to default?",
      message: "This discards every edit saved in this browser and restores the original league data (teams, schedule, stat leaders and staff).",
      confirmLabel: "Reset everything",
      onConfirm: () => {
        saveLS(STORAGE_KEY, null);
        const d = normalizeData(defaultData());
        dataRef.current = d;
        setDataState(d);
        setSelectedTeamId(null);
        notify("League data reset to default");
      },
    });

  const portal = useMemo(
    () => ({
      session: vs, isCommish, ownTeamId, data, commit, ui, notify,
      canEditTeam: (id) => isCommish || ownTeamId === id,
    }),
    [vs, isCommish, ownTeamId, data, commit, ui, notify]
  );

  const selectedTeam = selectedTeamId ? TEAMS_BY_ID[selectedTeamId] : null;
  const ownTeam = ownTeamId ? TEAMS_BY_ID[ownTeamId] : null;

  return (
    <PortalContext.Provider value={portal}>
      <div
        className={`pb-root pb-ink min-h-screen overflow-x-clip ${vs ? "pb-20" : ""}`}
      >
        <GlobalStyle />
        <a href="#standings" onClick={goTo("standings")} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:bg-white focus:px-3 focus:py-2 focus:text-black">
          Skip to standings
        </a>
        <Ticker games={cfg.schedule} />
        <Navbar
          active={active}
          cfg={cfg}
          portal={{ session: vs, team: ownTeam, onLogin: () => setDialog({ kind: "login", id: Date.now() }), onLogout: logout, onAdmin: () => setAdminOpen(true) }}
        />
        <main>
          <Hero cfg={cfg} onSelectTeam={setSelectedTeamId} />
          <Standings cfg={cfg} onSelectTeam={setSelectedTeamId} />
          <Bracket cfg={cfg} onSelectTeam={setSelectedTeamId} />
          <Schedule cfg={cfg} />
          <StatLeaders cfg={cfg} onSelectTeam={setSelectedTeamId} />
          <Rulebook cfg={cfg} />
          <Staff cfg={cfg} onCopy={notify} />
        </main>
        <Footer cfg={cfg} />
        {selectedTeam && (
          <TeamModal
            team={selectedTeam}
            leagueRank={ranks.league[selectedTeam.id]}
            groupRank={ranks.group[selectedTeam.id]}
            onClose={() => setSelectedTeamId(null)}
          />
        )}
        {vs && <PortalBar session={vs} team={ownTeam} onExport={exportConfig} onReset={resetAll} onLogout={logout} onAdmin={() => setAdminOpen(true)} />}
        {adminOpen && isCommish && <AdminDashboard onClose={() => setAdminOpen(false)} onExport={exportConfig} onReset={resetAll} />}
        {dialog?.kind === "login" && <LoginModal teams={data.teams} onLogin={login} onClose={closeDialog} />}
        {dialog?.kind === "form" && <FormModal key={dialog.id} spec={dialog.spec} onClose={closeDialog} />}
        {dialog?.kind === "confirm" && <ConfirmModal key={dialog.id} spec={dialog.spec} onClose={closeDialog} />}
        <Toast toast={toast} lifted={!!vs} />
      </div>
    </PortalContext.Provider>
  );
}
