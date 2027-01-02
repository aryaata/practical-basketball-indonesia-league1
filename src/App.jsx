import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Menu, X, Trophy, Users, Clock, ChevronDown, ChevronRight, Copy, Check, ExternalLink, Crown, Flag, Palette, Mic, Globe, ArrowUp, ArrowDown, ArrowUpDown, MapPin, MessageCircle, Target, Activity, Tv, ArrowUpRight, Briefcase, Lock, Wrench, Video, Rocket } from "lucide-react";

/* ============================================================================
 * HARDCODED_DATA  <-- EDIT THIS BLOCK
 * ----------------------------------------------------------------------------
 * Semua data liga ada di sini. Edit angkanya, commit ke GitHub, Vercel deploy otomatis.
 * Everything the site shows lives in this one object. There is no database and no login.
 *
 * TEAMS      Satu baris per tim. `group` harus "W" (Wilayah Barat) atau "E" (Wilayah Timur).
 *            Update `wins`, `losses`, dan `streak` ("W2" = menang 2 beruntun, "L1" = kalah 1).
 *            `pointsFor` / `pointsAgainst` = total poin; dipakai untuk selisih poin (Diff).
 *            `id` = kode pendek huruf kecil, tanpa spasi. Dipakai oleh schedule, bracket & statLeaders.
 *            Opsional: gm, owner, ownerDiscord, motto, secondaryColor, roster (number pemain opsional).
 * BRACKET    Isi `teamA` / `teamB` di empat quarterfinal (pakai `id` tim). Isi `scoreA` / `scoreB`
 *            setelah main. Semifinal dan final terisi sendiri dari pemenang. Pemenang = skor lebih tinggi.
 *            Seed: W1 vs E4, E1 vs W4, W2 vs E3, E2 vs W3.
 * SCHEDULE   Satu objek per game. status: "upcoming" | "live" | "final". Lihat contoh di bawah.
 * STAT LEADERS  Per kategori (PPG, APG, RPG, SPG, BPG, "3P%"), daftar pemain. Urutan otomatis dari `value`.
 * STAFF      Daftar staff. department = role Discord: Founder | Staff | League Management | Staff Media | Staff Design | Helper | Content Creator | Server Booster.
 *
 * Tips: jaga koma dan tanda kutip tetap rapi. Kalau situs kosong/error setelah edit, cek koma yang hilang.
 * ========================================================================== */
const HARDCODED_DATA = {
  /* ------------------------------------------------------------------ TEAMS */
  teams: [
    // ---- Wilayah Barat ("W")
    { id: "fajar",       name: "Team Fajar",             abbreviation: "FJR", group: "W", primaryColor: "#c8202b", wins: 3, losses: 0, streak: "W3", pointsFor: 221, pointsAgainst: 123, owner: "fajarskynet20", ownerDiscord: "ridiculamdeeznut",
      roster: [
        { username: "fajarskynet20", discord: "ridiculamdeeznut", position: "PF/C", gp: 1, ppg: 10.0, rpg: 5.0, apg: 8.0, spg: 0.0, bpg: 5.0 },
        { username: "tzuizm", discord: "tzuis", position: "SF", gp: 1, ppg: 21.0, rpg: 8.0, apg: 9.0, spg: 2.0, bpg: 4.0 },
        { username: "abordplayz", discord: "adel_3", position: "SG", gp: 0 },
        { username: "SenaLonzo", discord: "senalonzo", position: "PG", gp: 1, ppg: 21.0, rpg: 4.0, apg: 13.0, spg: 4.0, bpg: 0.0 },
        { username: "Aldrian26", discord: "aldrian26", position: "SG", gp: 1, ppg: 54.0, rpg: 1.0, apg: 8.0, spg: 3.0, bpg: 0.0 },
        { username: "icym14", discord: ".icesanity", position: "SF", gp: 0 },
        { username: "sabersus", discord: "sabersus.", position: "PG", gp: 1, ppg: 6.0, rpg: 2.0, apg: 2.0, spg: 1.0, bpg: 0.0 },
        { username: "AidenN_bxyY", discord: "aidenbxyy", gp: 0 }
      ] },
    { id: "sempakijo",   name: "Team Sempak Ijo",        abbreviation: "SIJ", group: "W", primaryColor: "#15803d", wins: 3, losses: 0, streak: "W3", pointsFor: 380, pointsAgainst: 307, owner: "sempakijo1122", ownerDiscord: "BangoBango Susu Obamba Olajide",
      roster: [
        { username: "r1z4an_2", discord: "rinz", position: "SG", gp: 2, ppg: 25.0, rpg: 1.5, apg: 7.0, spg: 0.5, bpg: 0.0 },
        { username: "Enzopesona", discord: "Kenjooh", position: "PG", gp: 2, ppg: 28.0, rpg: 2.5, apg: 17.0, spg: 9.0, bpg: 0.0 },
        { username: "Abdiensa", discord: "agus", position: "C", gp: 3, ppg: 14.7, rpg: 4.7, apg: 2.7, spg: 0.3, bpg: 0.0 },
        { username: "redx95", discord: "Kenganteng", position: "SG", gp: 3, ppg: 65.3, rpg: 1.7, apg: 6.0, spg: 1.7, bpg: 0.0 },
        { username: "JohnnyMcguire716", discord: "ronzo", gp: 0 },
        { username: "sempakijo1122", discord: "BangoBango Susu Obamba Olajide", gp: 0 },
        { username: "UCANTGUARDMEEEEOP", discord: "Han", position: "SF", gp: 3, ppg: 7.0, rpg: 0.3, apg: 2.3, spg: 0.0, bpg: 0.0 },
        { username: "FlushyBq", discord: "Zetour", gp: 0 },
        { username: "NbaPrxspect", gp: 1, ppg: 15.0, rpg: 4.0, apg: 21.0, spg: 0.0, bpg: 0.0 },
        { username: "Bhum4real", gp: 1, ppg: 4.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 1.0 }
      ] },
    { id: "noel",        name: "Team Noel",              abbreviation: "NOL", group: "W", primaryColor: "#1d4ed8", wins: 2, losses: 1, streak: "W1", pointsFor: 194, pointsAgainst: 187, owner: "NoellAlt", ownerDiscord: "Noel",
      roster: [
        { username: "NoellAlt", discord: "Noel", position: "PF/SF", gp: 1, ppg: 19.0, rpg: 0.0, apg: 8.0, spg: 0.0, bpg: 1.0 },
        { username: "FamousSB", discord: "Kapa", position: "PF", gp: 1, ppg: 15.0, rpg: 3.0, apg: 4.0, spg: 0.0, bpg: 0.0 },
        { username: "RoxxyDear", discord: "Zant", position: "PG", gp: 2, ppg: 45.0, rpg: 0.0, apg: 5.0, spg: 4.5, bpg: 0.0 },
        { username: "ZimbabweanDiver", discord: "m1ntcndition", gp: 0 },
        { username: "rjgamingpro1232", discord: "brororo", gp: 0 },
        { username: "Ryodivaio2011", discord: "ryo_yo_yo_yo", position: "PG", gp: 1, ppg: 23.0, rpg: 0.0, apg: 9.0, spg: 1.0, bpg: 0.0 },
        { username: "BOY_INDOJATENG", discord: "aguslapar_buk", position: "SF", gp: 1, ppg: 4.0, rpg: 2.0, apg: 5.0, spg: 0.0, bpg: 0.0 },
        { username: "AkhtarG4yRusydi", gp: 1, ppg: 5.0, rpg: 3.0, apg: 0.0, spg: 0.0, bpg: 0.0 },
        { username: "Swinglye1", position: "PG", gp: 1, ppg: 11.0, rpg: 1.0, apg: 5.0, spg: 0.0, bpg: 0.0 },
        { username: "AlolsTrancl", discord: "bitchsitdown69", gp: 0 }
      ] },
    { id: "tzy27",       name: "Team tzy_27",            abbreviation: "TZY", group: "W", primaryColor: "#7c3aed", wins: 0, losses: 0, streak: "W0", pointsFor: 0, pointsAgainst: 0, owner: "wetorz9", ownerDiscord: "tzy_27",
      roster: [
        { username: "weesdamanthemonth", discord: "95052_", gp: 0 },
        { username: "malykator", discord: "malikaitor.", gp: 0 },
        { username: "YTDB_Gmbul", discord: "marsfullpower", gp: 0 },
        { username: "Davin_Leon15", discord: "deez_vin", gp: 0 },
        { username: "wetorz9", discord: "tzy_27", gp: 0 }
      ] },
    { id: "lazhardi",    name: "Team Lazhardi",          abbreviation: "LZH", group: "W", primaryColor: "#0e7490", wins: 0, losses: 3, streak: "L3", pointsFor: 152, pointsAgainst: 175, owner: "Lazhardi", ownerDiscord: "lazhardi",
      roster: [
        { username: "Lazhardi", discord: "lazhardi", position: "PF", gp: 1, ppg: 6.0, rpg: 8.0, apg: 3.0, spg: 1.0, bpg: 2.0 },
        { username: "OnivleM", discord: "Seb", position: "SG", gp: 1, ppg: 46.0, rpg: 5.0, apg: 4.0, spg: 0.0, bpg: 0.0 },
        { username: "Dashuchiha0987", discord: "Bramm.", position: "PG", gp: 1, ppg: 12.0, rpg: 0.0, apg: 9.0, spg: 0.0, bpg: 0.0 },
        { username: "NwInArs", discord: "aja_m82", gp: 0 },
        { username: "Glaze9988", discord: "ahmadyasinhm88", gp: 0 },
        { username: "ninja342r", discord: "dapino24", gp: 0 },
        { username: "faidhathalah", discord: "supercat6444", gp: 0 },
        { username: "karobita_25", discord: "kenzz258", gp: 0 },
        { username: "vtullas", position: "SF", gp: 1, ppg: 5.0, rpg: 0.0, apg: 5.0, spg: 0.0, bpg: 0.0 },
        { username: "minimalsangar12", position: "PG", gp: 2, ppg: 8.0, rpg: 3.0, apg: 7.0, spg: 0.0, bpg: 0.0 }
      ] },
    { id: "valorax",     name: "Team Valorax",           abbreviation: "VLX", group: "W", primaryColor: "#b45309", wins: 0, losses: 3, streak: "L3", pointsFor: 172, pointsAgainst: 237, owner: "Valoraxk", ownerDiscord: "vraxko",
      roster: [
        { username: "Valoraxk", discord: "vraxko", position: "PF", gp: 1, ppg: 29.0, rpg: 4.0, apg: 8.0, spg: 0.0, bpg: 1.0 },
        { username: "bdaconhrairr", discord: "yoursillyfriend.", position: "SF", gp: 0 },
        { username: "PanciGosong232", discord: "waievv", position: "SF", gp: 1, ppg: 13.0, rpg: 1.0, apg: 11.0, spg: 0.0, bpg: 2.0 },
        { username: "Devencahya", gp: 0 },
        { username: "C1B2RO", discord: "bussinns", gp: 0 },
        { username: "lutfimaulana2204", discord: "lutfimaulana22", position: "PG", gp: 0 },
        { username: "wolfykiller123", position: "PG/SG", gp: 1, ppg: 26.0, rpg: 1.0, apg: 3.0, spg: 0.0, bpg: 0.0 },
        { username: "Robloxiand7j3e5a7m", position: "SG/PF", gp: 1, ppg: 37.0, rpg: 2.0, apg: 4.0, spg: 0.0, bpg: 0.0 },
        { username: "meruemoes", position: "C", gp: 1, ppg: 7.0, rpg: 9.0, apg: 6.0, spg: 1.0, bpg: 0.0 },
        { username: "zaxgantengabiz123", discord: "zax", gp: 0 }
      ] },
    { id: "erpangaming", name: "Team Erpangamingpro",    abbreviation: "EPG", group: "W", primaryColor: "#be185d", wins: 1, losses: 2, streak: "L1", pointsFor: 239, pointsAgainst: 329, owner: "erpangamingpro", ownerDiscord: "justnatan0853",
      roster: [
        { username: "erpangamingpro", discord: "justnatan0853", position: "C", gp: 2, ppg: 18.5, rpg: 1.0, apg: 7.0, spg: 0.0, bpg: 0.0 },
        { username: "S0meR4ndomGuyisHere", discord: "captainchicken89", position: "SG", gp: 2, ppg: 20.5, rpg: 2.0, apg: 7.0, spg: 2.0, bpg: 0.0 },
        { username: "korelteto", discord: "korelteto11", gp: 1, ppg: 19.0, rpg: 2.0, apg: 10.0, spg: 1.0, bpg: 0.0 },
        { username: "Beglan00", discord: "fafafaffantat", position: "SF", gp: 1, ppg: 0.0, rpg: 1.0, apg: 1.0, spg: 0.0, bpg: 0.0 },
        { username: "yantomom", discord: "vollbolt", position: "SG", gp: 2, ppg: 4.5, rpg: 0.5, apg: 3.0, spg: 0.0, bpg: 0.0 },
        { username: "12345detroi", discord: "kensss2314", position: "PF", gp: 2, ppg: 29.0, rpg: 3.0, apg: 5.0, spg: 0.5, bpg: 0.5 },
        { username: "gilakanjay1", gp: 1, ppg: 0.0, rpg: 4.0, apg: 3.0, spg: 0.0, bpg: 0.0 }
      ] },
    // ---- Wilayah Timur ("E")
    { id: "aokijimera",  name: "Team Aokijimera",        abbreviation: "AOK", group: "E", primaryColor: "#ea580c", wins: 2, losses: 1, streak: "L1", pointsFor: 215, pointsAgainst: 211, owner: "Aokijimera", ownerDiscord: "lolbree1570",
      roster: [
        { username: "Aokijimera", discord: "lolbree1570", gp: 0 },
        { username: "Robloxiann0s3f3x0f", discord: "bambamw_", gp: 1, ppg: 17.0, rpg: 1.0, apg: 3.0, spg: 0.0, bpg: 0.0 },
        { username: "ZYURAAAJA", discord: "sennkyma", gp: 0 },
        { username: "Sutzy_64", discord: "sutzy_56", gp: 1, ppg: 17.0, rpg: 2.0, apg: 6.0, spg: 3.0, bpg: 0.0 },
        { username: "limbadberjenggot", discord: "archiviste1", gp: 1, ppg: 38.0, rpg: 4.0, apg: 8.0, spg: 0.0, bpg: 0.0 },
        { username: "Ranz310707", discord: "stillinhate", gp: 0 },
        { username: "bonnosV2", discord: "Jeh", gp: 1, ppg: 13.0, rpg: 5.0, apg: 6.0, spg: 0.0, bpg: 0.0 },
        { username: "cool_master13456", discord: "mkaeon", gp: 1, ppg: 3.0, rpg: 0.0, apg: 7.0, spg: 0.0, bpg: 2.0 },
        { username: "AnwarlopoFan", discord: "lucifylynn", gp: 0 },
        { username: "EziiKun", discord: "Riski1633", gp: 0 },
        { username: "lynryn3", discord: "zennnouui", gp: 0 }
      ] },
    { id: "indogali",    name: "Team Indog_ali",         abbreviation: "IND", group: "E", primaryColor: "#0369a1", wins: 1, losses: 0, streak: "W1", pointsFor: 0, pointsAgainst: 0, owner: "INDOG_ALI", ownerDiscord: "zes_77",
      roster: [
        { username: "klokotoka", discord: "iwlyumbd", gp: 0 },
        { username: "indoaliii", discord: "kizari.", gp: 0 },
        { username: "DemHyunji", discord: "21aariq", gp: 0 },
        { username: "INDOG_ALI", discord: "zes_77", gp: 0 },
        { username: "chocolatem1lks", discord: "144hz_03", gp: 0 },
        { username: "Ryuunshu", discord: ".faiiii.", gp: 0 },
        { username: "tearsfellsilentlyy", discord: "198f", gp: 0 },
        { username: "indo_aliii", discord: "kizari_.", gp: 0 },
        { username: "mirchiell", discord: "hw2n", gp: 0 }
      ] },
    { id: "camertom",    name: "Team Camertomthebottom", abbreviation: "CTB", group: "E", primaryColor: "#4d7c0f", wins: 0, losses: 0, streak: "W0", pointsFor: 0, pointsAgainst: 0, owner: "camertomthebottom", ownerDiscord: "monkeeeee141512573422",
      roster: [
        { username: "camertomthebottom", discord: "monkeeeee141512573422", gp: 0 },
        { username: "Curlymaey", discord: "havenport_", gp: 0 },
        { username: "imfromoof0", discord: "ben6.3_5", gp: 0 },
        { username: "rupiahmelemahwok", discord: "brusce0521_33753", gp: 0 },
        { username: "realbox107", discord: "justbonz1", gp: 0 }
      ] },
    { id: "privet",      name: "Team Privet",            abbreviation: "PRV", group: "E", primaryColor: "#6d28d9", wins: 0, losses: 1, streak: "L1", pointsFor: 0, pointsAgainst: 0, owner: "UraniumRB", ownerDiscord: "Privet",
      roster: [
        { username: "UraniumRB", discord: "Privet", gp: 0 },
        { username: "Udinasepsu3", discord: "Joko", gp: 0 },
        { username: "ifwbuba", discord: "buba", gp: 0 },
        { username: "grn0vz", discord: "juan", gp: 0 },
        { username: "27cys", discord: "lepetittprince", gp: 0 },
        { username: "Westcomps", discord: "Westcomps", gp: 0 }
      ] },
    { id: "bobaenaks",   name: "Team Boba Enaks",        abbreviation: "BBE", group: "E", primaryColor: "#a16207", wins: 2, losses: 0, streak: "W2", pointsFor: 171, pointsAgainst: 125, owner: "BobaEnaks", ownerDiscord: "tuperwares_",
      roster: [
        { username: "joseectd", discord: "joseectd", gp: 0 },
        { username: "rizixsss", discord: "rizixs", gp: 0 },
        { username: "BobaEnaks", discord: "tuperwares_", gp: 0 },
        { username: "darrelprole", discord: "dadarr2", gp: 0 },
        { username: "h6sui", discord: "yyiura", gp: 0 },
        { username: "WONGIRENGJEMBUTEN205", discord: "yayolo", position: "SG", gp: 2, ppg: 24.0, rpg: 1.5, apg: 4.0, spg: 0.5, bpg: 0.5 },
        { username: "KJapes", discord: "angelskept", gp: 1, ppg: 78.0, rpg: 1.0, apg: 6.0, spg: 7.0, bpg: 0.0 },
        { username: "mentalhealtgone", gp: 1, ppg: 12.0, rpg: 0.0, apg: 0.0, spg: 0.0, bpg: 0.0 },
        { username: "minimalsangar12", position: "PG", gp: 1, ppg: 13.0, rpg: 3.0, apg: 6.0, spg: 0.0, bpg: 0.0 },
        { username: "Putraww32", position: "SF", gp: 1, ppg: 6.0, rpg: 0.0, apg: 0.0, spg: 0.0, bpg: 0.0 },
        { username: "keiymk7", position: "PF", gp: 1, ppg: 0.0, rpg: 1.0, apg: 4.0, spg: 0.0, bpg: 0.0 },
        { username: "Slender_pro27", position: "C", gp: 2, ppg: 7.0, rpg: 10.0, apg: 2.5, spg: 0.0, bpg: 2.0 }
      ] },
    { id: "realyano",    name: "Team realyanokoji123",   abbreviation: "RYK", group: "E", primaryColor: "#0f766e", wins: 0, losses: 1, streak: "L1", pointsFor: 0, pointsAgainst: 0, owner: "realayanokoji123", ownerDiscord: "yatheem",
      roster: [
        { username: "realayanokoji123", discord: "yatheem", gp: 0 },
        { username: "ZackyBabapp", discord: "zackybabap", gp: 0 },
        { username: "yuundai", discord: "proudesu", gp: 0 },
        { username: "monarchwisp", discord: "monarchwisp", gp: 0 },
        { username: "iamalegend19", discord: "iamalegend19", gp: 0 },
        { username: "Siscakohlthegoay", discord: "deesy", gp: 0 },
        { username: "notplagixr1zed", discord: "lilah.de", gp: 0 }
      ] },
    { id: "markush",     name: "Team Markush",           abbreviation: "MKS", group: "E", primaryColor: "#9f1239", wins: 0, losses: 2, streak: "L2", pointsFor: 131, pointsAgainst: 181, owner: "Markush",
      roster: [
        { username: "Marvello1703", discord: "mar.mar.mars", position: "PF", gp: 1, ppg: 0.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 0.0 },
        { username: "PENY0LIHANDAL", discord: "qays8553", position: "C", gp: 1, ppg: 4.0, rpg: 2.0, apg: 2.0, spg: 0.0, bpg: 0.0 },
        { username: "AJLN7", discord: "papuamerdekka", position: "PG", gp: 1, ppg: 19.0, rpg: 1.0, apg: 3.0, spg: 1.0, bpg: 0.0 },
        { username: "afraidofgoinginsane", discord: "mquj", position: "SG", gp: 1, ppg: 12.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 0.0 },
        { username: "Shrimple", discord: "klom456", gp: 0 },
        { username: "KingManNoob", discord: "atorpro", gp: 0 },
        { username: "jakeganteng1234", discord: "gyudoonn", gp: 0 },
        { username: "WesleyWijaya9", discord: "awfeee_", gp: 0 },
        { username: "biybin", discord: "yanto_keren", gp: 0 }
      ] },
    // Contoh field opsional / optional fields:
    // { id: "xxx", name: "Team X", abbreviation: "XXX", group: "W", primaryColor: "#123456", secondaryColor: "#abcdef",
    //   wins: 0, losses: 0, streak: "W0", pointsFor: 0, pointsAgainst: 0,
    //   gm: "NamaGM", owner: "NamaOwner", ownerDiscord: "owner#1234", motto: "Moto tim", recruitment: "Open Tryouts", // atau "Roster Locked"
    //   roster: [{ username: "Pemain1", number: 7, position: "PG", role: "Captain", gp: 1, ppg: 12.0, rpg: 3.0, apg: 5.0, spg: 1.0, bpg: 0.0 }] },
  ],

  /* ---------------------------------------------------------------- BRACKET */
  // qf = quarterfinal, sf = semifinal. `from` di sf/final = pertandingan sebelumnya. Jangan ubah id/round/from/seed.
  bracket: [
    { id: "qf1",   round: "qf",    label: "Quarterfinal 1", seedA: "W1", seedB: "E4", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf2",   round: "qf",    label: "Quarterfinal 2", seedA: "E1", seedB: "W4", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf3",   round: "qf",    label: "Quarterfinal 3", seedA: "W2", seedB: "E3", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "qf4",   round: "qf",    label: "Quarterfinal 4", seedA: "E2", seedB: "W3", teamA: null, teamB: null, scoreA: null, scoreB: null, date: "", time: "" },
    { id: "sf1",   round: "sf",    label: "Semifinal 1",    from: ["qf1", "qf2"], scoreA: null, scoreB: null, date: "", time: "" },
    { id: "sf2",   round: "sf",    label: "Semifinal 2",    from: ["qf3", "qf4"], scoreA: null, scoreB: null, date: "", time: "" },
    { id: "final", round: "final", label: "Grand Final",    from: ["sf1", "sf2"], scoreA: null, scoreB: null, date: "", time: "" },
    // Contoh isi: teamA: "fajar", teamB: "markush", scoreA: 48, scoreB: 41, date: "2027-01-10", time: "20:00"
  ],

  /* --------------------------------------------------------------- SCHEDULE */
  schedule: [
    { id: "g10", status: "final", date: "2026-12-28", time: "20:00", tz: "WIB", home: "erpangaming", away: "lazhardi", homeScore: 68, awayScore: 66, stream: { status: "none" } },
    { id: "g8", status: "final", date: "2026-12-27", time: "20:00", tz: "WIB", home: "indogali", away: "privet", homeScore: 20, awayScore: 0, forfeit: true, note: "Forfeit: not enough players for the losing team.", stream: { status: "none" } },
    { id: "g9", status: "final", date: "2026-12-27", time: "20:00", tz: "WIB", home: "bobaenaks", away: "markush", homeScore: 56, awayScore: 35, mvp: "WONGIRENGJEMBUTEN205", mvpLine: "30 PTS · 3 AST · 1 STL · 8/11 3PT", note: "Mercy rule: 1 player disconnected and did not bring a sub.", stream: { status: "none" } },
    { id: "g7", status: "final", date: "2026-12-26", time: "19:30", tz: "WIB", home: "sempakijo", away: "noel", homeScore: 101, awayScore: 87, homeQ: [33, 28, 20, 20], awayQ: [27, 16, 25, 19], mvp: "redx95", mvpLine: "39 PTS · 7 AST · 1 STL · 13/15 3PT", stream: { status: "none" } },
    { id: "g1", status: "final", date: "2026-12-19", time: "19:12", tz: "WIB", home: "fajar", away: "erpangaming", homeScore: 132, awayScore: 57, homeQ: [37, 31, 29, 35], awayQ: [8, 21, 15, 13], mvp: "Aldrian26", mvpLine: "54 PTS · 8 AST · 3 STL · 16/20 3PT", stream: { status: "none" } },
    { id: "g2", status: "final", date: "2026-12-19", time: "19:12", tz: "WIB", home: "valorax", away: "sempakijo", homeScore: 106, awayScore: 148, homeQ: [26, 25, 30, 31], awayQ: [32, 42, 32, 42], mvp: "redx95", mvpLine: "68 PTS · 7 AST · 4 STL · 22/24 3PT", stream: { status: "none" } },
    { id: "g3", status: "final", date: "2026-12-19", time: "19:12", tz: "WIB", home: "aokijimera", away: "markush", homeScore: 125, awayScore: 96, stream: { status: "none" } },
    { id: "g4", status: "final", date: "2026-12-20", time: "22:20", tz: "WIB", home: "lazhardi", away: "noel", homeScore: 86, awayScore: 107, homeQ: [19, 16, 22, 32], awayQ: [28, 25, 29, 25], mvp: "RoxxyDear", mvpLine: "54 PTS · 4 AST · 6 STL · 18/21 3PT", stream: { status: "none" } },
    { id: "g5", status: "final", date: "2026-12-20", time: "22:20", tz: "WIB", home: "aokijimera", away: "realyano", homeScore: 20, awayScore: 0, forfeit: true, note: "Forfeit: not enough players for the losing team.", stream: { status: "none" } },
    { id: "g6", status: "final", date: "2026-12-20", time: "22:20", tz: "WIB", home: "fajar", away: "valorax", homeScore: 89, awayScore: 66, homeQ: [26, 17, 21, 25], awayQ: [18, 19, 16, 13], mvp: "ABordPlayz", mvpLine: "25 PTS · 4 AST · 5/9 3PT", stream: { status: "none" } },

    { id: "g11", status: "final", date: "2027-01-01", time: "18:30", endTime: "19:30", tz: "WIB", home: "fajar", away: "lazhardi", homeScore: 20, awayScore: 0, forfeit: true, stream: { status: "none" } },
    { id: "g12", status: "final", date: "2027-01-01", time: "19:30", endTime: "20:30", tz: "WIB", home: "aokijimera", away: "bobaenaks", homeScore: 90, awayScore: 115, mvp: "KJapes", mvpLine: "78 PTS · 6 AST · 7 STL · 22/25 3PT", stream: { status: "none" } },
    { id: "g13", status: "final", date: "2027-01-02", time: "18:30", endTime: "19:30", tz: "WIB", home: "valorax", away: "noel", homeScore: 0, awayScore: 20, forfeit: true, stream: { status: "none" } },
    { id: "g14", status: "upcoming", date: "2027-01-02", time: "19:30", endTime: "20:30", tz: "WIB", home: "realyano", away: "privet", stream: { status: "none" } },
    { id: "g15", status: "final", date: "2027-01-02", time: "17:30", endTime: "18:30", tz: "WIB", home: "erpangaming", away: "sempakijo", homeScore: 114, awayScore: 131, mvp: "redx95", mvpLine: "89 PTS · 4 AST · 29/31 3PT", stream: { status: "none" } },
    { id: "g16", status: "upcoming", date: "2027-01-03", time: "19:30", endTime: "20:30", tz: "WIB", home: "markush", away: "indogali", stream: { status: "none" } },
    { id: "g17", status: "upcoming", date: "2027-01-08", time: "18:30", endTime: "19:30", tz: "WIB", home: "fajar", away: "noel", stream: { status: "none" } },
    { id: "g18", status: "upcoming", date: "2027-01-08", time: "19:30", endTime: "20:30", tz: "WIB", home: "aokijimera", away: "privet", stream: { status: "none" } },
    { id: "g19", status: "upcoming", date: "2027-01-09", time: "18:30", endTime: "19:30", tz: "WIB", home: "lazhardi", away: "sempakijo", stream: { status: "none" } },
    { id: "g20", status: "upcoming", date: "2027-01-09", time: "19:30", endTime: "20:30", tz: "WIB", home: "bobaenaks", away: "indogali", stream: { status: "none" } },
    { id: "g21", status: "upcoming", date: "2027-01-10", time: "18:30", endTime: "19:30", tz: "WIB", home: "valorax", away: "erpangaming", stream: { status: "none" } },
    { id: "g22", status: "upcoming", date: "2027-01-10", time: "19:30", endTime: "20:30", tz: "WIB", home: "realyano", away: "markush", stream: { status: "none" } },
    { id: "g23", status: "upcoming", date: "2027-01-15", time: "18:30", endTime: "19:30", tz: "WIB", home: "fajar", away: "sempakijo", stream: { status: "none" } },
    { id: "g24", status: "upcoming", date: "2027-01-15", time: "19:30", endTime: "20:30", tz: "WIB", home: "aokijimera", away: "indogali", stream: { status: "none" } },
    { id: "g25", status: "upcoming", date: "2027-01-16", time: "18:30", endTime: "19:30", tz: "WIB", home: "noel", away: "erpangaming", stream: { status: "none" } },
    { id: "g26", status: "upcoming", date: "2027-01-16", time: "19:30", endTime: "20:30", tz: "WIB", home: "privet", away: "markush", stream: { status: "none" } },
    { id: "g27", status: "upcoming", date: "2027-01-17", time: "18:30", endTime: "19:30", tz: "WIB", home: "lazhardi", away: "valorax", stream: { status: "none" } },
    { id: "g28", status: "upcoming", date: "2027-01-17", time: "19:30", endTime: "20:30", tz: "WIB", home: "bobaenaks", away: "realyano", stream: { status: "none" } },
    { id: "g29", status: "upcoming", date: "2027-01-22", time: "18:30", endTime: "19:30", tz: "WIB", home: "indogali", away: "realyano", stream: { status: "none" } },
    { id: "g30", status: "upcoming", date: "2027-01-22", time: "19:30", endTime: "20:30", tz: "WIB", home: "privet", away: "bobaenaks", stream: { status: "none" } },

    // Contoh / example (hapus tanda // untuk memakai):
    // { id: "g1", status: "upcoming", date: "2026-12-27", time: "20:00", tz: "WIB", home: "fajar", away: "noel",
    //   court: "Main Court", server: "Singapore", featured: "Opening night", stream: { status: "none" } },
    // Game selesai / finished game (homeQ & awayQ = skor per kuarter, boleh dihapus):
    // { id: "g2", status: "final", date: "2026-12-20", time: "20:00", tz: "WIB", home: "aokijimera", away: "markush",
    //   homeScore: 52, awayScore: 44, homeQ: [14, 12, 13, 13], awayQ: [10, 11, 12, 11],
    //   court: "Main Court", server: "Singapore", mvp: "NamaPemain", mvpLine: "20 PTS · 6 REB", stream: { status: "vod", url: "https://..." } },
    // Forfeit: homeScore 20, awayScore 0 (pemenang = skor lebih tinggi), forfeit: true, note: "alasan". UI menampilkan FFW / FFL.
    // court, server, endTime, homeQ, awayQ, mvp, mvpLine semuanya opsional.
    // status "live": tambahkan quarter: "Q3", clock: "04:12", homeScore, awayScore.
    // stream: { status: "none" } | { status: "live", url } | { status: "scheduled", url, channel: "PBIL TV" } | { status: "vod", url }
  ],

  /* ----------------------------------------------------------- STAT LEADERS */
  statLeaders: {
    // Dihitung dari box score yang sudah ada (semua game dengan box score). 3P% hanya pemain dengan minimal 3 percobaan.
    "PPG": [
      { username: "KJapes", teamId: "bobaenaks", gp: 1, value: 78.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 3, value: 65.3 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 54.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 46.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 45.0 },
      { username: "limbadberjenggot", teamId: "aokijimera", gp: 1, value: 38.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 37.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 29.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 29.0 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 28.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 26.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 25.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 24.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 23.0 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 21.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 21.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 2, value: 20.5 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 19.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 19.0 },
      { username: "korelteto", teamId: "erpangaming", gp: 1, value: 19.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 2, value: 18.5 },
      { username: "Robloxiann0s3f3x0f", teamId: "aokijimera", gp: 1, value: 17.0 },
      { username: "Sutzy_64", teamId: "aokijimera", gp: 1, value: 17.0 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 15.0 },
      { username: "NbaPrxspect", teamId: "sempakijo", gp: 1, value: 15.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 3, value: 14.7 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 13.0 },
      { username: "bonnosV2", teamId: "aokijimera", gp: 1, value: 13.0 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 12.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 12.0 },
      { username: "mentalhealtgone", teamId: "bobaenaks", gp: 1, value: 12.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 11.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 10.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 8.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 7.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 2, value: 7.0 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 3, value: 7.0 },
      { username: "Putraww32", position: "SF", teamId: "bobaenaks", gp: 1, value: 6.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 6.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 6.0 },
      { username: "AkhtarG4yRusydi", teamId: "noel", gp: 1, value: 5.0 },
      { username: "vtullas", position: "SF", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 2, value: 4.5 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 4.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 4.0 },
      { username: "Bhum4real", teamId: "sempakijo", gp: 1, value: 4.0 },
      { username: "cool_master13456", teamId: "aokijimera", gp: 1, value: 3.0 },
    ],
    "APG": [
      { username: "NbaPrxspect", teamId: "sempakijo", gp: 1, value: 21.0 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 17.0 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 13.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 11.0 },
      { username: "korelteto", teamId: "erpangaming", gp: 1, value: 10.0 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 9.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 9.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 9.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 8.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 8.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "limbadberjenggot", teamId: "aokijimera", gp: 1, value: 8.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 7.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 7.0 },
      { username: "cool_master13456", teamId: "aokijimera", gp: 1, value: 7.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 2, value: 7.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 2, value: 7.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 6.0 },
      { username: "KJapes", teamId: "bobaenaks", gp: 1, value: 6.0 },
      { username: "bonnosV2", teamId: "aokijimera", gp: 1, value: 6.0 },
      { username: "Sutzy_64", teamId: "aokijimera", gp: 1, value: 6.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 3, value: 6.0 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 5.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 5.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 5.0 },
      { username: "vtullas", position: "SF", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 5.0 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 4.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 4.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 4.0 },
      { username: "keiymk7", position: "PF", teamId: "bobaenaks", gp: 1, value: 4.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 4.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 3.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 3.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 3.0 },
      { username: "Robloxiann0s3f3x0f", teamId: "aokijimera", gp: 1, value: 3.0 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 2, value: 3.0 },
      { username: "gilakanjay1", teamId: "erpangaming", gp: 1, value: 3.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 3, value: 2.7 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 2, value: 2.5 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 3, value: 2.3 },
      { username: "Marvello1703", position: "PF", teamId: "markush", gp: 1, value: 2.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 2.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 2.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "Bhum4real", teamId: "sempakijo", gp: 1, value: 2.0 },
      { username: "beglan00", position: "SF", teamId: "erpangaming", gp: 1, value: 1.0 },
    ],
    "RPG": [
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 2, value: 10.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 9.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 8.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 5.0 },
      { username: "bonnosV2", teamId: "aokijimera", gp: 1, value: 5.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 3, value: 4.7 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 4.0 },
      { username: "limbadberjenggot", teamId: "aokijimera", gp: 1, value: 4.0 },
      { username: "NbaPrxspect", teamId: "sempakijo", gp: 1, value: 4.0 },
      { username: "gilakanjay1", teamId: "erpangaming", gp: 1, value: 4.0 },
      { username: "AkhtarG4yRusydi", teamId: "noel", gp: 1, value: 3.0 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 3.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 3.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 3.0 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 2.5 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 2.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 2.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 2.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "Sutzy_64", teamId: "aokijimera", gp: 1, value: 2.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 2, value: 2.0 },
      { username: "korelteto", teamId: "erpangaming", gp: 1, value: 2.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 3, value: 1.7 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 1.5 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 1.5 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 1.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 1.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 1.0 },
      { username: "beglan00", position: "SF", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "keiymk7", position: "PF", teamId: "bobaenaks", gp: 1, value: 1.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "KJapes", teamId: "bobaenaks", gp: 1, value: 1.0 },
      { username: "Robloxiann0s3f3x0f", teamId: "aokijimera", gp: 1, value: 1.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 2, value: 1.0 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 2, value: 0.5 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 3, value: 0.3 },
    ],
    "SPG": [
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 9.0 },
      { username: "KJapes", teamId: "bobaenaks", gp: 1, value: 7.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 4.5 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 3.0 },
      { username: "Sutzy_64", teamId: "aokijimera", gp: 1, value: 3.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 2, value: 2.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 3, value: 1.7 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 1.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 1.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 1.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 1.0 },
      { username: "korelteto", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 0.5 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 0.5 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 0.5 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 3, value: 0.3 },
    ],
    "BPG": [
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 5.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 2.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 2.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 2, value: 2.0 },
      { username: "cool_master13456", teamId: "aokijimera", gp: 1, value: 2.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 1.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "Bhum4real", teamId: "sempakijo", gp: 1, value: 1.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 0.5 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 0.5 },
    ],
    "3P%": [
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 100.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 100.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 100.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 3, value: 91.4 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 88.9 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 88.2 },
      { username: "KJapes", teamId: "bobaenaks", gp: 1, value: 88.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 83.3 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 80.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 80.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 80.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 2, value: 80.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 78.6 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 77.8 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 75.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 75.0 },
      { username: "bonnosV2", teamId: "aokijimera", gp: 1, value: 75.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 72.7 },
      { username: "Sutzy_64", teamId: "aokijimera", gp: 1, value: 71.4 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 2, value: 70.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 2, value: 69.2 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 66.7 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 66.7 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 2, value: 66.7 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 63.0 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 3, value: 62.5 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 2, value: 61.1 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 60.0 },
      { username: "limbadberjenggot", teamId: "aokijimera", gp: 1, value: 60.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 57.7 },
      { username: "Robloxiann0s3f3x0f", teamId: "aokijimera", gp: 1, value: 55.6 },
      { username: "NbaPrxspect", teamId: "sempakijo", gp: 1, value: 55.6 },
      { username: "mentalhealtgone", teamId: "bobaenaks", gp: 1, value: 50.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 3, value: 50.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 33.3 },
      { username: "cool_master13456", teamId: "aokijimera", gp: 1, value: 33.3 },
    ],

  },

  /* ------------------------------------------------------------------ STAFF */
  staff: [
    // robloxUsername = nama tampil (Discord display name), discordTag = username Discord. department = role Discord.
    { id: "st1", robloxUsername: "amir", discordTag: "amr1238", role: "Founder", department: "Founder", region: "WIB · UTC+7" },
    { id: "st2", robloxUsername: "Second", discordTag: "yayolo", role: "Founder", department: "Founder", region: "WIB · UTC+7" },
    { id: "st3", robloxUsername: "arc", discordTag: "arcnova.", role: "Staff", department: "Staff", region: "WIB · UTC+7" },
    { id: "st4", robloxUsername: "Deo", discordTag: "deollong", role: "Staff", department: "Staff", region: "WIB · UTC+7" },
    { id: "st5", robloxUsername: "icy", discordTag: ".icesanity", role: "League Management", department: "League Management", region: "WIB · UTC+7" },
    { id: "st6", robloxUsername: "Privet", displayName: "Anak angkat lebron", discordTag: "privet1234", role: "League Management", department: "League Management", region: "WIB · UTC+7" },
    { id: "st7", robloxUsername: "tzu", discordTag: "tzuis", role: "League Management", department: "League Management", region: "WIB · UTC+7" },
    { id: "st8", robloxUsername: "GaryScott", discordTag: "garyscott2043", role: "Staff Media", department: "Staff Media", region: "WIB · UTC+7" },
    { id: "st9", robloxUsername: "Joko", discordTag: "joko2xos", role: "Staff Media", department: "Staff Media", region: "WIB · UTC+7" },
    { id: "st10", robloxUsername: "Brororo", discordTag: "ikkkkk1", role: "Staff Design", department: "Staff Design", region: "WIB · UTC+7" },
    { id: "st11", robloxUsername: "Dar", discordTag: "dadarr2", role: "Helper", department: "Helper", region: "WIB · UTC+7" },
    { id: "st12", robloxUsername: "ell", discordTag: "xcpv.", role: "Helper", department: "Helper", extraRoles: ["Server Booster"], region: "WIB · UTC+7" },
    { id: "st13", robloxUsername: "jaki (@pancigosong232)", discordTag: "waievv", role: "Content Creator", department: "Content Creator", region: "WIB · UTC+7" },
    { id: "st14", robloxUsername: "jualan jasa joki overall 99", discordTag: "tuperwares_", role: "Content Creator", department: "Content Creator", region: "WIB · UTC+7" },
    { id: "st15", robloxUsername: "tiktoker kata abah", discordTag: "vnsamy", role: "Content Creator", department: "Content Creator", region: "WIB · UTC+7" },
    { id: "st16", robloxUsername: "Vinn(Temen Les Curry)", discordTag: "vinngyat", role: "Content Creator", department: "Content Creator", region: "WIB · UTC+7" },
    { id: "st17", robloxUsername: "Leno", discordTag: "creepylemonad3", role: "Server Booster", department: "Server Booster", region: "WIB · UTC+7" },
    { id: "st18", robloxUsername: "Oniv/Melvin", discordTag: "onivl.", role: "Server Booster", department: "Server Booster", region: "WIB · UTC+7" },
  ],

};

// PBIL logo (PNG, base64). Untuk ganti logo: ganti isi string ini dengan data base64 PNG baru.
const LOGO_SRC =
  "data:image/png;base64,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";

/* ============================================================================
 * LEAGUE_CONFIG
 * ----------------------------------------------------------------------------
 * Static copy and settings: league name, wilayah, links, stat categories.
 * ========================================================================== */
const LEAGUE_CONFIG = {
  leagueName: "Practical Basketball Indonesia League",
  leagueShortName: "PBIL",
  leagueBlurb:
    "The competitive league for Practical Basketball on Roblox, played in Indonesia. Fourteen franchises play in two conferences, Wilayah Barat and Wilayah Timur. The top four from each reach a knockout bracket, and featured games stream live on PBIL TV.",
  seasonLabel: "Season 1",
  seasonPhase: "Regular Season",
  timeZone: "Asia/Jakarta", // "today" for schedule labels is computed in this zone
  // 2 conferences (wilayah): "W" = Wilayah Barat, "E" = Wilayah Timur.
  // The top `qualifiersPerGroup` teams of each wilayah reach the knockout bracket.
  groups: ["W", "E"],
  qualifiersPerGroup: 4,
  discordInviteUrl: "https://discord.gg/YRxMCVn8S",
  robloxGroupUrl: "https://www.roblox.com/communities/0000000/PBL",

  // Role colours used for staff pills (department -> hex)
  departmentColors: {
    Founder: "#EF5B4B",
    Staff: "#E5B567",
    "League Management": "#A78BFA",
    "Staff Media": "#E58FA3",
    "Staff Design": "#8FD3B0",
    Helper: "#1ABCE0",
    "Content Creator": "#4ADE50",
    "Server Booster": "#F47FFF",
    "Franchise Owners": "#F2994A",
  },

  /* ------------------------------------------------------- STAT CATEGORIES */
  statCategories: [
    { key: "PPG", label: "Points", full: "Points per game", decimals: 1, suffix: "" },
    { key: "APG", label: "Assists", full: "Assists per game", decimals: 1, suffix: "" },
    { key: "RPG", label: "Rebounds", full: "Rebounds per game", decimals: 1, suffix: "" },
    { key: "SPG", label: "Steals", full: "Steals per game", decimals: 1, suffix: "" },
    { key: "BPG", label: "Blocks", full: "Blocks per game", decimals: 1, suffix: "" },
    { key: "3P%", label: "Three-Point %", full: "Three-point percentage", decimals: 1, suffix: "%" },
  ],
};

/* ============================================================================
 * Derived data & helpers (no need to edit)
 * ========================================================================== */
const SECTION_IDS = ["home", "standings", "schedule", "bracket", "franchises", "players", "stats", "records", "staff"];
const NAV_LINKS = [
  { id: "home", label: "Home", icon: "Globe", group: "League" },
  { id: "standings", label: "Standings", icon: "Trophy", group: "League" },
  { id: "schedule", label: "Matches", icon: "Clock", group: "League" },
  { id: "bracket", label: "Bracket", icon: "Flag", group: "League" },
  { id: "franchises", label: "Franchises", icon: "Crown", group: "Teams" },
  { id: "players", label: "Players", icon: "Users", group: "Teams" },
  { id: "stats", label: "Stats", icon: "Activity", group: "Stats" },
  { id: "records", label: "Records", icon: "Target", group: "Stats" },
  { id: "staff", label: "Staff", icon: "Briefcase", group: "Info" },
];
// Team lookup by id. Built once from HARDCODED_DATA.teams.
const TEAMS_BY_ID = {};
HARDCODED_DATA.teams.forEach((t) => (TEAMS_BY_ID[t.id] = { roster: [], secondaryColor: "", motto: "", gm: "", owner: "", recruitment: "Open Tryouts", ...t }));
const posColor = (pos) => POS_COLORS[String(pos || "").split("/")[0]];
const POS_COLORS = { PG: "#38bdf8", SG: "#a78bfa", SF: "#34d399", PF: "#fbbf24", C: "#f87171" };
const DEPT_ICONS = { Founder: Crown, Staff: Users, "League Management": Trophy, "Staff Media": Mic, "Staff Design": Palette, Helper: Wrench, "Content Creator": Video, "Server Booster": Rocket, "Franchise Owners": Briefcase };

/** YYYY-MM-DD for "today" in the league's time zone. */
const todayIn = (tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
function useToday() {
  const [day, setDay] = useState(() => todayIn(LEAGUE_CONFIG.timeZone));
  useEffect(() => {
    const tick = () => setDay(todayIn(LEAGUE_CONFIG.timeZone));
    const id = setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return day;
}

/** team.group is "W" (Wilayah Barat) or "E" (Wilayah Timur). The UI always shows the wilayah name. */
const GROUP_LABELS = { W: "Wilayah Barat", E: "Wilayah Timur" };
const groupLabel = (g) => GROUP_LABELS[g] || g;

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

const parseDate = (d) => new Date(`${d}T00:00:00Z`);
const fmtDate = (d, opts) => parseDate(d).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
const addDays = (d, n) => new Date(parseDate(d).getTime() + n * 86400000).toISOString().slice(0, 10);
const relLabel = (d, asOf) => {
  if (d === asOf) return "Today";
  if (d === addDays(asOf, 1)) return "Tomorrow";
  if (d === addDays(asOf, -1)) return "Yesterday";
  return "";
};
const timeLabel = (g) => (g.endTime ? `${g.time}–${g.endTime}` : g.time);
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

const NAV_EVENT = "pb-nav";
/** Switch to a view (tab). Every in-page link calls this; App listens and swaps the content. */
const goTo = (id) => (e) => {
  if (e && e.preventDefault) e.preventDefault();
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: id }));
};
const viewFromHash = () => {
  try {
    const h = window.location.hash.replace("#", "");
    return SECTION_IDS.includes(h) ? h : "home";
  } catch (err) {
    return "home";
  }
};

/* ============================================================================
 * Global styles
 * ========================================================================== */
/** Page backdrop (four colour bands with carved ornaments), embedded so no extra file is needed. */
const BG_SRC = "data:image/webp;base64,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";

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap');
      html { scroll-behavior: auto; }
      .pb-root { font-family: 'Archivo', 'Helvetica Neue', Arial, sans-serif; font-stretch: 100%; -webkit-font-smoothing: antialiased; }
      /* Two surfaces: ink (dark) and chalk (light). Sections pick one by class, components read the tokens. */
      .pb-root, .pb-ink { --ink:#240d0a; --bg:#240d0a; --panel:#2f120d; --sunk:#1a0907; --hover:#481b10; --line:rgba(255,205,150,.17); --line2:rgba(255,205,150,.09); --line3:rgba(255,205,150,.32);
        --fg:#fbeed6; --soft:#f0dcbc; --mute:#ecd6b6; --faint:#d3b690; --dim:#8c7055; --good:#7fe0a8; --bad:#ff9a85;
        --accent:#f5a93b; --accent-fg:#2a0e09; --accent-line:rgba(245,169,59,.55); --accent-glow:rgba(245,169,59,.12); --accent2:#26b5ad; --accent2-glow:rgba(38,181,173,.16); }
      .pb-chalk { --bg:#f6e8cc; --panel:#fff6e3; --sunk:#ecdab4; --hover:#f2e0bd; --line:#d6bd8d; --line2:#e6d3a8; --line3:#b0925a;
        --fg:#2a0e09; --soft:#432015; --mute:#6a4430; --faint:#7d5b44; --dim:#9a7a5e; --good:#1c7a4a; --bad:#a8321f;
        --accent:#12807f; --accent-fg:#ffffff; --accent-line:rgba(18,128,127,.45); --accent-glow:rgba(18,128,127,.08); --accent2:#c8561f; --accent2-glow:rgba(200,86,31,.1); }
      .pb-ink, .pb-chalk { background: var(--bg); color: var(--fg); }
      .pb-display { font-family: 'Archivo', 'Arial Narrow', sans-serif; font-stretch: 76%; font-weight: 800; letter-spacing: -0.005em; line-height: 1.02; }
      .pb-num { font-variant-numeric: tabular-nums; font-feature-settings: 'tnum'; }
      .pb-accent-bg { background: var(--accent); color: var(--accent-fg); }
      .pb-accent-text { color: var(--accent); }
      .pb-accent2-text { color: var(--accent2); }
            .pb-cut { transition: transform .12s ease, filter .12s ease; }
      .pb-cut:active { transform: translateY(1px); }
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
      /* Tribal-ornament backdrop: four vertical bands (red, amber, teal, red) with carved spirals, rings and stripes. */
      .pb-root.pb-ink { background-color: #5c1d12; }
      /* Backdrop scrolls with the page: stacked copies of the artwork, every second one mirrored so the seams match. */
      .pb-content { position: relative; isolation: isolate; }
      .pb-bgstack { position: absolute; top: 0; right: 0; bottom: 0; left: 0; overflow: hidden; z-index: -1; pointer-events: none; }
      .pb-bgstack i { display: block; width: 100%; aspect-ratio: 2 / 3; background: url("${BG_SRC}") center / 100% 100% no-repeat; }
      .pb-bgstack i:nth-child(even) { transform: scaleY(-1); }
      .pb-bgstack::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; left: 0; background: rgba(22,6,4,.5); }
      .pb-view section, .pb-content > footer { text-shadow: 0 1px 12px rgba(22,6,4,.6); }
      .pb-batik { background-image: url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27120%27%20height=%27120%27%20viewBox=%270%200%20120%20120%27%20fill=%27none%27%20stroke=%27%23f5a93b%27%20stroke-width=%272%27%20opacity=%27.10%27%3E%3Ccircle%20cx=%2760%27%20cy=%2760%27%20r=%2744%27/%3E%3Ccircle%20cx=%2760%27%20cy=%2760%27%20r=%2730%27/%3E%3Ccircle%20cx=%2760%27%20cy=%2760%27%20r=%2716%27/%3E%3Cpath%20d=%27M0%200l22%2022M120%200l-22%2022M0%20120l22-98M120%20120l-22-22%27/%3E%3C/svg%3E"); background-size: 120px 120px; }
      .pb-batik-teal { background-image: none; }
      /* Filled, not outlined: every panel gets a warm gradient fill, a soft edge and depth. */
      [class*="bg-[color:var(--panel)]"] { background-image: linear-gradient(155deg, rgba(255,214,160,.10), rgba(255,214,160,0) 55%); border-radius: 14px; box-shadow: 0 12px 30px -14px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,225,185,.09); }
      button[class*="bg-[color:var(--panel)]"] { transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s ease, background-color .2s ease; }
      button[class*="bg-[color:var(--panel)]"]:hover { transform: translateY(-4px); box-shadow: 0 20px 36px -14px rgba(0,0,0,.75), inset 0 1px 0 rgba(255,225,185,.14); }
      .pb-view table { background-color: rgba(30,10,7,.72); border-radius: 14px; overflow: hidden; box-shadow: 0 12px 30px -14px rgba(0,0,0,.65); }
      .pb-view thead th { font-size: 11px; letter-spacing: .2em; text-transform: uppercase; font-weight: 700; }
      .pb-view dt { font-size: 11px; letter-spacing: .2em; text-transform: uppercase; font-weight: 700; }
      .pb-view h3.pb-display, .pb-view h4.pb-display { text-transform: uppercase; }
      .pb-bands { height: 6px; width: 9rem; border-radius: 99px; background: linear-gradient(90deg, #c2461f 0 25%, #f5a93b 25% 50%, #1ba39b 50% 75%, #d4452a 75% 100%); }
      .pb-pill { border-radius: 10px; background: linear-gradient(90deg, #f5a93b, #e2632b); box-shadow: 0 8px 20px -8px rgba(245,169,59,.55); }
      .pb-btn-amber { background: linear-gradient(135deg, #f7b948, #e2632b); color: #2a0e09; border-radius: 12px; box-shadow: 0 10px 24px -10px rgba(226,99,43,.8); }
      .pb-btn-teal { background: linear-gradient(135deg, #1fb5ac, #0f6f73); color: #fff; border-radius: 12px; box-shadow: 0 10px 24px -10px rgba(15,111,115,.9); }
      .pb-btn-amber, .pb-btn-teal { transition: transform .2s ease, filter .2s ease; }
      .pb-btn-amber:hover, .pb-btn-teal:hover { transform: translateY(-2px); filter: brightness(1.08); }
      .pb-sidebar { background-color: #1d0a07; background-image: linear-gradient(180deg, rgba(194,70,31,.22), rgba(15,111,115,.18)); background-size: 100% 100%; border-right: 0 !important; }
      .pb-sidebar::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 5px; background: linear-gradient(180deg, #c2461f 0 25%, #f5a93b 25% 50%, #1ba39b 50% 75%, #d4452a 75% 100%); pointer-events: none; }
      .pb-drawer { background-image: linear-gradient(180deg, rgba(194,70,31,.22), rgba(15,111,115,.18)); }
      /* Click transition: current view fades out and lifts, the next one rises in, and a thin four-colour line runs across the top. */
      /* NBA-style broadcast swipe: skewed colour slabs sweep across, the section name flashes on the cover, the view swaps underneath. */
      .pb-swipe { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 35; pointer-events: none; overflow: hidden; }
      .pb-swipe i { position: absolute; top: -12%; bottom: -12%; left: -15%; width: 130%; transform: translateX(-150%) skewX(-16deg); will-change: transform; animation: pb-slab .9s cubic-bezier(.76,0,.24,1) both; }
      .pb-swipe i.s1 { background: #f5a93b; animation-delay: 0s; }
      .pb-swipe i.s2 { background: #1ba39b; animation-delay: .05s; }
      .pb-swipe i.s3 { background: linear-gradient(115deg, #3b130e 0%, #7a2216 55%, #a3321c 100%); animation-delay: .1s; box-shadow: -18px 0 0 -2px rgba(255,255,255,.08); }
      @keyframes pb-slab { 0% { transform: translateX(-150%) skewX(-16deg); } 40%, 58% { transform: translateX(0) skewX(-16deg); } 100% { transform: translateX(150%) skewX(-16deg); } }
      .pb-swipe b { position: absolute; top: 50%; left: 0; right: 0; transform: translateY(-50%); text-align: center; animation: pb-slab-text .9s cubic-bezier(.2,.8,.2,1) .1s both; }
      .pb-swipe b em { display: block; font-style: normal; font-size: 12px; font-weight: 700; letter-spacing: .4em; text-transform: uppercase; color: #f5a93b; }
      .pb-swipe b strong { display: block; margin-top: .25rem; font-family: "Archivo", system-ui, sans-serif; font-weight: 900; font-style: italic; font-stretch: 75%; text-transform: uppercase; line-height: .9; letter-spacing: -.01em; font-size: clamp(3.2rem, 11vw, 9rem); color: #fbeed6; transform: skewX(-8deg); }
      .pb-swipe b u { display: block; height: 6px; width: 7rem; margin: 1rem auto 0; border-radius: 99px; text-decoration: none; background: linear-gradient(90deg, #c2461f 0 25%, #f5a93b 25% 50%, #1ba39b 50% 75%, #d4452a 75% 100%); }
      @keyframes pb-slab-text { 0%, 28% { opacity: 0; transform: translateY(-50%) translateX(-90px); } 44%, 58% { opacity: 1; transform: translateY(-50%) translateX(0); } 78%, 100% { opacity: 0; transform: translateY(-50%) translateX(90px); } }
      .pb-crumb { display: none; align-items: center; height: 44px; padding: 0 1.5rem; font-size: 11px; font-weight: 700; letter-spacing: .24em; text-transform: uppercase; color: var(--mute); background: rgba(18,6,4,.6); border-bottom: 1px solid var(--line2); }
      .pb-crumb b { color: var(--fg); }
      .pb-crumb i { font-style: normal; color: var(--accent); margin: 0 .7em; }
      @keyframes pb-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
      @keyframes pb-opa { from { opacity: 0; } to { opacity: 1; } }
      .pb-view > section > div > * { animation: pb-rise .5s cubic-bezier(.2,.8,.2,1) backwards; animation-delay: .08s; }
      .pb-view > section > div > *:nth-child(2) { animation-delay: .14s; }
      .pb-view > section > div > *:nth-child(n+3) { animation-delay: .2s; }
      .pb-sidebar nav button { transition: color .2s ease, transform .15s ease; }
      .pb-sidebar nav button:active { transform: scale(.97); }
      /* Let the teal batik on the content wrapper show through the view sections. */
      .pb-view > section, .pb-batik-teal > footer { background-color: transparent; }
      @keyframes pb-view-in { 0%, 20% { opacity: 0; transform: translateX(48px); } 100% { opacity: 1; transform: none; } }
      /* Layout that must never depend on Tailwind utilities: fixed sidebar >= 1024px, top bar below. */
      .pb-sidebar { display: none; position: fixed; top: 0; left: 0; bottom: 0; width: 16rem; z-index: 40; pointer-events: auto; overflow: hidden; }
      .pb-mobilebar { display: flex; position: sticky; top: 0; z-index: 50; }
      .pb-content { min-width: 0; min-height: 100vh; display: flex; flex-direction: column; overflow-x: clip; }
      @media (min-width: 1024px) {
        .pb-sidebar { display: block; }
        .pb-mobilebar { display: none; }
        .pb-content { margin-left: 16rem; }
        .pb-swipe { left: 16rem; }
        .pb-crumb { display: flex; }
        .pb-drawer-root { display: none; }
      }
      .pb-drawer-root { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 60; }
      .pb-sidebar button, .pb-mobilebar button, .pb-drawer button { touch-action: manipulation; cursor: pointer; pointer-events: auto; }
      .pb-view { animation: pb-view-in .6s cubic-bezier(.2,.8,.2,1) backwards; }
      @keyframes pb-slide-left { from { transform: translateX(-100%); } to { transform: none; } }
      .pb-slide-left { animation: pb-slide-left .28s cubic-bezier(.2,.8,.2,1) both; }
      .pb-navpill { transition: transform .35s cubic-bezier(.3,.9,.3,1); }
      .pb-scroll::-webkit-scrollbar { height: 6px; width: 6px; }
      .pb-scroll::-webkit-scrollbar-thumb { background: var(--line3); }
      @media (prefers-reduced-motion: reduce) {
        html { scroll-behavior: auto; }
        .pb-marquee, .pb-dot, .pb-skeleton, .pb-fade-up, .pb-pop, .pb-fade, .pb-slide-in, .pb-slide-left, .pb-view, .pb-navpill, .pb-cut, .pb-view > section > div > * { animation: none !important; transition: none !important; }
        .pb-swipe { display: none !important; }
      }
    `}</style>
  );
}

/* ============================================================================
 * Atoms
 * ========================================================================== */
/** League logo, embedded in the code (no extra file needed). */
function Logo({ size = 36 }) {
  return (
    <img
      src={LOGO_SRC}
      alt="PBIL Logo"
      width={size}
      height={size}
      className="shrink-0 rounded-md object-contain"
      style={{ width: size, height: size }}
    />
  );
}

function Segmented({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`pb-display rounded-full px-4 py-1.5 text-xl transition-all ${
              active ? "pb-btn-amber" : "bg-black/40 text-[color:var(--soft)] hover:bg-black/55"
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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-[color:var(--line)] pb-6">
      <div className="min-w-0">
        <div aria-hidden="true" className="pb-bands mb-4" />
        <p className="pb-num mb-2 text-[11px] font-bold uppercase tracking-[0.26em] text-[color:var(--mute)]">{LEAGUE_CONFIG.seasonLabel} <span className="text-[color:var(--accent)]">·</span> {title}</p>
        <h2 className="pb-display text-5xl uppercase sm:text-6xl">{title}</h2>
        {subtitle && <p className="mt-3 max-w-xl text-base text-[color:var(--mute)]">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-col gap-4 sm:items-end">{right}</div>}
    </div>
  );
}

/** "W0"/"L0" (no games yet) is neutral, not a win or a loss. */
const streakKind = (streak) => (Number(String(streak).slice(1)) === 0 ? "none" : String(streak)[0] === "W" ? "win" : "loss");
const STREAK_PILL = { win: "bg-emerald-500/10 text-[color:var(--good)]", loss: "bg-red-500/10 text-[color:var(--bad)]", none: "bg-white/5 text-[color:var(--mute)]" };
const STREAK_TEXT = { win: "text-[color:var(--good)]", loss: "text-[color:var(--bad)]", none: "text-[color:var(--mute)]" };
function StreakPill({ streak }) {
  return (
    <span className={`pb-num inline-block min-w-[2.5rem] px-2 py-0.5 text-center text-sm font-bold ${STREAK_PILL[streakKind(streak)]}`}>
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
          {fmtDate(g.date, { weekday: "short" })} {timeLabel(g)} {g.tz}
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
 * 2. Sidebar (desktop) + drawer / top bar (mobile)
 * ========================================================================== */
// Only icons that have always existed in lucide-react (renamed ones like BarChart3/Home can break the Vercel build).
const NAV_ICONS = { Globe, Trophy, Crown, Users, Clock, Flag, Activity, Briefcase, Target };
const NAV_ITEM_H = 42; // px, fixed so the sliding highlight can be positioned exactly
const NAV_GAP = 4;
const NAV_LABEL_H = 26;
const NAV_GROUP_GAP = 12;
/** Groups + the pill's vertical offset for every item. */
const NAV_LAYOUT = (() => {
  const groups = [];
  const tops = {};
  let y = 0;
  NAV_LINKS.forEach((l) => {
    let g = groups[groups.length - 1];
    if (!g || g.name !== l.group) {
      if (g) y += NAV_GROUP_GAP;
      g = { name: l.group, items: [] };
      groups.push(g);
      y += NAV_LABEL_H;
    }
    tops[l.id] = y;
    y += NAV_ITEM_H + NAV_GAP;
    g.items.push(l);
  });
  return { groups, tops };
})();

function SideNav({ active, cfg, onSelect, onDone }) {
  const idx = Math.max(0, NAV_LINKS.findIndex((l) => l.id === active));
  return (
    <div className="flex h-full flex-col">
      <button type="button" onClick={() => { onSelect("home"); if (onDone) onDone(); }} className={`w-full cursor-pointer text-left flex items-center gap-3 border-b border-[color:var(--line)] p-5 ${onDone ? "pr-16" : ""}`} aria-label={`${cfg.leagueName} home`}>
        <Logo size={44} />
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="pb-display text-2xl tracking-tight">{cfg.leagueShortName}</span>
          <span className="text-xs text-[color:var(--mute)]">{cfg.leagueName}</span>
          <span className="pb-num mt-0.5 text-xs font-semibold text-[color:var(--accent)]">{cfg.seasonLabel}</span>
        </span>
      </button>
      <nav className="flex-1 overflow-y-auto p-4" aria-label="Primary">
        <div className="relative">
          <span
            aria-hidden="true"
            className="pb-navpill pb-pill pointer-events-none absolute left-0 top-0 w-full"
            style={{ height: NAV_ITEM_H, transform: `translateY(${NAV_LAYOUT.tops[active] || 0}px)` }}
          />
          {NAV_LAYOUT.groups.map((g, gi) => (
            <div key={g.name} style={{ paddingTop: gi ? NAV_GROUP_GAP : 0 }}>
              <p className="pb-num flex items-end px-4 pb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-[color:var(--faint)]" style={{ height: NAV_LABEL_H }}>{g.name}</p>
              <ul>
                {g.items.map((l) => {
                  const Icon = NAV_ICONS[l.icon];
                  const on = active === l.id;
                  return (
                    <li key={l.id} className="relative z-10" style={{ height: NAV_ITEM_H, marginBottom: NAV_GAP }}>
                      <button
                        type="button"
                        aria-current={on ? "page" : undefined}
                        onClick={() => { onSelect(l.id); if (onDone) onDone(); }}
                        style={{ height: NAV_ITEM_H }}
                        className={`pb-display flex w-full cursor-pointer items-center gap-3 px-4 text-left text-lg uppercase tracking-wide transition-colors ${on ? "text-[color:var(--accent-fg)]" : "text-[color:var(--soft)] hover:text-[color:var(--accent)]"}`}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {l.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <div className="border-t border-[color:var(--line)] p-4">
        <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-display flex items-center justify-center gap-2 pb-accent-bg px-5 py-3 text-xl hover:brightness-110">
          <MessageCircle size={18} aria-hidden="true" /> Join Discord
        </a>
      </div>
    </div>
  );
}

function Sidebar({ active, cfg, onSelect }) {
  return (
    <aside className="pb-sidebar pb-batik border-r border-[color:var(--line)] bg-[color:var(--sunk)]">
      <SideNav active={active} cfg={cfg} onSelect={onSelect} />
    </aside>
  );
}

function MobileBar({ active, cfg, onSelect }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  return (
    <>
      <header className="pb-mobilebar h-14 items-center justify-between gap-3 border-b border-[color:var(--line)] bg-[color:var(--sunk)] px-4">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-10 w-10 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)]">
          <Menu size={18} />
        </button>
        <button type="button" onClick={() => onSelect("home")} className="flex cursor-pointer items-center gap-2.5">
          <Logo size={30} />
          <span className="pb-display text-xl">{cfg.leagueShortName}</span>
        </button>
        <span className="pb-display w-10 text-right text-sm text-[color:var(--accent)]">{NAV_LINKS.find((l) => l.id === active).label}</span>
      </header>
      {open && <MobileDrawer active={active} cfg={cfg} onSelect={onSelect} onClose={() => setOpen(false)} dref={ref} />}
    </>
  );
}

function MobileDrawer({ active, cfg, onSelect, onClose, dref }) {
  useModalBehavior(dref, onClose);
  return (
    <div className="pb-drawer-root">
      <div className="pb-fade absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div ref={dref} role="dialog" aria-modal="true" aria-label="Site navigation" tabIndex={-1} className="pb-drawer pb-slide-left absolute left-0 top-0 h-full w-[82%] max-w-xs border-r border-[color:var(--line)] bg-[color:var(--sunk)]">
        <button type="button" onClick={onClose} aria-label="Close menu" className="absolute right-3 top-4 z-10 grid h-9 w-9 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)]">
          <X size={16} />
        </button>
        <SideNav active={active} cfg={cfg} onSelect={onSelect} onDone={onClose} />
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. Hero
 * ========================================================================== */
function OverviewCard({ title, linkLabel, linkId, children }) {
  return (
    <div className="flex flex-col border border-[color:var(--line)] bg-[color:var(--panel)] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="pb-display text-2xl">{title}</h3>
        <a href={`#${linkId}`} onClick={goTo(linkId)} className="text-sm font-semibold text-[color:var(--accent)] hover:underline">{linkLabel} →</a>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Hero({ cfg, onSelectTeam }) {
  const games = cfg.schedule;
  const finals = games.filter((g) => g.status === "final");
  const players = new Set(cfg.teams.flatMap((t) => t.roster.map((r) => r.username.toLowerCase()))).size;
  const next = [...games.filter((g) => g.status === "live" || g.status === "upcoming")].sort(byAsc)[0];
  const recent = [...finals].sort(byDesc)[0];
  const snap = (grp) => cfg.teams.filter((t) => t.group === grp).sort(compareTeams).slice(0, 2);
  const topPpg = [...(cfg.statLeaders.PPG || [])].sort((a, b) => b.value - a.value).slice(0, 3);
  const kpis = [
    { label: "Franchises", value: cfg.teams.length, sub: "Barat & Timur" },
    { label: "Players", value: players, sub: "On rosters" },
    { label: "Games played", value: finals.length, sub: "Final results" },
    {
      label: "Next tip-off",
      value: next ? `${TEAMS_BY_ID[next.away].abbreviation} @ ${TEAMS_BY_ID[next.home].abbreviation}` : "TBD",
      sub: next ? `${fmtDate(next.date, { weekday: "short", month: "short", day: "numeric" })} · ${next.time} ${next.tz}` : "Schedule updates soon",
      small: !next,
    },
  ];
  const gameRow = (g, label) => {
    const h = TEAMS_BY_ID[g.home];
    const a = TEAMS_BY_ID[g.away];
    const fin = g.status === "final";
    const win = (side) => fin && (side === "h" ? g.homeScore > g.awayScore : g.awayScore > g.homeScore);
    const line = (t, score, w) => (
      <div className="flex items-center justify-between gap-3">
        <span className={`pb-display truncate text-2xl ${fin && !w ? "text-[color:var(--faint)]" : ""}`}>{t.name}</span>
        {fin && <span className={`pb-display pb-num text-3xl ${w ? "" : "text-[color:var(--faint)]"}`}>{g.forfeit ? (w ? "FFW" : "FFL") : score}</span>}
      </div>
    );
    return (
      <div>
        <p className="mb-3 text-sm font-semibold text-[color:var(--mute)]">{label} · {fmtDate(g.date, { month: "short", day: "numeric" })}{!fin ? ` · ${timeLabel(g)} ${g.tz}` : ""}</p>
        <div className="space-y-1">
          {line(h, g.homeScore, win("h"))}
          {line(a, g.awayScore, win("a"))}
        </div>
        {fin && g.mvp && <p className="mt-3 text-sm text-[color:var(--mute)]">MVP: <span className="text-[color:var(--soft)]">{g.mvp}</span></p>}
      </div>
    );
  };

  return (
    <section id="home" className="pb-ink border-b border-[color:var(--line)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <p className="flex items-center gap-2.5 text-sm font-semibold text-[color:var(--mute)]">
          <span aria-hidden="true" className="inline-block h-2 w-2 bg-[color:var(--accent)]" />
          {cfg.leagueShortName} · {cfg.seasonLabel} · {cfg.seasonPhase}
        </p>
        <div aria-hidden="true" className="pb-bands mt-6" />
        <h1 className="pb-display mt-5 max-w-4xl" style={{ fontSize: "clamp(2.75rem, 7vw, 5.5rem)" }}>{cfg.leagueName}</h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#standings" onClick={goTo("standings")} className="pb-btn-amber pb-display inline-flex items-center gap-2 px-6 py-3 text-2xl">
            Standings <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a href="#schedule" onClick={goTo("schedule")} className="pb-btn-teal pb-display inline-flex items-center gap-2 px-6 py-3 text-2xl">
            Matches <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="border border-[color:var(--line)] bg-[color:var(--panel)] p-4 sm:p-5">
              <dt className="text-sm text-[color:var(--mute)]">{k.label}</dt>
              <dd className={`pb-display pb-num mt-2 ${k.small ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}>{k.value}</dd>
              <p className="mt-1 text-xs text-[color:var(--faint)]">{k.sub}</p>
            </div>
          ))}
        </dl>

        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <OverviewCard title="Top Performers" linkLabel="All stats" linkId="stats">
            <ol className="divide-y divide-[color:var(--line)]">
              {topPpg.map((r, i) => (
                <li key={r.username} className="flex items-center gap-3 py-2.5 first:pt-0">
                  <span className="pb-display pb-num w-6 text-2xl text-[color:var(--faint)]">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{r.username}</p>
                    <p className="truncate text-xs text-[color:var(--mute)]">{TEAMS_BY_ID[r.teamId].name}{r.position ? ` · ${r.position}` : ""}</p>
                  </div>
                  <span className="pb-display pb-num text-3xl">{r.value.toFixed(1)}<span className="ml-1 text-xs font-semibold text-[color:var(--faint)]">PPG</span></span>
                </li>
              ))}
            </ol>
          </OverviewCard>

          <OverviewCard title={next ? "Next Up" : "Recent Result"} linkLabel="All matches" linkId="schedule">
            {next ? gameRow(next, next.status === "live" ? "Live now" : "Upcoming") : recent ? gameRow(recent, "Latest result") : <p className="text-sm text-[color:var(--mute)]">No games yet.</p>}
            {next && recent && <div className="mt-5 border-t border-[color:var(--line)] pt-4">{gameRow(recent, "Latest result")}</div>}
          </OverviewCard>

          <OverviewCard title="Standings Snapshot" linkLabel="Full table" linkId="standings">
            <div className="space-y-4">
              {LEAGUE_CONFIG.groups.map((grp) => (
                <div key={grp}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[color:var(--faint)]">{groupLabel(grp)}</p>
                  <ul className="divide-y divide-[color:var(--line)]">
                    {snap(grp).map((t, i) => (
                      <li key={t.id}>
                        <button type="button" onClick={() => onSelectTeam(t.id)} className="flex w-full items-center gap-3 py-2 text-left hover:bg-[color:var(--hover)]">
                          <span className="pb-display pb-num w-5 text-xl text-[color:var(--faint)]">{i + 1}</span>
                          <span className="pb-display flex-1 truncate text-xl">{t.name}</span>
                          <span className="pb-num text-sm text-[color:var(--mute)]">{t.wins}-{t.losses}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </OverviewCard>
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
  const gp = gamesPlayed(team);
  const starters = team.roster.filter((p) => !["Sixth Man", "Bench"].includes(p.role));
  const bench = team.roster.filter((p) => ["Sixth Man", "Bench"].includes(p.role));
  const stats = [
    { l: "Record", v: `${team.wins}–${team.losses}` },
    { l: "Win %", v: fmtPct(winPct(team)) },
    { l: "PPG", v: gp ? (team.pointsFor / gp).toFixed(1) : "0.0" },
    { l: "Opp PPG", v: gp ? (team.pointsAgainst / gp).toFixed(1) : "0.0" },
    { l: "Diff", v: fmtDiff(pointDiff(team)), tone: pointDiff(team) >= 0 ? "text-[color:var(--good)]" : "text-[color:var(--bad)]" },
    { l: "Streak", v: team.streak, tone: STREAK_TEXT[streakKind(team.streak)] },
  ];
  const row = (p) => (
    <li key={p.id || p.username} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--hover)]">
      <span className="pb-num w-7 text-right text-sm text-[color:var(--faint)]">{p.number != null ? `#${p.number}` : ""}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.username}</span>
      {p.position ? <PosChip pos={p.position} className="px-2" /> : <span />}
      {p.gp > 0 && p.ppg != null && <span className="pb-num hidden w-16 text-right text-xs text-[color:var(--mute)] md:block">{p.ppg.toFixed(1)} PPG</span>}
      {p.discord && <span className="hidden max-w-[10rem] truncate text-right text-xs text-[color:var(--faint)] sm:block">@{p.discord}</span>}
      {p.role && <span className="hidden w-20 text-right text-xs text-[color:var(--faint)] sm:block">{p.role}</span>}
    </li>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="pb-fade absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        tabIndex={-1}
        className="pb-pop relative max-h-[92vh] w-full overflow-y-auto border border-[color:var(--line)] bg-[color:var(--panel)] shadow-2xl sm:max-w-3xl"
      >
        <div className="relative h-28 overflow-hidden sm:h-36" style={{ background: team.primaryColor, boxShadow: `inset 0 -8px 0 ${team.secondaryColor || mix(team.primaryColor, "#000000", 0.4)}` }}>
          <span aria-hidden="true" className="pb-display absolute -bottom-5 right-4 select-none text-[8rem] leading-none sm:text-[10rem]" style={{ color: legible(team.primaryColor), opacity: 0.14 }}>
            {team.abbreviation}
          </span>
          <button type="button" onClick={onClose} aria-label="Close team details" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center border border-white/30 bg-black/55 text-white hover:bg-black/75">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 px-5 pb-6 sm:px-8">
          <div className="relative flex items-end gap-4">
            <div className="pb-1">
              <h3 id="team-modal-title" className="pb-display text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">{team.name}</h3>
              <p className="pb-num mt-2 text-xs text-[color:var(--faint)]">
                {groupLabel(team.group)}, #{groupRank} in wilayah, #{leagueRank} overall{groupRank <= LEAGUE_CONFIG.qualifiersPerGroup ? ", qualifying spot" : ""}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <RecruitBadge team={team} />
            {team.motto && <p className="text-sm italic text-[color:var(--soft)]">{team.motto}</p>}
          </div>

          <dl className="mt-6 grid grid-cols-3 border border-[color:var(--line)] sm:grid-cols-6">
            {stats.map((s, i) => (
              <div key={s.l} className={`p-3 ${i % 3 !== 0 ? "border-l border-[color:var(--line)]" : ""} ${i > 2 ? "border-t border-[color:var(--line)] sm:border-t-0" : ""} ${i > 0 ? "sm:border-l sm:border-[color:var(--line)]" : ""}`}>
                <dt className="pb-num text-xs text-[color:var(--faint)]">{s.l}</dt>
                <dd className={`pb-num mt-1 text-xl font-bold ${s.tone || ""}`}>{s.v}</dd>
              </div>
            ))}
          </dl>

          {(team.gm || team.owner) && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {team.gm && (
            <div className="flex items-center gap-3 border border-[color:var(--line)] bg-[color:var(--sunk)] p-3">
              <div className="min-w-0">
                <p className="pb-num text-xs text-[color:var(--faint)]">General Manager</p>
                <p className="truncate text-sm font-semibold">{team.gm}</p>
              </div>
            </div>
            )}
            {team.owner && (
              <div className="flex items-center gap-3 border border-[color:var(--line)] bg-[color:var(--sunk)] p-3">
                <div className="min-w-0">
                  <p className="pb-num text-xs text-[color:var(--faint)]">Franchise Owner</p>
                  <p className="truncate text-sm font-semibold">{team.owner}</p>
                </div>
              </div>
            )}
          </div>
          )}

          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="pb-display text-2xl font-extrabold tracking-tight">{bench.length > 0 ? "Starting Five" : "Roster"}</h4>
              <span className="pb-num text-xs text-[color:var(--faint)]">{team.roster.length} on roster</span>
            </div>
            {team.roster.length === 0 && <p className="border border-[color:var(--line)] p-6 text-center text-sm text-[color:var(--faint)]">No players listed yet.</p>}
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
      streak: (r) => { const k = streakKind(r.streak); return k === "none" ? 0 : (k === "win" ? 1 : -1) * Number(r.streak.slice(1)); },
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
    <section id="standings" className="pb-ink">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader
          title="Standings"
          subtitle="Select a team to see its roster, record and front office."
          right={
            <div className="flex flex-col gap-4 lg:items-end">
              <Segmented
                label="Wilayah filter"
                value={grp}
                onChange={setGrp}
                options={[
                  { value: "all", label: "League" },
                  ...LEAGUE_CONFIG.groups.map((g) => ({ value: g, label: groupLabel(g) })),
                ]}
              />
            </div>
          }
        />
        <div key={grp} className="pb-fade-up pb-scroll overflow-x-auto rounded-2xl">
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
                <th className="w-8" aria-hidden="true" />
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
                      <button type="button" aria-label={`Open ${t.name} details`} onClick={(e) => { e.stopPropagation(); onSelectTeam(t.id); }} className="flex items-center gap-3 text-left">
                        <span className="flex flex-col leading-tight">
                          <span className="pb-display hidden text-3xl sm:block">{t.name}</span>
                          <span className="pb-display text-3xl sm:hidden">{t.abbreviation}</span>
                          {grp === "all" && <span className="hidden text-sm text-[color:var(--faint)] md:block">{groupLabel(t.group)}</span>}
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="hidden sm:inline-flex"><RecruitBadge team={t} compact /></span>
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
          Top {LEAGUE_CONFIG.qualifiersPerGroup} in each wilayah reach the quarterfinals. Ties break on win percentage, then point differential.
        </p>
      </div>
    </section>
  );
}

/* ============================================================================
 * 4b. Knockout bracket (quarterfinals -> semifinals -> final)
 * ----------------------------------------------------------------------------
 * Set in HARDCODED_DATA.bracket: QF teamA/teamB + every match's scoreA/scoreB/date/time.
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

function seedLabel(m, slot) {
  if (m.round === "qf") {
    const ref = slot === "A" ? m.seedA : m.seedB;
    return ref ? `${groupLabel(ref[0])} · seed ${ref.slice(1)}` : "TBD";
  }
  return `Winner · ${slot === "A" ? "match 1" : "match 2"}`;
}

function BracketSlot({ teamId, score, win, lose, placeholder, onSelect }) {
  const t = teamId ? TEAMS_BY_ID[teamId] : null;
  const base = "flex min-h-0 flex-1 items-center gap-2 px-2.5 text-left";
  const bar = win ? { boxShadow: "inset 3px 0 0 var(--accent)" } : undefined;
  if (!t) {
    return (
      <div className={`${base} border-t border-[color:var(--line2)] first:border-t-0`} data-slot="empty">
        <span className="grid h-6 w-6 shrink-0 place-items-center bg-white/10 text-xs text-[color:var(--dim)]">?</span>
        <span className="min-w-0 leading-tight">
          <span className="pb-display block text-lg font-extrabold tracking-tight text-[color:var(--faint)]">TBD</span>
          <span className="pb-num block truncate text-xs text-[color:var(--dim)]">{placeholder}</span>
        </span>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => onSelect(t.id)} style={bar} className={`${base} w-full border-t border-[color:var(--line2)] transition-colors first:border-t-0 hover:bg-[color:var(--hover)] ${lose ? "opacity-50" : ""}`} data-slot="team">
      <span className={`pb-display min-w-0 flex-1 truncate text-lg font-extrabold leading-none tracking-tight ${win ? "text-[color:var(--fg)]" : "text-[color:var(--soft)]"}`}>{t.name}</span>
      <span className={`pb-num text-lg font-bold ${win ? "pb-accent-text" : "text-[color:var(--mute)]"}`}>{Number.isFinite(score) ? score : ""}</span>
    </button>
  );
}

function BracketMatch({ m, onSelectTeam }) {
  const when = m.date ? `${fmtDate(m.date, { weekday: "short", month: "short", day: "numeric" })}${m.time ? ` · ${m.time}` : ""}` : "Date TBD";
  return (
    <article aria-label={m.label} className={`${CARD} flex h-[7rem] flex-col overflow-hidden`} data-match={m.id}>
      <header className="flex h-6 shrink-0 items-center justify-between gap-2 border-b border-[color:var(--line2)] bg-[color:var(--sunk)] pl-2.5 pr-1">
        <span className="pb-num truncate text-xs text-[color:var(--faint)]">{m.label}</span>
        <span className="pb-num text-xs text-[color:var(--dim)]">{when}</span>
      </header>
      <BracketSlot teamId={m.teamA} score={m.scoreA} win={m.winner && m.winner === m.teamA} lose={m.winner && m.winner !== m.teamA} placeholder={seedLabel(m, "A")} onSelect={onSelectTeam} />
      <BracketSlot teamId={m.teamB} score={m.scoreB} win={m.winner && m.winner === m.teamB} lose={m.winner && m.winner !== m.teamB} placeholder={seedLabel(m, "B")} onSelect={onSelectTeam} />
    </article>
  );
}

function Bracket({ cfg, onSelectTeam }) {
  const matches = useMemo(() => resolveBracket(cfg.bracket), [cfg.bracket]);
  const qf = matches.filter((m) => m.round === "qf");
  const sf = matches.filter((m) => m.round === "sf");
  const fin = matches.find((m) => m.round === "final");
  const champ = fin && fin.winner ? TEAMS_BY_ID[fin.winner] : null;
  const filled = qf.filter((m) => m.teamA || m.teamB).length;
  const card = (m) => <BracketMatch key={m.id} m={m} onSelectTeam={onSelectTeam} />;
  const stub = <span aria-hidden="true" className="absolute left-[-1.5rem] top-1/2 w-6 border-t border-[color:var(--line3)]" />;
  const heads = [["Round of 8", "Quarterfinals"], ["Round of 4", "Semifinals"], ["Championship", "Grand Final"]];

  return (
    <section id="bracket" className="pb-ink relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader
          title="Bracket"
          subtitle={`Top ${LEAGUE_CONFIG.qualifiersPerGroup} from each wilayah play the quarterfinals. Slots fill in once the wilayah stage ends.`}
        />
        {filled === 0 && !champ && (
          <p className="pb-num mb-4 flex items-center gap-2 text-xs text-[color:var(--faint)]"><Lock size={12} aria-hidden="true" /> Bracket not set. Teams appear once the wilayah stage ends.</p>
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
              <div className="pb-display mt-1 text-4xl font-extrabold leading-none tracking-tight">{champ.name}</div>
            ) : (
              <p className="pb-display mt-1 text-4xl font-extrabold leading-none tracking-tight text-[color:var(--dim)]">To be decided</p>
            )}
          </div>
        </div>
      </div>
    </section>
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
  const [open, setOpen] = useState(false);
  const hasQ = Array.isArray(game.homeQ) && game.homeQ.length === 4 && Array.isArray(game.awayQ) && game.awayQ.length === 4;
  const home = TEAMS_BY_ID[game.home];
  const away = TEAMS_BY_ID[game.away];
  const final = game.status === "final";
  const live = game.status === "live";
  const hw = final && game.homeScore > game.awayScore;
  const aw = final && game.awayScore > game.homeScore;
  const teamBlock = (t, side, win, lose) => (
    <div className={`flex min-w-0 flex-1 items-center gap-3 ${side === "right" ? "flex-row-reverse text-right" : ""} ${lose ? "opacity-55" : ""}`}>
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
  const ff = !!game.forfeit;
  const score = (n, win) => (
    <span className={`pb-display ${ff ? "text-4xl" : "text-5xl"} ${win ? "" : "text-[color:var(--dim)]"}`}>{ff ? (win ? "FFW" : "FFL") : n}</span>
  );

  return (
    <article className="pb-fade-up border-t border-[color:var(--line)] py-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        {live ? (
          <span className="pb-num flex items-center gap-2 text-[color:var(--accent)]">
            <span className="pb-dot inline-block h-2 w-2 rounded-full bg-[color:var(--accent)]" /> Live, {game.quarter} {game.clock}
          </span>
        ) : final ? (
          <span className="pb-num text-[color:var(--mute)]">{game.forfeit ? "Final · Forfeit" : "Final"}</span>
        ) : (
          <span className="pb-num flex items-center gap-1.5 text-[color:var(--mute)]"><Clock size={13} aria-hidden="true" /> {timeLabel(game)} {game.tz}</span>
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
        {game.court || game.server ? (
          <p className="flex items-center gap-1.5 text-sm text-[color:var(--mute)]"><MapPin size={13} aria-hidden="true" /> {[game.court, game.server && `${game.server} server`].filter(Boolean).join(", ")}</p>
        ) : <span />}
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
                      <td className={`py-1.5 text-right font-bold ${win ? "" : "text-[color:var(--mute)]"}`}>{ff ? (win ? "FFW" : "FFL") : total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {game.note && <p className="mt-3 border-t border-[color:var(--line2)] pt-3 text-sm text-[color:var(--mute)]">{game.note}</p>}
              {game.mvp && (
                <div className="mt-3 flex items-center gap-3 border-t border-[color:var(--line2)] pt-3">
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
  const [tab, setTab] = useState(() => (cfg.schedule.some((g) => g.status !== "final") ? "upcoming" : "completed"));
  const upcoming = useMemo(() => cfg.schedule.filter((g) => g.status !== "final").sort(byAsc), [cfg.schedule]);
  const completed = useMemo(() => cfg.schedule.filter((g) => g.status === "final").sort(byDesc), [cfg.schedule]);
  const list = tab === "upcoming" ? upcoming : completed;
  const groups = useMemo(() => {
    const map = new Map();
    list.forEach((g) => map.set(g.date, [...(map.get(g.date) || []), g]));
    return [...map.entries()];
  }, [list]);

  return (
    <section id="schedule" className="pb-ink">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader
          title="Schedule"
          subtitle="Times are WIB (UTC+7). Games run on private Singapore servers."
          right={
            <div className="flex flex-col gap-4 lg:items-end">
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
          <div className="rounded-2xl bg-[color:var(--panel)] p-8">
            <p className="pb-display text-4xl">No games scheduled</p>
            <p className="mt-2 text-base text-[color:var(--mute)]">The next tip-off isn't scheduled yet.</p>
          </div>
        )}
        <div key={tab} className="space-y-10">
          {groups.map(([date, games]) => {
            const rel = relLabel(date, cfg.asOfDate);
            return (
              <div key={date} className="grid gap-4 rounded-2xl bg-[color:var(--panel)] p-5 sm:p-6 lg:grid-cols-[13rem_1fr] lg:gap-10">
                <div>
                  <p className="pb-display text-5xl lg:text-6xl">{fmtDate(date, { weekday: "short" })} {fmtDate(date, { day: "numeric" })}</p>
                  <p className="mt-1 text-sm font-semibold text-[color:var(--mute)]">{rel ? `${rel} · ` : ""}{fmtDate(date, { month: "long" })}</p>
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
/** Small position badge (PG, SG, SF, PF, C or a combo like "PG/SG"). */
function PosChip({ pos, className = "" }) {
  const c = posColor(pos);
  return (
    <span className={`pb-num inline-block px-1.5 py-0.5 text-xs font-bold ${className}`} style={{ color: c, background: alpha(c, 0.12) }}>
      {pos}
    </span>
  );
}

const STAT_TONES = ["teal", "amber", "green", "red", "slate", "teal"];

function StatCard({ meta, tone, rows, expanded, onToggle, onSelectTeam }) {
  const [first, ...rest] = rows;
  const TOP = 10; // leader = #1, list shows #2-#10 until "View more"
  const shown = expanded ? rest : rest.slice(0, TOP - 1);
  const hasMore = rows.length > TOP;
  const fmt = (v) => `${v.toFixed(meta.decimals)}${meta.suffix || ""}`;
  const firstTeam = first ? TEAMS_BY_ID[first.teamId] : null;
  return (
    <div className="flex flex-col bg-[color:var(--panel)] p-5">
      <p className="pb-num text-[11px] font-bold uppercase tracking-[0.24em] text-[color:var(--accent)]">{meta.key}</p>
      <h3 className="pb-display mt-1 text-2xl uppercase">{meta.full}</h3>
      {!first ? (
        <div className="mt-4 rounded-xl bg-black/25 p-4 text-sm text-[color:var(--mute)]">Stats appear after the first games are logged.</div>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-xl p-4" style={{ background: RACE_TONES[tone] }}>
            <div className="min-w-0">
              <p className="pb-num text-[10px] font-bold uppercase tracking-[0.24em] text-white/70">League leader</p>
              <p className="pb-display mt-0.5 text-lg uppercase leading-none [overflow-wrap:anywhere]">{first.username}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {first.position && <PosChip pos={first.position} />}
                <button type="button" onClick={() => onSelectTeam(firstTeam.id)} className="text-xs text-white/85 underline-offset-2 hover:underline">{firstTeam.name}</button>
                <span className="pb-num text-xs text-white/70">{first.gp} GP</span>
              </div>
            </div>
            <p className="pb-display pb-num shrink-0 text-5xl leading-none">{fmt(first.value)}</p>
          </div>
          <ol className="mt-3 space-y-3">
            {shown.map((r, i) => {
              const t = TEAMS_BY_ID[r.teamId];
              return (
                <li key={`${r.username}-${i}`}>
                  <button type="button" onClick={() => onSelectTeam(t.id)} className="flex w-full items-center gap-3 text-left">
                    <span className="pb-display pb-num w-6 text-xl text-[color:var(--faint)]">{i + 2}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{r.username}</span>
                        <span className="pb-num text-xs text-[color:var(--faint)]">{t.abbreviation}</span>
                        {r.position && <PosChip pos={r.position} />}
                      </span>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-black/30">
                        <span className="block h-full rounded-full" style={{ width: `${Math.max(4, Math.round((r.value / first.value) * 100))}%`, background: legible(t.primaryColor) }} />
                      </span>
                    </span>
                    <span className="pb-num w-9 text-right text-xs text-[color:var(--faint)]">{r.gp} GP</span>
                    <span className="pb-display pb-num w-16 text-right text-3xl leading-none">{fmt(r.value)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {hasMore && (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              className="pb-display mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-black/25 px-4 py-2.5 text-lg uppercase text-[color:var(--soft)] hover:bg-black/40 hover:text-[color:var(--fg)]"
            >
              {expanded ? "Show less" : "View more"} <ChevronDown size={14} className={`transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          )}
        </>
      )}
    </div>
  );
}

function StatLeaders({ cfg, onSelectTeam }) {
  const [expanded, setExpanded] = useState({}); // per category: true = show everyone
  return (
    <section id="stats" className="pb-ink">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <SectionHeader title="Stat leaders" subtitle="Per-game averages, regular season." />
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cfg.statCategories.map((meta, ci) => (
            <StatCard
              key={meta.key}
              meta={meta}
              tone={STAT_TONES[ci % STAT_TONES.length]}
              rows={(cfg.statLeaders[meta.key] || []).filter((r) => TEAMS_BY_ID[r.teamId]).sort((a, b) => b.value - a.value)}
              expanded={!!expanded[meta.key]}
              onToggle={() => setExpanded((e) => ({ ...e, [meta.key]: !e[meta.key] }))}
              onSelectTeam={onSelectTeam}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 8. Staff
 * ========================================================================== */
function StaffCard({ s, color, onCopy }) {
  const [copied, setCopied] = useState(false);
  const Icon = DEPT_ICONS[s.department] || Crown;
  const handle = s.discordTag ? `@${s.discordTag}` : "";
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
          <Icon size={14} aria-hidden="true" /> {[s.role, ...(s.extraRoles || [])].join(" · ")}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <h3 className="pb-display break-words text-4xl">{s.robloxUsername}</h3>
        </div>
        <p className="mt-1 text-sm text-[color:var(--faint)]">{[s.displayName, s.department !== s.role && s.department].filter(Boolean).join(", ")}</p>
        {s.bio && <p className="mt-3 max-w-prose text-sm leading-relaxed text-[color:var(--mute)]">{s.bio}</p>}
      </div>
      <div className="flex flex-row items-center gap-2 md:flex-col md:items-end">
        {handle && <button
          type="button"
          onClick={copy}
          aria-label={`Copy Discord handle ${handle}`}
          className="flex items-center gap-2 rounded-lg bg-black/25 px-3 py-2 text-left transition-colors hover:bg-black/40"
        >
          <span className="pb-num text-sm">{copied ? "Copied" : handle}</span>
          {copied ? <Check size={14} className="shrink-0 text-[color:var(--good)]" aria-hidden="true" /> : <Copy size={14} className="shrink-0 text-[color:var(--faint)]" aria-hidden="true" />}
        </button>}
        <span className="flex items-center gap-1.5 text-sm text-[color:var(--faint)]"><Globe size={12} aria-hidden="true" /> {s.region}</span>
      </div>
    </article>
  );
}

/** True if the person holds this role, either as main department or in extraRoles. */
const inDept = (s, d) => s.department === d || (s.extraRoles || []).includes(d);

function Staff({ cfg, onCopy }) {
  const [dept, setDept] = useState("all");
  const depts = Object.keys(cfg.departmentColors).filter((d) => cfg.staff.some((s) => inDept(s, d)));
  const list = cfg.staff.filter((s) => dept === "all" || inDept(s, dept));

  return (
    <section id="staff" className="pb-ink relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader
          title="Staff"
          subtitle="Founders, staff, league management, media, design, helpers, content creators, server boosters and franchise owners. Tap a handle to copy it."
        />
        <div className="mb-8">
          <Segmented
            label="Staff department filter"
            value={dept}
            onChange={setDept}
            options={[
              { value: "all", label: "Everyone", count: cfg.staff.length },
              ...depts.map((d) => ({ value: d, label: d, count: cfg.staff.filter((s) => inDept(s, d)).length })),
            ]}
          />
        </div>
        {cfg.staff.length === 0 && (
          <div className="rounded-2xl bg-[color:var(--panel)] p-8">
            <p className="pb-display text-4xl">No staff listed yet</p>
          </div>
        )}
        <div key={dept} className="pb-fade-up grid gap-x-14 rounded-2xl bg-[color:var(--panel)] px-5 py-2 sm:px-6 xl:grid-cols-2">
          {list.map((s) => (
            <StaffCard
              key={s.id}
              s={s}
              color={cfg.departmentColors[s.department] || "#E5B567"}
              onCopy={onCopy}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Franchise Owners appear in #staff as a derived department (filled from team.owner). */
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
      role: `Owner, ${t.abbreviation}`,
      department: "Franchise Owners",
      region: groupLabel(t.group),
      bio: t.motto ? `${t.motto}. Owner of the ${t.name}.` : `Owner of the ${t.name}.`,
    }));

function RecruitBadge({ team, compact = false }) {
  const open = (team.recruitment || "Open Tryouts") === "Open Tryouts";
  const Icon = open ? Users : Lock;
  return (
    <span
      className={`pb-num inline-flex items-center gap-1.5 rounded-full font-bold ${compact ? "px-1.5 py-0.5 text-xs" : "px-2.5 py-1 text-xs"} ${open ? "bg-[color:var(--accent-glow)] pb-accent-text" : "bg-black/30 text-[color:var(--mute)]"}`}
    >
      <Icon size={compact ? 9 : 11} aria-hidden="true" /> {team.recruitment || "Open Tryouts"}
    </span>
  );
}


/* ============================================================================
 * 9. Footer + Toast
 * ========================================================================== */
/* ============================================================================
 * 7. Players (searchable roster table + player detail)
 * ========================================================================== */
const PLAYER_COLS = [
  { key: "gp", label: "GP", dec: 0 },
  { key: "ppg", label: "PPG", dec: 1 },
  { key: "apg", label: "APG", dec: 1 },
  { key: "rpg", label: "RPG", dec: 1 },
  { key: "spg", label: "SPG", dec: 1 },
  { key: "bpg", label: "BPG", dec: 1 },
  { key: "tp", label: "3P%", dec: 1, suffix: "%" },
];
const fmtStat = (v, c) => (v == null ? "–" : `${v.toFixed(c.dec)}${c.suffix || ""}`);

function PlayerModal({ player, onClose, onSelectTeam }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  const team = TEAMS_BY_ID[player.teamId];
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="pb-fade absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="player-modal-title" tabIndex={-1} className="pb-pop relative max-h-[92vh] w-full overflow-y-auto border border-[color:var(--line)] bg-[color:var(--panel)] shadow-2xl sm:max-w-xl">
        <div className="relative h-20" style={{ background: team.primaryColor, boxShadow: `inset 0 -6px 0 ${team.secondaryColor || mix(team.primaryColor, "#000000", 0.4)}` }}>
          <button type="button" onClick={onClose} aria-label="Close player details" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center border border-white/30 bg-black/55 text-white hover:bg-black/75">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 pb-6 pt-5 sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <h3 id="player-modal-title" className="pb-display break-all text-4xl leading-none sm:text-5xl">{player.username}</h3>
            {player.position && <PosChip pos={player.position} className="px-2" />}
          </div>
          <p className="mt-3 text-sm text-[color:var(--mute)]">
            <button type="button" onClick={() => { onClose(); onSelectTeam(team.id); }} className="font-semibold text-[color:var(--soft)] underline-offset-2 hover:underline">{team.name}</button>
            {" · "}{groupLabel(team.group)}
            {player.isCaptain ? " · Captain" : ""}
          </p>
          {player.discord && (
            <p className="mt-2 flex items-center gap-2 text-sm text-[color:var(--mute)]">
              <MessageCircle size={14} aria-hidden="true" /> Discord: <span className="pb-num text-[color:var(--soft)]">{player.discord}</span>
            </p>
          )}
          <dl className="mt-6 grid grid-cols-4 border border-[color:var(--line)] sm:grid-cols-7">
            {PLAYER_COLS.map((c, i) => (
              <div key={c.key} className={`p-3 ${i > 0 ? "sm:border-l sm:border-[color:var(--line)]" : ""} ${i % 4 !== 0 ? "border-l border-[color:var(--line)] sm:border-l" : ""} ${i > 3 ? "border-t border-[color:var(--line)] sm:border-t-0" : ""}`}>
                <dt className="pb-num text-xs text-[color:var(--faint)]">{c.label}</dt>
                <dd className="pb-display pb-num mt-1 text-2xl">{fmtStat(player[c.key], c)}</dd>
              </div>
            ))}
          </dl>
          {player.gp === 0 && <p className="mt-4 text-sm text-[color:var(--faint)]">No box score yet. Stats appear after this player&apos;s first game.</p>}
        </div>
      </div>
    </div>
  );
}

function Players({ cfg, onSelectTeam }) {
  const [q, setQ] = useState("");
  const [teamF, setTeamF] = useState("all");
  const [grpF, setGrpF] = useState("all");
  const [posF, setPosF] = useState("all");
  const [sort, setSort] = useState({ key: "ppg", dir: "desc" });
  const [sel, setSel] = useState(null);

  const all = useMemo(() => {
    const tp = {};
    (cfg.statLeaders["3P%"] || []).forEach((r) => (tp[`${r.teamId}:${r.username.toLowerCase()}`] = r.value));
    return cfg.teams.flatMap((t) =>
      t.roster.map((r) => {
        const played = (r.gp || 0) > 0;
        return {
          key: `${t.id}:${r.username}`,
          username: r.username,
          discord: r.discord || "",
          position: r.position || "",
          teamId: t.id,
          group: t.group,
          isCaptain: !!t.owner && t.owner.toLowerCase() === r.username.toLowerCase(),
          gp: r.gp || 0,
          ppg: played ? r.ppg ?? null : null,
          apg: played ? r.apg ?? null : null,
          rpg: played ? r.rpg ?? null : null,
          spg: played ? r.spg ?? null : null,
          bpg: played ? r.bpg ?? null : null,
          tp: tp[`${t.id}:${r.username.toLowerCase()}`] ?? null,
        };
      })
    );
  }, [cfg.teams, cfg.statLeaders]);

  const positions = useMemo(() => [...new Set(all.flatMap((p) => (p.position ? p.position.split("/") : [])))].sort(), [all]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = all.filter(
      (p) =>
        (teamF === "all" || p.teamId === teamF) &&
        (grpF === "all" || p.group === grpF) &&
        (posF === "all" || p.position.split("/").includes(posF)) &&
        (!needle || p.username.toLowerCase().includes(needle) || p.discord.toLowerCase().includes(needle))
    );
    const dir = sort.dir === "asc" ? 1 : -1;
    return list.sort((a, b) => {
      if (sort.key === "username") return dir * a.username.localeCompare(b.username);
      if (sort.key === "team") return dir * TEAMS_BY_ID[a.teamId].name.localeCompare(TEAMS_BY_ID[b.teamId].name) || a.username.localeCompare(b.username);
      const va = a[sort.key];
      const vb = b[sort.key];
      if (va == null && vb == null) return a.username.localeCompare(b.username);
      if (va == null) return 1; // players without stats always sink to the bottom
      if (vb == null) return -1;
      return dir * (va - vb) || a.username.localeCompare(b.username);
    });
  }, [all, q, teamF, grpF, posF, sort]);

  const toggle = (key) => setSort((s0) => (s0.key === key ? { key, dir: s0.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "username" || key === "team" ? "asc" : "desc" }));
  const th = (key, label, cls = "text-right") => {
    const on = sort.key === key;
    const Icon = !on ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={`px-3 py-3 font-semibold ${cls}`}>
        <button type="button" onClick={() => toggle(key)} className={`inline-flex items-center gap-1 hover:text-[color:var(--fg)] ${on ? "text-[color:var(--fg)]" : ""}`}>
          {label} <Icon size={12} aria-hidden="true" />
        </button>
      </th>
    );
  };
  const field = "w-full border border-[color:var(--line3)] bg-[color:var(--sunk)] px-3 py-2 text-sm text-[color:var(--fg)] placeholder:text-[color:var(--faint)] focus:border-[color:var(--accent)] focus:outline-none";
  const selected = sel ? all.find((p) => p.key === sel) : null;
  const reset = q || teamF !== "all" || grpF !== "all" || posF !== "all";

  return (
    <section id="players" className="pb-ink border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <SectionHeader title="Players" subtitle={`${all.length} players across ${cfg.teams.length} rosters. Search a username, filter, or open a row for details.`} />
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block sm:col-span-2 lg:col-span-1">
            <span className="sr-only">Search players</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Roblox or Discord name" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">Filter by team</span>
            <select value={teamF} onChange={(e) => setTeamF(e.target.value)} className={field}>
              <option value="all">All teams</option>
              {[...cfg.teams].sort((a, b) => a.name.localeCompare(b.name)).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by wilayah</span>
            <select value={grpF} onChange={(e) => setGrpF(e.target.value)} className={field}>
              <option value="all">Both wilayah</option>
              {LEAGUE_CONFIG.groups.map((g) => <option key={g} value={g}>{groupLabel(g)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by position</span>
            <select value={posF} onChange={(e) => setPosF(e.target.value)} className={field}>
              <option value="all">All positions</option>
              {positions.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </label>
        </div>
        <div className="mb-3 flex items-center justify-between gap-3 text-sm text-[color:var(--mute)]">
          <span className="pb-num">{rows.length} shown</span>
          {reset && <button type="button" onClick={() => { setQ(""); setTeamF("all"); setGrpF("all"); setPosF("all"); }} className="font-semibold text-[color:var(--accent)] hover:underline">Clear filters</button>}
        </div>
        <div className="pb-scroll overflow-x-auto border border-[color:var(--line)] bg-[color:var(--panel)]">
          <table className="w-full min-w-[44rem] text-base">
            <thead>
              <tr className="border-b border-[color:var(--line)] text-left text-sm text-[color:var(--faint)]">
                {th("username", "Player", "text-left")}
                {th("team", "Team", "text-left")}
                <th scope="col" className="px-3 py-3 font-semibold">Pos</th>
                {PLAYER_COLS.map((c) => th(c.key, c.label))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-10 text-center text-sm text-[color:var(--faint)]">No players match these filters.</td></tr>
              )}
              {rows.map((p) => {
                const t = TEAMS_BY_ID[p.teamId];
                return (
                  <tr key={p.key} className="border-b border-[color:var(--line2)] last:border-b-0 hover:bg-[color:var(--hover)]">
                    <td className="px-3 py-2.5">
                      <button type="button" onClick={() => setSel(p.key)} className="flex max-w-[14rem] cursor-pointer flex-col text-left leading-tight">
                        <span className="truncate font-semibold">{p.username}</span>
                        {p.discord && <span className="truncate text-xs text-[color:var(--faint)]">@{p.discord}</span>}
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 shrink-0" style={{ background: t.primaryColor }} />
                        <span className="pb-display text-xl">{t.abbreviation}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{p.position ? <PosChip pos={p.position} /> : <span className="text-[color:var(--dim)]">–</span>}</td>
                    {PLAYER_COLS.map((c) => (
                      <td key={c.key} className={`pb-num px-3 py-2.5 text-right ${p[c.key] == null ? "text-[color:var(--dim)]" : c.key === sort.key ? "font-bold text-[color:var(--fg)]" : "text-[color:var(--soft)]"}`}>{fmtStat(p[c.key], c)}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-[color:var(--mute)]">Stats come from published box scores. Players without a game show a dash.</p>
      </div>
      {selected && <PlayerModal player={selected} onClose={() => setSel(null)} onSelectTeam={onSelectTeam} />}
    </section>
  );
}

/* ============================================================================
 * 8. Records (award races, single-game lines, season-average leaders)
 * ========================================================================== */
const RACE_TONES = {
  teal: "linear-gradient(135deg, #0f6f73, #0a3f47)",
  green: "linear-gradient(135deg, #1d7a4e, #0d3f2a)",
  amber: "linear-gradient(135deg, #c8761f, #6e2d10)",
  red: "linear-gradient(135deg, #b8321f, #5a1612)",
  slate: "linear-gradient(135deg, #5a4a44, #2c211e)",
};

function RaceCard({ code, title, desc, rows, tone = "teal", fmt = (v) => v.toFixed(1), unit = "INDEX", note }) {
  const lead = rows[0];
  return (
    <div className="flex flex-col bg-[color:var(--panel)] p-5">
      <p className="pb-num text-[11px] font-bold uppercase tracking-[0.24em] text-[color:var(--accent)]">{code}</p>
      <h3 className="pb-display mt-1 text-2xl uppercase">{title}</h3>
      <p className="mt-1 text-sm text-[color:var(--mute)]">{desc}</p>
      {!lead ? (
        <div className="mt-4 rounded-xl bg-black/25 p-4 text-sm text-[color:var(--mute)]">{note}</div>
      ) : (
        <>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-xl p-4" style={{ background: RACE_TONES[tone] }}>
            <div className="min-w-0">
              <p className="pb-num text-[10px] font-bold uppercase tracking-[0.24em] text-white/70">Leader</p>
              <p className="pb-display mt-0.5 text-lg uppercase leading-none [overflow-wrap:anywhere]">{lead.name}</p>
              <p className="mt-1.5 text-xs text-white/80">{lead.sub}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="pb-display pb-num text-5xl leading-none">{fmt(lead.value)}</p>
              <p className="pb-num mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">{unit}</p>
            </div>
          </div>
          <ol className="mt-3 space-y-3">
            {rows.slice(1, 5).map((r, i) => (
              <li key={r.key} className="flex items-center gap-3">
                <span className="pb-display pb-num w-5 text-xl text-[color:var(--faint)]">{i + 2}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-semibold">{r.name} <span className="ml-1 text-xs font-medium text-[color:var(--faint)]">{r.tag}</span></span>
                    <span className="pb-num text-sm font-bold">{fmt(r.value)}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/30">
                    <div className="h-full rounded-full" style={{ width: `${Math.max(4, Math.round((r.value / lead.value) * 100))}%`, background: r.color }} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

function RecordCard({ label, rows, fmt, foot }) {
  const lead = rows[0];
  return (
    <div className="bg-[color:var(--panel)] p-5">
      <p className="pb-num text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--mute)]">{label}</p>
      {lead ? (
        <>
          <div className="mt-3 flex items-center gap-4">
            <p className="pb-display pb-num text-6xl leading-none">{fmt(lead.value)}</p>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold leading-tight">{lead.name}</p>
              <p className="truncate text-sm text-[color:var(--mute)]">{lead.team}</p>
              <p className="pb-num mt-0.5 truncate text-xs text-[color:var(--faint)]">{lead.sub}</p>
            </div>
          </div>
          <ol className="mt-4 divide-y divide-[color:var(--line2)] border-t border-[color:var(--line2)]">
            {rows.slice(1, 5).map((r, i) => (
              <li key={r.key} className="flex items-center gap-3 py-2 text-sm">
                <span className="pb-num w-4 text-xs text-[color:var(--faint)]">{i + 2}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{r.name} <span className="ml-1 text-xs font-medium text-[color:var(--faint)]">{r.tag}</span></span>
                <span className="pb-num font-bold">{fmt(r.value)}</span>
              </li>
            ))}
          </ol>
          {foot && <p className="mt-3 text-xs text-[color:var(--faint)]">{foot}</p>}
        </>
      ) : (
        <p className="mt-4 text-sm text-[color:var(--mute)]">Nothing recorded yet.</p>
      )}
    </div>
  );
}

function Records({ cfg }) {
  const data = useMemo(() => {
    const winPct = (t) => (t.wins + t.losses > 0 ? t.wins / (t.wins + t.losses) : 0.5);
    const players = cfg.teams.flatMap((t) =>
      t.roster
        .filter((r) => (r.gp || 0) > 0 && r.ppg != null)
        .map((r) => ({ key: `${t.id}:${r.username}`, name: r.username, team: t, ...r }))
    );
    const tp = {};
    (cfg.statLeaders["3P%"] || []).forEach((r) => (tp[`${r.teamId}:${r.username.toLowerCase()}`] = { v: r.value, gp: r.gp }));
    const row = (p, value, sub) => ({
      key: p.key,
      name: p.name,
      tag: p.team.abbreviation,
      team: p.team.name,
      value,
      sub,
      color: legible(p.team.primaryColor),
    });
    const race = (score, subFn) =>
      players.map((p) => ({ p, v: score(p) })).sort((a, b) => b.v - a.v).slice(0, 5).map(({ p, v }) => row(p, v, subFn(p)));
    const line = (p) => `${p.ppg.toFixed(1)} PPG · ${p.rpg.toFixed(1)} RPG · ${p.apg.toFixed(1)} APG`;
    const mvp = race((p) => (p.ppg + 1.2 * p.rpg + 1.5 * p.apg + 2 * p.spg + 2 * p.bpg) * (0.85 + 0.3 * winPct(p.team)), (p) => `${p.team.name} · ${line(p)}`);
    const dpoy = race((p) => 2 * p.spg + 2 * p.bpg + 0.5 * p.rpg, (p) => `${p.team.name} · ${p.spg.toFixed(1)} SPG · ${p.bpg.toFixed(1)} BPG · ${p.rpg.toFixed(1)} RPG`);
    const scorer = race((p) => p.ppg, (p) => `${p.team.name} · ${p.gp} ${p.gp === 1 ? "game" : "games"}`);
    const toty = [...cfg.teams]
      .filter((t) => t.wins + t.losses > 0)
      .sort(compareTeams)
      .slice(0, 5)
      .map((t) => ({ key: t.id, name: t.name, tag: t.abbreviation, team: groupLabel(t.group), value: winPct(t) * 100, sub: `${t.wins}-${t.losses} · ${t.pointsFor - t.pointsAgainst >= 0 ? "+" : ""}${t.pointsFor - t.pointsAgainst} diff`, color: legible(t.primaryColor) }));

    const avg = (k, d = 1) => [...players].sort((a, b) => b[k] - a[k] || b.gp - a.gp).slice(0, 5).map((p) => row(p, p[k], `${p.gp} ${p.gp === 1 ? "game" : "games"}`));
    const threes = Object.entries(tp)
      .map(([key, x]) => {
        const pl = players.find((p) => `${p.team.id}:${p.name.toLowerCase()}` === key);
        return pl ? { pl, v: x.v } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.v - a.v)
      .slice(0, 5)
      .map(({ pl, v }) => row(pl, v, `${pl.gp} ${pl.gp === 1 ? "game" : "games"}`));

    // Single-game lines come from each game's MVP line (the only per-game box score stored in the data).
    const parse = (g) => {
      const m = (re) => { const x = g.mvpLine && g.mvpLine.match(re); return x ? Number(x[1]) : null; };
      const team = [TEAMS_BY_ID[g.home], TEAMS_BY_ID[g.away]].find((t) => t.roster.some((r) => r.username.toLowerCase() === String(g.mvp).toLowerCase())) || TEAMS_BY_ID[g.home];
      const opp = team.id === g.home ? TEAMS_BY_ID[g.away] : TEAMS_BY_ID[g.home];
      return { g, team, opp, pts: m(/(\d+)\s*PTS/), ast: m(/(\d+)\s*AST/), stl: m(/(\d+)\s*STL/), reb: m(/(\d+)\s*REB/), tpm: m(/(\d+)\/\d+\s*3PT/) };
    };
    const lines = cfg.schedule.filter((g) => g.status === "final" && g.mvp && g.mvpLine).map(parse);
    const best = (k) =>
      lines
        .filter((l) => l[k] != null)
        .sort((a, b) => b[k] - a[k])
        .slice(0, 5)
        .map((l) => ({ key: `${l.g.id}:${k}`, name: l.g.mvp, tag: l.team.abbreviation, team: l.team.name, value: l[k], sub: `vs ${l.opp.abbreviation} · ${fmtDate(l.g.date, { month: "short", day: "numeric" })}` }));
    return { mvp, dpoy, scorer, toty, ppg: avg("ppg"), rpg: avg("rpg"), apg: avg("apg"), spg: avg("spg"), bpg: avg("bpg"), threes, spts: best("pts"), sast: best("ast"), s3: best("tpm"), sstl: best("stl") };
  }, [cfg.teams, cfg.statLeaders, cfg.schedule]);
  const f1 = (v) => v.toFixed(1);
  const f0 = (v) => String(v);
  const fp = (v) => `${v.toFixed(1)}%`;

  return (
    <section id="records" className="pb-ink border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <SectionHeader title="Records" subtitle="This season's award races and the league's best performances. Everything here updates automatically from the published box scores." />

        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h3 className="pb-display text-3xl uppercase">Award races</h3>
          <p className="text-sm text-[color:var(--mute)]">Live from player stats · 1+ game to qualify</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <RaceCard code="MVP" title="Most valuable player" desc="Production, efficiency and team success." rows={data.mvp} tone="teal" />
          <RaceCard code="DPOY" title="Defensive player of the year" desc="Steals, blocks, rebounding." rows={data.dpoy} tone="green" />
          <RaceCard code="SCORING" title="Scoring champion" desc="Highest points per game." rows={data.scorer} tone="amber" unit="PPG" />
          <RaceCard code="6MOY" title="Sixth man of the year" desc="The most productive player off the bench." rows={[]} note="Shows once bench roles are recorded on team rosters." />
          <RaceCard code="MIP" title="Most improved player" desc="The biggest jump from last season." rows={[]} note="Shows once players have last season's averages. They're saved when a new season starts." />
          <RaceCard code="TOTY" title="Team of the year" desc="Best win percentage, then point differential." rows={data.toty} tone="red" fmt={fp} unit="WIN %" />
        </div>
        <details className="mt-4 bg-[color:var(--panel)] p-4 text-sm text-[color:var(--mute)]">
          <summary className="cursor-pointer font-semibold text-[color:var(--fg)]">How the races are scored</summary>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>MVP index = (PPG + 1.2 × RPG + 1.5 × APG + 2 × SPG + 2 × BPG) × (0.85 + 0.3 × team win %).</li>
            <li>DPOY index = 2 × SPG + 2 × BPG + 0.5 × RPG.</li>
            <li>Scoring champion is simply the highest PPG. Team of the year is ranked by win %, then point differential.</li>
            <li>A player needs at least one game with a published box score to qualify.</li>
          </ul>
        </details>

        <div className="mb-4 mt-12 flex flex-wrap items-end justify-between gap-3">
          <h3 className="pb-display text-3xl uppercase">Single-game records</h3>
          <p className="text-sm text-[color:var(--mute)]">Based on each game&apos;s MVP line</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <RecordCard label="Most points · one game" rows={data.spts} fmt={f0} />
          <RecordCard label="Most assists · one game" rows={data.sast} fmt={f0} />
          <RecordCard label="Most 3-pointers · one game" rows={data.s3} fmt={f0} />
          <RecordCard label="Most steals · one game" rows={data.sstl} fmt={f0} />
        </div>

        <div className="mb-4 mt-12 flex flex-wrap items-end justify-between gap-3">
          <h3 className="pb-display text-3xl uppercase">Season average records</h3>
          <p className="text-sm text-[color:var(--mute)]">Players need 1 game played to qualify</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <RecordCard label="Highest points per game" rows={data.ppg} fmt={f1} />
          <RecordCard label="Highest rebounds per game" rows={data.rpg} fmt={f1} />
          <RecordCard label="Highest assists per game" rows={data.apg} fmt={f1} />
          <RecordCard label="Highest steals per game" rows={data.spg} fmt={f1} />
          <RecordCard label="Highest blocks per game" rows={data.bpg} fmt={f1} />
          <RecordCard label="Highest 3-point %" rows={data.threes} fmt={fp} />
        </div>
      </div>
    </section>
  );
}

function Franchises({ cfg, onSelectTeam }) {
  const [grp, setGrp] = useState("all");
  const count = (g) => cfg.teams.filter((t) => t.group === g).length;
  const list = cfg.teams.filter((t) => grp === "all" || t.group === grp).sort(compareTeams);
  return (
    <section id="franchises" className="pb-ink border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeader
          title="Franchises"
          subtitle={`${cfg.teams.length} teams across ${LEAGUE_CONFIG.groups.map(groupLabel).join(" and ")}. Open a card for roster and details.`}
          right={
            <Segmented
              label="Filter franchises"
              value={grp}
              onChange={setGrp}
              options={[
                { value: "all", label: "All", count: cfg.teams.length },
                ...LEAGUE_CONFIG.groups.map((g) => ({ value: g, label: groupLabel(g), count: count(g) })),
              ]}
            />
          }
        />
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((t) => {
            const d = pointDiff(t);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onSelectTeam(t.id)}
                  aria-label={`Open ${t.name}`}
                  className="group relative block h-full w-full overflow-hidden border border-[color:var(--line)] bg-[color:var(--panel)] p-5 pt-6 text-left transition-colors hover:bg-[color:var(--hover)]"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: t.primaryColor }} />
                  <div className="flex items-start justify-between gap-3">
                    <p className="pb-display text-6xl leading-none" style={{ color: legible(t.primaryColor) }}>{t.abbreviation}</p>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-[color:var(--soft)]">{groupLabel(t.group)}</span>
                  </div>
                  <p className="pb-display mt-3 truncate text-2xl">{t.name}</p>
                  <div className="mt-4 flex items-center gap-4 border-t border-[color:var(--line)] pt-4">
                    <div>
                      <p className="text-xs text-[color:var(--faint)]">W–L</p>
                      <p className="pb-display pb-num text-2xl">{t.wins}–{t.losses}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[color:var(--faint)]">Diff</p>
                      <p className={`pb-display pb-num text-2xl ${d >= 0 ? "text-[color:var(--good)]" : "text-[color:var(--bad)]"}`}>{fmtDiff(d)}</p>
                    </div>
                    <div className="ml-auto self-end"><StreakPill streak={t.streak} /></div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 text-sm text-[color:var(--mute)]">
                    <span className="flex items-center gap-1.5"><Users size={14} aria-hidden="true" /> {t.roster.length} players</span>
                    <RecruitBadge team={t} compact />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Footer({ cfg }) {
  return (
    <footer className="pb-ink border-t border-[color:var(--line)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <Logo size={40} />
              <p className="pb-display text-3xl">{cfg.leagueName}</p>
            </div>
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
              <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-btn-teal pb-display inline-flex items-center gap-2 px-4 py-2 text-2xl">
                <MessageCircle size={16} aria-hidden="true" /> Discord <ExternalLink size={12} className="text-current opacity-70" aria-hidden="true" />
              </a>
              <a href={cfg.robloxGroupUrl} target="_blank" rel="noopener noreferrer" className="pb-btn-amber pb-display inline-flex items-center gap-2 px-4 py-2 text-2xl">
                <Users size={16} aria-hidden="true" /> Roblox group <ExternalLink size={12} className="text-current opacity-70" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-10 space-y-1 border-t border-[color:var(--line)] pt-6 text-sm text-[color:var(--mute)]">
          <p>Founded by <span className="text-[color:var(--soft)]">amir &amp; Second</span></p>
          <p>League Management: <span className="text-[color:var(--soft)]">icy, Privet &amp; tzu</span></p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[color:var(--line)] pt-6">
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

function Toast({ toast }) {
  return (
    <div className={`pointer-events-none fixed inset-x-0 z-[80] bottom-6 flex justify-center px-4`} role="status" aria-live="polite">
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
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="pb-root pb-ink grid min-h-screen place-items-center p-6">
        <div className="max-w-lg border border-[color:var(--line3)] bg-[color:var(--panel)] p-6">
          <h1 className="pb-display text-3xl">Something went wrong</h1>
          <p className="mt-3 break-words text-sm text-[color:var(--mute)]">{String(this.state.error && this.state.error.message)}</p>
          <button type="button" onClick={() => window.location.reload()} className="pb-accent-bg pb-display mt-5 cursor-pointer px-5 py-2 text-xl">Reload</button>
        </div>
      </div>
    );
  }
}

function PracticalBasketballLeagueHubInner() {
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const today = useToday();
  const [active, setActive] = useState(viewFromHash); // highlighted menu item (instant)
  const [shown, setShown] = useState(active); // view actually rendered (swaps while the colour bands cover the screen)
  const [swipe, setSwipe] = useState(null); // { n, label } while a transition plays
  const activeRef = useRef(active);
  const swapTimer = useRef(null);
  const navigate = useCallback((id) => {
    if (!SECTION_IDS.includes(id) || id === activeRef.current) return;
    activeRef.current = id;
    setActive(id);
    try { window.history.replaceState(null, "", `#${id}`); } catch (err) { /* sandboxed frames */ }
    window.clearTimeout(swapTimer.current);
    let calm = false;
    try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (err) { calm = false; }
    const swap = () => { setShown(id); window.scrollTo(0, 0); };
    if (calm) { swap(); return; }
    setSwipe((x) => ({ n: (x ? x.n : 0) + 1, label: NAV_LINKS.find((l) => l.id === id).label }));
    swapTimer.current = window.setTimeout(swap, 400);
  }, []);
  useEffect(() => () => window.clearTimeout(swapTimer.current), []);
  useEffect(() => {
    // goTo() links elsewhere on the page (hero cards, footer) reach the same handler through this event.
    const onNav = (e) => navigate(e.detail);
    const onHash = () => { const v = viewFromHash(); activeRef.current = v; setActive(v); setShown(v); };
    window.addEventListener(NAV_EVENT, onNav);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener(NAV_EVENT, onNav);
      window.removeEventListener("hashchange", onHash);
    };
  }, [navigate]);

  const cfg = useMemo(() => {
    const teams = Object.values(TEAMS_BY_ID);
    return {
      ...LEAGUE_CONFIG,
      asOfDate: today,
      teams,
      // Games and leaders that point at an unknown team id are skipped instead of crashing the page.
      schedule: HARDCODED_DATA.schedule.filter((g) => TEAMS_BY_ID[g.home] && TEAMS_BY_ID[g.away]),
      statLeaders: Object.fromEntries(Object.entries(HARDCODED_DATA.statLeaders).map(([k, rows]) => [k, (rows || []).filter((r) => TEAMS_BY_ID[r.teamId])])),
      staff: [...HARDCODED_DATA.staff, ...ownerStaff(teams)],
      bracket: HARDCODED_DATA.bracket,
    };
  }, [today]);
  const ranks = useMemo(() => computeRanks(cfg.teams), [cfg.teams]);
  const selectedTeam = selectedTeamId ? TEAMS_BY_ID[selectedTeamId] : null;

  return (
    <div className="pb-root pb-ink min-h-screen">
      <GlobalStyle />
      <Sidebar active={active} cfg={cfg} onSelect={navigate} />
      <div className="pb-content pb-batik-teal">
        <div className="pb-bgstack" aria-hidden="true">{Array.from({ length: 14 }, (_, n) => <i key={n} />)}</div>
        <MobileBar active={active} cfg={cfg} onSelect={navigate} />
        <div className="pb-crumb"><span>{cfg.leagueShortName}</span><i>/</i><b>{NAV_LINKS.find((l) => l.id === active).label}</b></div>
        <Ticker games={cfg.schedule} />
        <main key={shown} className="pb-view flex-1" id="main">
          {shown === "home" && <Hero cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "standings" && <Standings cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "franchises" && <Franchises cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "players" && <Players cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "schedule" && <Schedule cfg={cfg} />}
          {shown === "bracket" && <Bracket cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "records" && <Records cfg={cfg} />}
          {shown === "stats" && <StatLeaders cfg={cfg} onSelectTeam={setSelectedTeamId} />}
          {shown === "staff" && <Staff cfg={cfg} onCopy={notify} />}
        </main>
        <Footer cfg={cfg} />
      </div>
      {swipe && (
        <div key={swipe.n} className="pb-swipe" aria-hidden="true">
          <i className="s1" /><i className="s2" /><i className="s3" />
          <b><em>{LEAGUE_CONFIG.leagueShortName} · {LEAGUE_CONFIG.seasonLabel}</em><strong>{swipe.label}</strong><u /></b>
        </div>
      )}
      {selectedTeam && (
        <TeamModal
          team={selectedTeam}
          leagueRank={ranks.league[selectedTeam.id]}
          groupRank={ranks.group[selectedTeam.id]}
          onClose={() => setSelectedTeamId(null)}
        />
      )}
      <Toast toast={toast} />
    </div>
  );
}

export default function PracticalBasketballLeagueHub() {
  return (
    <ErrorBoundary>
      <PracticalBasketballLeagueHubInner />
    </ErrorBoundary>
  );
}
