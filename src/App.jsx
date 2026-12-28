import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  Menu, X, Trophy, Users, Clock, ChevronDown, ChevronRight,
  Copy, Check, ExternalLink, Crown, Flag, Palette, Mic, Globe, ArrowUp, ArrowDown,
  ArrowUpDown, MapPin, MessageCircle, Target, Activity, Tv, ArrowUpRight, Briefcase, Lock,
} from "lucide-react";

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
 * STAFF      Daftar staff. department: Staff | Helpers | Referees | Media & GFX | Streamers.
 *
 * Tips: jaga koma dan tanda kutip tetap rapi. Kalau situs kosong/error setelah edit, cek koma yang hilang.
 * ========================================================================== */
const HARDCODED_DATA = {
  /* ------------------------------------------------------------------ TEAMS */
  teams: [
    // ---- Wilayah Barat ("W")
    { id: "fajar",       name: "Team Fajar",             abbreviation: "FJR", group: "W", primaryColor: "#c8202b", wins: 2, losses: 0, streak: "W2", pointsFor: 221, pointsAgainst: 123,
      roster: [{ username: "SenaLonzo", position: "PG", gp: 1, ppg: 21.0, rpg: 4.0, apg: 13.0, spg: 4.0, bpg: 0.0 }, { username: "sabersus", position: "PG", gp: 1, ppg: 6.0, rpg: 2.0, apg: 2.0, spg: 1.0, bpg: 0.0 }, { username: "Aldrian26", position: "SG", gp: 1, ppg: 54.0, rpg: 1.0, apg: 8.0, spg: 3.0, bpg: 0.0 }, { username: "tzuizm", position: "SF", gp: 1, ppg: 21.0, rpg: 8.0, apg: 9.0, spg: 2.0, bpg: 4.0 }, { username: "fajarskynet20", position: "PF/C", gp: 1, ppg: 10.0, rpg: 5.0, apg: 8.0, spg: 0.0, bpg: 5.0 }, { username: "ABordPlayz", position: "SG", gp: 0 }, { username: "IcyM14", position: "SF", gp: 0 }] },
    { id: "sempakijo",   name: "Team Sempak Ijo",        abbreviation: "SIJ", group: "W", primaryColor: "#15803d", wins: 2, losses: 0, streak: "W2", pointsFor: 249, pointsAgainst: 193,
      roster: [{ username: "Enzopesona", position: "PG", gp: 2, ppg: 28.0, rpg: 2.5, apg: 17.0, spg: 9.0, bpg: 0.0 }, { username: "r1z4an_2", position: "SG", gp: 2, ppg: 25.0, rpg: 1.5, apg: 7.0, spg: 0.5, bpg: 0.0 }, { username: "redx95", position: "SG", gp: 2, ppg: 53.5, rpg: 1.0, apg: 7.0, spg: 2.5, bpg: 0.0 }, { username: "UCANTGUARDMEEEEOP", position: "SF", gp: 2, ppg: 7.0, rpg: 0.5, apg: 1.0, spg: 0.0, bpg: 0.0 }, { username: "AbdienSa", position: "C", gp: 2, ppg: 14.0, rpg: 6.0, apg: 2.5, spg: 0.5, bpg: 0.0 }] },
    { id: "noel",        name: "Team Noel",              abbreviation: "NOL", group: "W", primaryColor: "#1d4ed8", wins: 1, losses: 1, streak: "L1", pointsFor: 194, pointsAgainst: 187,
      roster: [{ username: "RoxxyDear", position: "PG", gp: 2, ppg: 45.0, rpg: 0.0, apg: 5.0, spg: 4.5, bpg: 0.0 }, { username: "Ryodivaio2011", position: "PG", gp: 1, ppg: 23.0, rpg: 0.0, apg: 9.0, spg: 1.0, bpg: 0.0 }, { username: "AlolsTrancl", position: "SG", gp: 0 }, { username: "BOY_INDOJATENG", position: "SF", gp: 1, ppg: 4.0, rpg: 2.0, apg: 5.0, spg: 0.0, bpg: 0.0 }, { username: "NoellAlt", position: "PF/SF", gp: 1, ppg: 19.0, rpg: 0.0, apg: 8.0, spg: 0.0, bpg: 1.0 }, { username: "AkhtarG4yRusydi", gp: 1, ppg: 5.0, rpg: 3.0, apg: 0.0, spg: 0.0, bpg: 0.0 }, { username: "FamousSb", position: "PF", gp: 1, ppg: 15.0, rpg: 3.0, apg: 4.0, spg: 0.0, bpg: 0.0 }, { username: "Swinglye1", position: "PG", gp: 1, ppg: 11.0, rpg: 1.0, apg: 5.0, spg: 0.0, bpg: 0.0 }] },
    { id: "tzy27",       name: "Team tzy_27",            abbreviation: "TZY", group: "W", primaryColor: "#7c3aed", wins: 0, losses: 0, streak: "W0", pointsFor: 0, pointsAgainst: 0 },
    { id: "lazhardi",    name: "Team Lazhardi",          abbreviation: "LZH", group: "W", primaryColor: "#0e7490", wins: 0, losses: 2, streak: "L2", pointsFor: 152, pointsAgainst: 175,
      roster: [{ username: "Dashuciha0987", position: "PG", gp: 1, ppg: 12.0, rpg: 0.0, apg: 9.0, spg: 0.0, bpg: 0.0 }, { username: "OnivleM", position: "SG", gp: 1, ppg: 46.0, rpg: 5.0, apg: 4.0, spg: 0.0, bpg: 0.0 }, { username: "vtullas", position: "SF", gp: 1, ppg: 5.0, rpg: 0.0, apg: 5.0, spg: 0.0, bpg: 0.0 }, { username: "minimalsangar12", position: "PF", gp: 1, ppg: 18.0, rpg: 2.0, apg: 4.0, spg: 0.0, bpg: 1.0 }, { username: "lazhardi", position: "PF", gp: 1, ppg: 6.0, rpg: 8.0, apg: 3.0, spg: 1.0, bpg: 2.0 }] },
    { id: "valorax",     name: "Team Valorax",           abbreviation: "VLX", group: "W", primaryColor: "#b45309", wins: 0, losses: 2, streak: "L2", pointsFor: 172, pointsAgainst: 237,
      roster: [{ username: "wolfykiller123", position: "PG/SG", gp: 1, ppg: 26.0, rpg: 1.0, apg: 3.0, spg: 0.0, bpg: 0.0 }, { username: "Robloxiand7j3e5a7m", position: "SG/PF", gp: 1, ppg: 37.0, rpg: 2.0, apg: 4.0, spg: 0.0, bpg: 0.0 }, { username: "PanciGosong232", position: "SF", gp: 1, ppg: 13.0, rpg: 1.0, apg: 11.0, spg: 0.0, bpg: 2.0 }, { username: "Valoraxk", position: "PF", gp: 1, ppg: 29.0, rpg: 4.0, apg: 8.0, spg: 0.0, bpg: 1.0 }, { username: "meruemoes", position: "C", gp: 1, ppg: 7.0, rpg: 9.0, apg: 6.0, spg: 1.0, bpg: 0.0 }, { username: "lutfimaulana2204", position: "PG", gp: 0 }, { username: "bdaconhrairr", position: "SF", gp: 0 }] },
    { id: "erpangaming", name: "Team Erpangamingpro",    abbreviation: "EPG", group: "W", primaryColor: "#be185d", wins: 1, losses: 1, streak: "W1", pointsFor: 125, pointsAgainst: 198,
      roster: [{ username: "yantomom", position: "SG", gp: 1, ppg: 3.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 0.0 }, { username: "S0meR4ndomGuyisHere", position: "SG", gp: 1, ppg: 20.0, rpg: 4.0, apg: 8.0, spg: 2.0, bpg: 0.0 }, { username: "beglan00", position: "SF", gp: 1, ppg: 0.0, rpg: 1.0, apg: 1.0, spg: 0.0, bpg: 0.0 }, { username: "12345Detroi", position: "PF", gp: 1, ppg: 14.0, rpg: 1.0, apg: 4.0, spg: 0.0, bpg: 1.0 }, { username: "erpangamingpro", position: "C", gp: 1, ppg: 13.0, rpg: 1.0, apg: 1.0, spg: 0.0, bpg: 0.0 }] },
    // ---- Wilayah Timur ("E")
    { id: "aokijimera",  name: "Team Aokijimera",        abbreviation: "AOK", group: "E", primaryColor: "#ea580c", wins: 2, losses: 0, streak: "W2", pointsFor: 125, pointsAgainst: 96 },
    { id: "indogali",    name: "Team Indog_ali",         abbreviation: "IND", group: "E", primaryColor: "#0369a1", wins: 1, losses: 0, streak: "W1", pointsFor: 0, pointsAgainst: 0 },
    { id: "camertom",    name: "Team Camertomthebottom", abbreviation: "CTB", group: "E", primaryColor: "#4d7c0f", wins: 0, losses: 0, streak: "W0", pointsFor: 0, pointsAgainst: 0 },
    { id: "privet",      name: "Team Privet",            abbreviation: "PRV", group: "E", primaryColor: "#6d28d9", wins: 0, losses: 1, streak: "L1", pointsFor: 0, pointsAgainst: 0 },
    { id: "bobaenaks",   name: "Team Boba Enaks",        abbreviation: "BBE", group: "E", primaryColor: "#a16207", wins: 1, losses: 0, streak: "W1", pointsFor: 56, pointsAgainst: 35,
      roster: [{ username: "minimalsangar12", position: "PG", gp: 1, ppg: 13.0, rpg: 3.0, apg: 6.0, spg: 0.0, bpg: 0.0 }, { username: "WONGIRENGJEMBUTEN205", position: "SG", gp: 1, ppg: 30.0, rpg: 1.0, apg: 3.0, spg: 1.0, bpg: 0.0 }, { username: "Putraww32", position: "SF", gp: 1, ppg: 6.0, rpg: 0.0, apg: 0.0, spg: 0.0, bpg: 0.0 }, { username: "keiymk7", position: "PF", gp: 1, ppg: 0.0, rpg: 1.0, apg: 4.0, spg: 0.0, bpg: 0.0 }, { username: "Slender_pro27", position: "C", gp: 1, ppg: 10.0, rpg: 8.0, apg: 2.0, spg: 0.0, bpg: 2.0 }] },
    { id: "realyano",    name: "Team realyanokoji123",   abbreviation: "RYK", group: "E", primaryColor: "#0f766e", wins: 0, losses: 1, streak: "L1", pointsFor: 0, pointsAgainst: 0 },
    { id: "markush",     name: "Team Markush",           abbreviation: "MKS", group: "E", primaryColor: "#9f1239", wins: 0, losses: 2, streak: "L2", pointsFor: 131, pointsAgainst: 181,
      roster: [{ username: "AJLN7", position: "PG", gp: 1, ppg: 19.0, rpg: 1.0, apg: 3.0, spg: 1.0, bpg: 0.0 }, { username: "afraidofgoinginsane", position: "SG", gp: 1, ppg: 12.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 0.0 }, { username: "Marvello1703", position: "PF", gp: 1, ppg: 0.0, rpg: 0.0, apg: 2.0, spg: 0.0, bpg: 0.0 }, { username: "PENY0LIHANDAL", position: "C", gp: 1, ppg: 4.0, rpg: 2.0, apg: 2.0, spg: 0.0, bpg: 0.0 }] },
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

    // Contoh / example (hapus tanda // untuk memakai):
    // { id: "g1", status: "upcoming", date: "2026-12-27", time: "20:00", tz: "WIB", home: "fajar", away: "noel",
    //   court: "Main Court", server: "Singapore", featured: "Opening night", stream: { status: "none" } },
    // Game selesai / finished game (homeQ & awayQ = skor per kuarter, boleh dihapus):
    // { id: "g2", status: "final", date: "2026-12-20", time: "20:00", tz: "WIB", home: "aokijimera", away: "markush",
    //   homeScore: 52, awayScore: 44, homeQ: [14, 12, 13, 13], awayQ: [10, 11, 12, 11],
    //   court: "Main Court", server: "Singapore", mvp: "NamaPemain", mvpLine: "20 PTS · 6 REB", stream: { status: "vod", url: "https://..." } },
    // Forfeit: homeScore 20, awayScore 0 (pemenang = skor lebih tinggi), forfeit: true, note: "alasan". UI menampilkan FFW / FFL.
    // court, server, homeQ, awayQ, mvp, mvpLine semuanya opsional.
    // status "live": tambahkan quarter: "Q3", clock: "04:12", homeScore, awayScore.
    // stream: { status: "none" } | { status: "live", url } | { status: "scheduled", url, channel: "PBIL TV" } | { status: "vod", url }
  ],

  /* ----------------------------------------------------------- STAT LEADERS */
  statLeaders: {
    // Dihitung dari box score yang sudah ada (semua game dengan box score). 3P% hanya pemain dengan minimal 3 percobaan.
    "PPG": [
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 54.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 2, value: 53.5 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 46.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 45.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 37.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 1, value: 30.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 29.0 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 28.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 26.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 25.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 23.0 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 21.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 21.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 1, value: 20.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 19.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 19.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 15.5 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 15.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 1, value: 14.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 2, value: 14.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 13.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 1, value: 13.0 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 12.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 12.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 11.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 1, value: 10.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 10.0 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 2, value: 7.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 7.0 },
      { username: "Putraww32", position: "SF", teamId: "bobaenaks", gp: 1, value: 6.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 6.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 6.0 },
      { username: "AkhtarG4yRusydi", teamId: "noel", gp: 1, value: 5.0 },
      { username: "vtullas", position: "SF", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 4.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 4.0 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 1, value: 3.0 },
    ],
    "APG": [
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 17.0 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 13.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 11.0 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 9.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 9.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 9.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 8.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 1, value: 8.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 8.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 7.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 2, value: 7.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 6.0 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 5.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 5.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 5.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 5.0 },
      { username: "vtullas", position: "SF", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 1, value: 4.0 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 4.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 4.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 4.0 },
      { username: "keiymk7", position: "PF", teamId: "bobaenaks", gp: 1, value: 4.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 3.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 1, value: 3.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 3.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 3.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 2, value: 2.5 },
      { username: "Marvello1703", position: "PF", teamId: "markush", gp: 1, value: 2.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 2.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 1, value: 2.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 2.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "yantomom", position: "SG", teamId: "erpangaming", gp: 1, value: 2.0 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 2, value: 1.0 },
      { username: "beglan00", position: "SF", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 1, value: 1.0 },
    ],
    "RPG": [
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 9.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 1, value: 8.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 8.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 8.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 2, value: 6.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 5.0 },
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 5.0 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 1, value: 4.0 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 4.0 },
      { username: "AkhtarG4yRusydi", teamId: "noel", gp: 1, value: 3.0 },
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 3.0 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 2.5 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 2.5 },
      { username: "BOY_INDOJATENG", position: "SF", teamId: "noel", gp: 1, value: 2.0 },
      { username: "PENY0LIHANDAL", position: "C", teamId: "markush", gp: 1, value: 2.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 2.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 1.5 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 1.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 1.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 1.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 1, value: 1.0 },
      { username: "beglan00", position: "SF", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "erpangamingpro", position: "C", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "keiymk7", position: "PF", teamId: "bobaenaks", gp: 1, value: 1.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 2, value: 1.0 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 2, value: 0.5 },
    ],
    "SPG": [
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 9.0 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 4.5 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 3.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 2, value: 2.5 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 1, value: 2.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 2.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 1.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 1.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 1, value: 1.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 1.0 },
      { username: "meruemoes", position: "C", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 1.0 },
      { username: "AbdienSa", position: "C", teamId: "sempakijo", gp: 2, value: 0.5 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 0.5 },
    ],
    "BPG": [
      { username: "fajarskynet20", position: "PF/C", teamId: "fajar", gp: 1, value: 5.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 4.0 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 2.0 },
      { username: "Slender_pro27", position: "C", teamId: "bobaenaks", gp: 1, value: 2.0 },
      { username: "lazhardi", position: "PF", teamId: "lazhardi", gp: 1, value: 2.0 },
      { username: "12345Detroi", position: "PF", teamId: "erpangaming", gp: 1, value: 1.0 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 1.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 1.0 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 0.5 },
    ],
    "3P%": [
      { username: "FamousSb", position: "PF", teamId: "noel", gp: 1, value: 100.0 },
      { username: "afraidofgoinginsane", position: "SG", teamId: "markush", gp: 1, value: 100.0 },
      { username: "tzuizm", position: "SF", teamId: "fajar", gp: 1, value: 100.0 },
      { username: "redx95", position: "SG", teamId: "sempakijo", gp: 2, value: 89.7 },
      { username: "wolfykiller123", position: "PG/SG", teamId: "valorax", gp: 1, value: 88.9 },
      { username: "RoxxyDear", position: "PG", teamId: "noel", gp: 2, value: 88.2 },
      { username: "NoellAlt", position: "PF/SF", teamId: "noel", gp: 1, value: 83.3 },
      { username: "Aldrian26", position: "SG", teamId: "fajar", gp: 1, value: 80.0 },
      { username: "OnivleM", position: "SG", teamId: "lazhardi", gp: 1, value: 80.0 },
      { username: "Ryodivaio2011", position: "PG", teamId: "noel", gp: 1, value: 80.0 },
      { username: "Robloxiand7j3e5a7m", position: "SG/PF", teamId: "valorax", gp: 1, value: 78.6 },
      { username: "SenaLonzo", position: "PG", teamId: "fajar", gp: 1, value: 77.8 },
      { username: "Swinglye1", position: "PG", teamId: "noel", gp: 1, value: 75.0 },
      { username: "Valoraxk", position: "PF", teamId: "valorax", gp: 1, value: 75.0 },
      { username: "WONGIRENGJEMBUTEN205", position: "SG", teamId: "bobaenaks", gp: 1, value: 72.7 },
      { username: "minimalsangar12", position: "PF/PG", teamId: "bobaenaks", gp: 2, value: 70.0 },
      { username: "Dashuciha0987", position: "PG", teamId: "lazhardi", gp: 1, value: 66.7 },
      { username: "UCANTGUARDMEEEEOP", position: "SF", teamId: "sempakijo", gp: 2, value: 66.7 },
      { username: "sabersus", position: "PG", teamId: "fajar", gp: 1, value: 66.7 },
      { username: "Enzopesona", position: "PG", teamId: "sempakijo", gp: 2, value: 63.0 },
      { username: "AJLN7", position: "PG", teamId: "markush", gp: 1, value: 60.0 },
      { username: "r1z4an_2", position: "SG", teamId: "sempakijo", gp: 2, value: 57.7 },
      { username: "S0meR4ndomGuyisHere", position: "SG", teamId: "erpangaming", gp: 1, value: 46.2 },
      { username: "PanciGosong232", position: "SF", teamId: "valorax", gp: 1, value: 33.3 },
    ],

  },

  /* ------------------------------------------------------------------ STAFF */
  staff: [
    // displayName, discordTag, bio opsional. Kalau discordTag diisi, tombol copy Discord muncul.
    { id: "st1", robloxUsername: "Second", role: "Staff", department: "Staff", region: "WIB · UTC+7" },
    { id: "st2", robloxUsername: "icy", role: "Staff", department: "Staff", region: "WIB · UTC+7" },
    { id: "st3", robloxUsername: "tzu", role: "Staff", department: "Staff", region: "WIB · UTC+7" },
    { id: "st4", robloxUsername: "joko", role: "Helper", department: "Helpers", region: "WIB · UTC+7" },
    { id: "st5", robloxUsername: "privet", role: "Helper", department: "Helpers", region: "WIB · UTC+7" },
    { id: "st6", robloxUsername: "darel", role: "Helper", department: "Helpers", region: "WIB · UTC+7" },
    { id: "st7", robloxUsername: "ell", role: "Helper", department: "Helpers", region: "WIB · UTC+7" },
    { id: "st8", robloxUsername: "Arcnova", role: "Helper", department: "Helpers", region: "WIB · UTC+7" },
  ],
};

// PBIL logo (PNG, base64). Untuk ganti logo: ganti isi string ini dengan data base64 PNG baru.
const LOGO_SRC =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAAAZyElEQVR42u2de7BlZXnmf++31j6HBgJoLGJSGTPRZJL0TCpRk1KMk9Z4STfdtq24O+rURE2iZRkTx6lxpsZcDqdCJiUmBCXJaJREEi8pNw19bt3NRendXkCwUVBQQBAUBJqLNH0/e6/vzR9r7e7DAaGbPmfvdXl+Vae6/6Dos9f+vmc933v7QAghhBBCCCGEEEIIIYQQQgghhBBCCCGEEEIIUUGsLL+Il+h3ESNflK6n0DABEOJxL4R2O7BrV75GTz/dWbnSmZx0iUTNBMDBWP/Gn+TAQ32SRF9s00hT58d/fC/f/GbGySc73e2ZYf6Ua2bVqmShMEgUKigAPjERbHIy+roN7yRm5xF9N0air6Zpr3zfSwh7wRyzR4HdeHyI6PeQpD+AeD+0HiDt38nd2S7bObv/SUWh04kShCoIQP47mEH0tes/SkjfwfwhsIC+v6atRjvyp1m+PO2wQECMEOM+QriPEL5NjN/Cwo2Y3cKh1i12ZWf3Y9ZWu52wa5fR7WYSg7IfAdzhZS9LOPnUabA19Hs9sFRfUaNcgD92WQBmjnuhBgRCOCIQIeTCkMUM417Mvg58FeNLnDh+jXU6ex8XU5AzKGkW4PBR4E3PIu7t4raSrJ9hpuOA4HHC4B4LcQiYhVwQEggGWQbOXZjtIITtpP55m5q68zHOYOVKt8nJKAEo0zd7WARe/4vEfpfopxOziFnQuhfHIAoJIRhJki/xrL+bNOkSWp/FTpqzqYseWegKrNPJJABl+Sbb7cQ6nczXvfYVxLiFLKbF76mUpTg2UXDP3/AhJEfEIH6PQIe01bHpTV9puhCUclP5qlWpdbt9X7P+7QT7R3o9HQXEUoiBEUIgSSH2M0KyjZQLmJq63PJoQuOEoLRv1cMicOb6vyRJ3s/8fB9QUFAsxXEhA1LSNN/20CXYBTY7tWlwFG1KXYGVvRLMOp3M167/NIQ30Z/vKzMgljDrkAGBNLUiBXkl8Lc2N7Vl4XFUAjBKEZiYMLbffCInHboCsxfrOCCWQQhiUZFYBJvDp8n8T+yyqTsHa7CuGYNQhaYQ63b2Mp60iX4nSZIc/sKEWJoCpDyV2O9n9PsR482kfNlfs+HdBm6Tk9Hb7Vq+dCoRWT+cGVi74YV4/BxZdkpxllN6UCzP0SCEhDSFmH2OZOw9NrPpJm+3k7oVElViA1mnk/mqVanNbd6Jx98nSYugrSq6xLI4ggR359ChDAuvIPZ3+Nr1b7dOJzNwn5gIcgCjdAJnrn8fIZzL/LziAWIIbsASkhSMD0H2fpud3V+XAGHlimuOHAde+3eY/SHz831MmQGxvCqAExkbS4jxGhJ/s83MfHeQqpYAjGJQxMqVxnVfm8ZsDf2+agTEMHSgT6uV4nyH1F9r09M3V90JhEqOi8oHQGSE+LvE+E2SJC1yukIsZ2wgpd/r4/HnyOxKX7fujEF8SgIwzO9hcjIyMWE2O/sgJGfh3EdQelAMZfWlZFlGjD+JJ3O+5jWvsm63X1URqHSDzYKg4MvBtpD1x9Q4JIZWPBRCIEn2EOJZNjNzRRWPA5XfKId7Blav/z2ScCE9ZQbE0EVgN9irbW7ztVUTgcrnM63b7Xu7ndi26X8i+jmMjSdAX6tTDKWCMMZIjKfi8WJfveF51ulkVaoTqEdBQ6cTvd1ObOvUnxH7n8ojtS4REMMRgSzLwP4Dll3sq1efUqV7LqxWc+QnJozbv7yCh064HLOX0NdIMTHEFOHYWEoWL7Kt02+tylEg1O02GfvkFfsIcSPGHSSpMgNieCnCXq9PEt7ia9a/0zqdrAoNRLWLlh/ODKxf/3wyPk8/nlr0DahxSAxj2IgTwj7SsTNsZtNNgzmXEoDRZAZeh3ExMRsIgNKDYvl7B9I0wf3LnHzCy4GszB2EtXwrDgozbNv0pcD7aLV0FBDD6yTMsj5J8hL2z7/XOp2MdjsoBjCq9ODW6fPweAHjYwkoMyCGQkKvF4nx/b527c/T6cSypgbrfS4u0oOcOP5eYjZH2kolAmIoR2t3J0lOIbNzyjxAJNT+nvmVK51OJ9JK3oL7jSSpGofEcI4CvV7E7HW+bsMZNjlZShdQ+8j44cahzZsfwtI3YHav5goKhnXXoVmLLDtbWYCypAdXr1tFCNvIMjUOieH0CySJYZxpW2a2la1AqDG58cNzBbfNdnHeRZoGuQAxlNoAM8N5LwArV7qOAKNOD26d/mfc/4JxNQ6JoaQFHbPf8jWv/42yxQKaVx3X7Wbebie2ZfrPyfr/osYhMZRjgIUU+m8H4OabTTGAMjQO7dx5Alm4DLOX0teNQ2JZS4QNs4cZO/mXbfrffuDuZmYuBzDKxqHZ2f20+B3w24vyTcUExHLVBWQk6TPJ9m0EYOPGIAdQmhHjr/sViFeRZafh0cHUOCSWmowkCcBXOGn8pWXpD2j0Qj9y49ClN2C8BQvxcEeXECxxeXCWGVl8Pvt6/6m42ipIAMrSMzA7NYP7/yId01FALF+nYCsdx3uvAWDVKglAaZxAu53Ytpnz8Xh+PldQmQGxPJcMYelvA9DtZooBlO3GIYC9By8hhPW6cUgsU1HQo3jyX+zyqe872ChjAXIACzMDnU7eOJQdehsxfn1kNw65ewV+YvGTkRdT9Yu/R8VQnmSZxegk4RRSewHAqGcF6O32WBGIxQinh33Dhjcw7ztIkp8iyyI2pMyAGSRJ+Z2ZmR1+arbA3saY/wyEM39ucppHnltGCCn9/ouAKXbtMh0BypoeXLfhpUS/jKx/wrI3DuX944bZDYTwf3Ev73cTLDCf/RipOYQTib1n4fZThOQ5ePwl4GdJknFihCzLxUBCcKQqME0DcAVbpn97YV2KBKCMcwXXrv9dsIvo9ZZ3EQ8WhvE5m5t+ZWWf2+rV44z92PPIDq7CbQMxvowkHaPXA3x4TqrscQD8fhJ+yebmfjjKOIAE4GhE4MwNEwQ7m9788gUFjwhAlxPHX1GZh7TQwna70fIYwJGPte51LyDL3oXHt2EhkDX+rgYvyoIjKS+22dnrRjk5WDGAo6kR6HQmfc36/0ir9Vbm5/uYpctZNFrl++bzG3EmjFXbA91uZrOXXg/8ga/b8Ali/BCt1gsKN5U0uCw4kqSBLPt54LpRNgcpC8BRzBWcmAicPP4u+tkOUo0Ue6psijEZrdvtG7hPTIS80GrzF4nzL8f5F1pjSaOfoVkkGBjPeZyLkgCUtHGo0zmAp28EblPj0LGNZDtSaLXtUdsy9RbM/44xTWnG+TkATj9ddQBlX8Tebid22aX34nYWxkOEYBKBY6y2hODtdsLs1HuIPk3aaqabcjeiA+FZA5cpAahK49DWqW8Q/a2YqXHoadRZsHKlG0SS+A5ivIskCbh78+IAEfCf8Re+sKVKwMqNFJuZJdr/LM6ycgFPx03NzNyPJe8pCoq8YTEAwx2cZ/Lc546P8jpxCcDTFYHLpj+M+3lqHDqO5qstm6fwbIa0FRp5FDBvsZsx1A1IJecK8uu/+j5itjm/cUjDRY+JwXTc0DoHj71GFghFP5VWdpoEoKqNQ5NnOy17GzF+bWSNQ1U+CkxMBJvbfC1wFUlijXp+7oAl9ObHRlmUJwE4noDWxNlmU1OPEFpvALtHNw4dI4MCGEsuJO8talZlaiDhhPGTAZiYkAOobEBr7pI78Pg7mO0rFrIyAxxdkRUA863LyOJdhBAa9ewcI4mmI0At0oMzXwJ/Z5HWUk/8UR6lvN1O7MrObsy2kaYAOkZJACqaGdgy80ngz/IqNy3kY+ofSGyOGJu2Jp0scwlAnRqHtkyfg8cL8yo3ZQaO5hhg4CSnfYEY7yuyAd6U7c8h9gAwOSkBqE3j0N5nvBuyq9Q4dJTHAAg2ddEjJGEHSdKMY0A+XsZJ0ygHULfGoe5FBwm8CeKtahw6CgbjsSNfwaw5qwUOwqH9C+YESADqVeqangVqHHpKBt1wwW4qRog1ZFaA7SNN98kB1PfGoW8Swn8nhAxT49BTpgNt7FvEuIcQat4f4J47Hd/HI48clADUOTMwu3krzv/QjUNHwZ5du7BwX7E5vMbBv/yzJckDdLvzoxwMKgEYRmZg6/TfQ/xrxsYTPCoo+KPYvv0QCQ+M9qqMoXUEgrPLII7yjkAJwDAyA+12wq9N/x9itonWWIIah54oE2Bm5nh4sPbVlGZOCODZfQC02yYBqH3jkDsnjf8+0XcqPfgETEwUm8APNGhx3AFoJmBjGoc6nd2M2Rtwv1uNQzxxY5Azf/gtWd8YYMiNf/J9QDMBG5UenJq6k8TbGHvVOMTj5wPA+OG5efV9IwQ8c/p2z6LPLgFoRHpwZuYaSN5BkqpxaMCgFDaEFdS+BzCA+27cbi8+uwSgeY1Dmz+D8ScLGocaKwLF1Vgxn4vnz8wn5tZ0NoB7LgCW3M4p6S5GfDegBGCU6cG5qf+Hx4/TaqXgWeNvalvVPoks/vRhSajtpSAB8JsHo9JRIRDNbRzK5t9NjJ8jHRvDY7OPAisOPQf3Z9faARz+ZP71x/RBSAAa2ji0bdshEv9vwM2kqYH1G9gMlNf+J/xn0mQcj7HGApCQZU5IrgdGmgGQAJSpcShkZ+E8grOCpjYDub8YM4pLV+p7Nbj7LnoHbhz1rUASgDJlBmZnv00W/wBwX7UqbeIzAF5FVuOpQO6RkEAIV9vllz/sEEZd9CwBKEtQcGIi2NapTfTtf3P66a2mfHZvtxMH45RTfo3oK4mZ13ZdmjnBoO/XlOH8D5Bq+5XoOABml22+upG9AH17M2mSMD+fYVbXeQApWb/PWOsKALrdqKGg4rEbYWIiNCj/H+h0oq9b9yw8bqTfp8Y3BOX2n3AjK9IbBrUPEgDxOCfQmA/bbudNsW6/R5r+BDFmNY7+5/l/i3PW6WS026EclkSIUb791659BpE/wvte3BRMbdN/MevTCtPlOpMIwWgGgVq32/eYvJ8Qfppejc/+7hlpGoAvMTW1s5h9kOliENHMt//ERL75169/PsYf0e/F2t8ObMHA/tXMnI0bQ6mKEoUY6i1A7rBxY4s9B67C7Az6/Vjv4F8IwN30V/yyXdnZ7ZRn6FlaguYokxA1iLPPDnQ6znw8lxUrXsL8PIyPJzUe/pGQptDvf8S2dXZ7u51Yp5PJAYhmO4EX/carDk/9qfPwD4BnnNaC077Itk/tGXX7b6kEwPMLIH5RAzGaeBIo7sSrP2YrVnyfgwdx93zwadkaE0e0+UPx718CrCGflJtobzSELEsaUdvl7vR6v8mJJ15NLgBRAlC8/c0sc/dVwFU6joia8gCw0swelAN4AhdgZtHd54Az5QIEdYr+52n2a4EzrKRTjtOSCNAHgNXFA5MTENQkzmHArWbmA8dbtl8yjDY6YlnhAnYAW4rfRxdmiNoM/gJ2lDnjVqbii3OAnhyAoC61//mR9toFRwIJwBO4gFi4gK/IBYganf8BbgVuWXAkkAA8hV06r3h4cgGi6gLgwA4zO1Sc/yUARxkLmJYLEBVnEMzeXvaK2zI2YPyVYgGCakf/A/DgAgHIJABHHwu4FpiRCxAVZbBmP29m9xdr2iUAx8YH5AJEhe0/wMVVaLgL5eqaeIwLuFguQFDN6r87gLkyp/+qMBHoXOCQphaJip3/ATaZ2f4yR/9LKwALXMDXyTsFTS5AVMj+7wc+Xubcf5VmAn5QLkBQneCfATNmduug0U0CcHwu4GvAJrkAQTVq/zPg/CpGLOUChDi+t38ALjGza6ry9i+1ACyKBUzJBQjK3fZ7EJisas6yxENV3ch7BFQXIChx6u9CM7upiPzHqvUsl1kABlODNgGvL1yApgaJsmx+Ax4CfhX4QW5eqyMAVTpXnysXIEpq///UzO4BQpU2fyUEYNG8AHUKCkoU+EuAy4F/LEbcx6qOLarKMeBFwBeKB6+sgBj1wI8fAmcA36ma9a/UEWCRC1CnoChLy+8fm9ltVbT+Vb4d+FzyWWuKBYhRMBhd/zdm9umyTvut5d2AC44CFwNnKSMgRrD50+Lcv6bYP7HsDT91cwCQVwcqIyAYctAvBW4E3locAyq9+SsnAIoFiBFH/L8LvMbM7i2Cfl6X6SVUNBYgFyCGtfnvBNaa2feqVu1XKwGQCxAjCPh9F3i1mX2r6kG/OjkAZQTEMM78O4FXmdltddv8lRWARS5AswMFS1zkM7D9lxSb//Y6bn5qUk33ATQvQCxtX38C/KWZnWVmP6zr5q+0ACyaF6CpQYLjrOwbvPXvBd5oZn/q7qFYY1ndrzCu5rd2pDDoBcA1xZlN8QDB0yjugTyo/N46W/5aHQEWuIDryTsF5QLEsWx8is1/N/BOM1vfpM1PHd6W6hQUx2j144Ly8T7wUeCvzOwedw+DFwsNu8aoDi5A8wLEk238Qbp4sPk/C/xXM3t3sfkTM4tN2vzU5bw8sGzu/lKgW6MMhzi+TT/4WfjGnwXON7PuYO3Uoaa/0QKw6CgwB5ypTsFGb/q4ILAH+ay+zwKfNLOdg/XSNLtfdwEYuIDfBD5ffDa5gOa85Vkk+AeAq4HPAJea2UPa+DUWgEUuYCuwWi6glhdv+oJpvIu/2wPAICM0Z2Y3LXxBAK6NX28BGLiAVwOXLZjZLqqxuRdv9MHU3R/l5nrAXcWbfjvwReC2hef5pp/xGyUACyyeA9uAV1fUBXgVJ8w+jbVnx7AGe8Au4HbgG+RNOjuB75jZ/kVrIC02vd72DRSAxbGAoOpAqtB8cwDYA+wmv2jjHvLg3R3AfcCtxdt+z+K3efGWt+L/5XrbN1gAFsUCrgBeWSEXMDiyXA98pPi713DN7S/e6PuAh4FHyUds7yZv7Oo/2dtbG37pSGsubB8sBMAqdha+zcw+1uigQH6UC4uj/WbmTSnTlQA8/erArFhAVxTHgN+qWCxgvjjHhprGAn5U0G/w/Q2i9TrDSwCORwcsuvu5hQBYhTbGvJn1m9SUIlAvwDK5gCvJ00NV6hFQ6lJooS2RC8jIpwZVKegp6yskAEvoArZWzAU8WucsjZAAyAUcfZBMCAnAErmAqyviAvTmFxKAZXAB51dkg81raQoJwNK7gEuBr1Ygv/6olqaQACy9C+iRVweqRFuIJgnAIhdwXcldgOoAhBbacnzewgV8iHJH2/doaQoJwNKTubuR3yR0YwldwMD679fSFBKApT8GeOECDpJnBKykLkAxACEBWCZi4QI+C9xS4447ISQAT+IC9gF/U1IXcABVBAoJwLK7gH8lny9XFhdgC66pFkICMIRYwAUldAFKAwottCG5gM+QD54sUyygr6UpJADDcQF7gQ+XxAUMjgB7tTSFBGB4LuATwPeUERASgGa6gN3k98SXJRagOgAhAWBoE6jdgAuB+0viAg4pDSgkAMNxAbFwAfcD/3/ELmDwb+/T0hQSgOG7gI+TX0s16ht5dAQQEoARuIB7yIuDbMTHAAmAkACMyAVcQD6RZ9guwBdUASoNKCQAI3IBd5BfzDkqFxDRTEAhARi5C3h4hBkBHQGEBGCELuBu8rSgKRUnJADNdAEfGVEsIEMTgYQEoBSxgM+MIBbgC/49uQ8hARihCzifvChnmC7A9L0ICUA5XMC3yUeHDdMF9FE7sJAAlMYFfAg4OEQXcACNBRcSgNK4gBuASwoXkCkNKCQADXIBxZ/nAz0gGdLmlwAICUAZXIC7BzO7Dpgakgs4xJF2YCEkACUZzvEPy/zMfIEAqBRYSABKdKmoATuALwzBBegIICQAJbxUNAPOU5BOSACa6QICMAdcs8x1Aft1MYiQAJRSB6wH/O0yO4CeSoCFBKC8sYBp4IZldAH6ToQEoMSxgIMs76WiupdASAAo90UiFwPfWqaBIbvNrL/g3gIhJAAlu0jkwIJYgDapkAA00AV8GvgOeXlwVB+AkAA0ywXsI+8UZIlcwMJKQAqREUICUGIXcBFw5xLHAvbLCQgJQDVcwB7ym4UVCxASAJp7ndiDS+gC9OYXEoCKXSf28SV0AWoFFhKACo4Q371EY8MkAEICUDEXcBfwz0tUHqwjgJAAVHR46A9LcLW4EBKAEbiAOzm+i0QGorFHTkBIAKrpAi4kH+cVjvNeACEkABVzAWZm1wOXHufYMH0nQgJQYT5YvMWDHICQADRvhPhO8tFhT9cFPKIYgJAAVHuE+Ie1iYUEoLnDQ7cD3eL5ZqoDEBKAZg0PjeQDQ57OhlYloJAA1MAFbAGuPoYmIVtUByCEBKDiI8TP03ciJADNHSE+C9x8jNWBigEICUCNRoj/wzG2Cu/VoxMSAGo1Nuy2Y4gFKAgoJAA1Ghu2F/jYMbgAHQGEBIB6NQl9Arh3mS4SEUICUPJW4QeOwgUM3vz7lnDUuBASgJK4gI9xdANDdDW4kADU0AXcDXzqKFKC+k6EBKCmLuDD5JV+T+QCTA5ASADq7QJuAz75I1yALaoDUAxASABqOkK89wTPXhteSAAaMDbsRmDmSQaGqA5ASABqPjDkguKNHxa9/SNwUI9JSADq3Sq8A7hqkQsYxAX26UkJCUBzB4boCCAkAA1oFb4c+Oqi8mCTAAgJQP1JzGx+gQtgwUhwtQMLQb3zgVb8rHD3b7h79JwD7v7c4r+ROAs5gJq3Ch8APspjm4R0BBCiQS7gNHe/o3AB+939eXIAQg6gOS7gEY60Cu8F9qsyUIhmuIBQuICfcPcH3X23u58+cAh6QkIOoBlNQveTzw48WW9+IZrpAn7B3b/r7s+WAxByAM1yAZjZLcA/AS09FSGamRF4trufqicihBBCNM0J6CkIIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCCGEeAr+HXfww9VHBkr4AAAAAElFTkSuQmCC";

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
    Staff: "#E5B567",
    Referees: "#8EC5F5",
    "Media & GFX": "#E58FA3",
    Streamers: "#8FD3B0",
    Helpers: "#8EC5F5",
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
const SECTION_IDS = ["home", "standings", "bracket", "schedule", "stats", "staff"];
const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "standings", label: "Standings" },
  { id: "bracket", label: "Bracket" },
  { id: "schedule", label: "Schedule" },
  { id: "stats", label: "Stats" },
  { id: "staff", label: "Staff" },
];
// Team lookup by id. Built once from HARDCODED_DATA.teams.
const TEAMS_BY_ID = {};
HARDCODED_DATA.teams.forEach((t) => (TEAMS_BY_ID[t.id] = { roster: [], secondaryColor: "", motto: "", gm: "", owner: "", recruitment: "Open Tryouts", ...t }));
const posColor = (pos) => POS_COLORS[String(pos || "").split("/")[0]];
const POS_COLORS = { PG: "#38bdf8", SG: "#a78bfa", SF: "#34d399", PF: "#fbbf24", C: "#f87171" };
const DEPT_ICONS = { Staff: Crown, Referees: Flag, "Media & GFX": Palette, Streamers: Mic, Helpers: Users, "Franchise Owners": Briefcase };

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

function useActiveSection(ids, ready = true) {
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
  }, [ready]);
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
      /* Two surfaces: ink (dark) and chalk (light). Sections pick one by class, components read the tokens. */
      .pb-root, .pb-ink { --ink:#14171c; --bg:#14171c; --panel:#1c2027; --sunk:#181b21; --hover:#252a33; --line:#2f353f; --line2:#272c35; --line3:#444b57;
        --fg:#f2f1ed; --soft:#d6d5cf; --mute:#a9aaa8; --faint:#8d9097; --dim:#6a6f78; --good:#4fcf86; --bad:#ff7b7b;
        --accent:#e5484d; --accent-fg:#ffffff; --accent-line:rgba(229,72,77,.5); --accent-glow:rgba(229,72,77,.1); --accent2:#c99a45; --accent2-glow:rgba(201,154,69,.12); }
      .pb-chalk { --bg:#f3f1ec; --panel:#ffffff; --sunk:#ebe8e1; --hover:#f0ede6; --line:#d8d4ca; --line2:#e6e3da; --line3:#b4afa3;
        --fg:#15181d; --soft:#2b2f36; --mute:#4d535d; --faint:#5e646e; --dim:#8a8f98; --good:#12794a; --bad:#b3261e;
        --accent:#c8202b; --accent-fg:#ffffff; --accent-line:rgba(200,32,43,.45); --accent-glow:rgba(200,32,43,.07); --accent2:#8a5a17; --accent2-glow:rgba(138,90,23,.1); }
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
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-6 gap-y-2">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`pb-display border-b-[3px] pb-1 text-xl transition-colors ${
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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-[color:var(--line)] pb-6">
      <div className="min-w-0">
        <h2 className="pb-display text-5xl sm:text-6xl">{title}</h2>
        {subtitle && <p className="mt-3 max-w-xl text-base text-[color:var(--mute)]">{subtitle}</p>}
      </div>
      {right && <div className="flex flex-col gap-4 sm:items-end">{right}</div>}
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
function MobileDrawer({ active, onClose, cfg }) {
  const ref = useRef(null);
  useModalBehavior(ref, onClose);
  return (
    <div className="fixed inset-0 z-[60] md:hidden">
      <div className="pb-fade absolute inset-0 bg-black/70" onClick={onClose} aria-hidden="true" />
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
          <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-display flex items-center justify-center gap-2 pb-accent-bg px-5 py-3 text-lg font-extrabold tracking-tight hover:brightness-110">
            <MessageCircle size={18} aria-hidden="true" /> Join Discord
          </a>
        </div>
      </div>
    </div>
  );
}

function Navbar({ active, cfg }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[color:var(--line)] bg-[color:var(--bg)]">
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
            <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-cut pb-display hidden items-center gap-2 pb-accent-bg px-5 py-2 text-base font-extrabold tracking-tight hover:brightness-110 sm:inline-flex">
              <MessageCircle size={16} aria-hidden="true" /> Join Discord
            </a>
            <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid h-10 w-10 place-items-center border border-[color:var(--line)] text-[color:var(--soft)] hover:bg-[color:var(--hover)] md:hidden">
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>
      {open && <MobileDrawer active={active} cfg={cfg} onClose={() => setOpen(false)} />}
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
      <p className="pb-display text-3xl">{t.abbreviation}</p>
      <p className="w-full truncate text-sm text-[color:var(--mute)]">{t.name}</p>
      <p className="pb-num -mt-1.5 text-sm text-[color:var(--faint)]">{t.wins}-{t.losses}</p>
    </div>
  );
  return (
    <div className="border border-[color:var(--line)] bg-[color:var(--panel)] p-5 sm:p-6">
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
        {g.court || g.server ? <span className="flex items-center gap-1.5 text-sm text-[color:var(--mute)]"><MapPin size={13} aria-hidden="true" /> {[g.court, g.server].filter(Boolean).join(", ")}</span> : <span />}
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

function Hero({ cfg, onSelectTeam }) {
  const totalGames = cfg.teams.reduce((n, t) => n + gamesPlayed(t), 0) / 2;
  const players = cfg.teams.reduce((n, t) => n + t.roster.length, 0);
  const metrics = [
    { label: "Teams", value: cfg.teams.length },
    ...(players > 0 ? [{ label: "Players", value: players }] : []),
    { label: "Games played", value: totalGames },
  ];
  const lines = [cfg.leagueName];
  const power = [...cfg.teams].sort(compareTeams).slice(0, 5);

  return (
    <section id="home" className="pb-ink scroll-mt-20 border-b border-[color:var(--line)]">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:py-20">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-[color:var(--mute)]">
            <span aria-hidden="true" className="inline-block h-2 w-2 bg-[color:var(--accent)]" />
            {cfg.seasonLabel}, {cfg.seasonPhase.toLowerCase()}
          </p>
          <h1 className="pb-display mt-5" style={{ fontSize: "clamp(3rem, 7vw, 5.5rem)" }}>
            {lines.map((l) => (
              <span key={l} className="block">{l}</span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[color:var(--soft)]">{cfg.leagueBlurb}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={cfg.discordInviteUrl} target="_blank" rel="noopener noreferrer" className="pb-accent-bg pb-display inline-flex items-center gap-2 px-6 py-3 text-2xl transition-[filter] hover:brightness-110">
              <MessageCircle size={18} aria-hidden="true" /> Join Discord
            </a>
            <a href="#standings" onClick={goTo("standings")} className="pb-display inline-flex items-center gap-2 border border-[color:var(--line3)] px-6 py-3 text-2xl transition-colors hover:bg-[color:var(--hover)]">
              See standings <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
          <dl className="mt-12 flex gap-12 border-t border-[color:var(--line)] pt-6">
            {metrics.map((m) => (
              <div key={m.label}>
                <dd className="pb-display pb-num text-5xl">{m.value}</dd>
                <dt className="mt-1 text-sm text-[color:var(--mute)]">{m.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <aside className="space-y-8 lg:col-span-5" aria-label="Featured">
          <FeaturedGame games={cfg.schedule} />
          {power.length > 0 && (
            <div>
              <h2 className="pb-display mb-3 text-3xl">Power rankings</h2>
              <ol className="border-t border-[color:var(--line3)]">
                {power.map((t, i) => (
                  <li key={t.id} className="border-b border-[color:var(--line)]">
                    <button type="button" onClick={() => onSelectTeam(t.id)} className="flex w-full items-center gap-4 py-2.5 text-left transition-colors hover:bg-[color:var(--hover)]">
                      <span className="pb-display pb-num w-7 text-3xl text-[color:var(--faint)]">{i + 1}</span>
                      <span className="pb-display flex-1 text-2xl">{t.name}</span>
                      <span className="pb-num text-sm text-[color:var(--mute)]">{t.wins}-{t.losses}</span>
                      <StreakPill streak={t.streak} />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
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
    { l: "Streak", v: team.streak, tone: team.streak[0] === "W" ? "text-[color:var(--good)]" : "text-[color:var(--bad)]" },
  ];
  const row = (p) => (
    <li key={p.id || p.username} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[color:var(--hover)]">
      <span className="pb-num w-7 text-right text-sm text-[color:var(--faint)]">{p.number != null ? `#${p.number}` : ""}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.username}</span>
      {p.position ? <PosChip pos={p.position} className="px-2" /> : <span />}
      {p.gp > 0 && <span className="pb-num hidden w-16 text-right text-xs text-[color:var(--mute)] md:block">{p.ppg.toFixed(1)} PPG</span>}
      <span className="hidden w-20 text-right text-xs text-[color:var(--faint)] sm:block">{p.role}</span>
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
              <h4 className="pb-display text-2xl font-extrabold tracking-tight">Starting Five</h4>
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
    <section id="standings" className="pb-chalk scroll-mt-20">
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
                      <button type="button" aria-label={`Open ${t.name} details`} className="flex items-center gap-3 text-left">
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
  const matches = useMemo(() => resolveBracket(cfg.bracket), [cfg.bracket, cfg.teams]);
  const qf = matches.filter((m) => m.round === "qf");
  const sf = matches.filter((m) => m.round === "sf");
  const fin = matches.find((m) => m.round === "final");
  const champ = fin && fin.winner ? TEAMS_BY_ID[fin.winner] : null;
  const filled = qf.filter((m) => m.teamA || m.teamB).length;
  const card = (m) => <BracketMatch key={m.id} m={m} onSelectTeam={onSelectTeam} />;
  const stub = <span aria-hidden="true" className="absolute left-[-1.5rem] top-1/2 w-6 border-t border-[color:var(--line3)]" />;
  const heads = [["Round of 8", "Quarterfinals"], ["Round of 4", "Semifinals"], ["Championship", "Grand Final"]];

  return (
    <section id="bracket" className="pb-ink relative scroll-mt-20 overflow-hidden">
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
  const hasQ = Array.isArray(game.homeQ) && Array.isArray(game.awayQ) && game.homeQ.length === 4;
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
    <section id="schedule" className="pb-chalk scroll-mt-20">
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
          <div className="border-y-2 border-[color:var(--fg)] py-12">
            <p className="pb-display text-4xl">No games scheduled</p>
            <p className="mt-2 text-base text-[color:var(--mute)]">The next tip-off isn't scheduled yet.</p>
          </div>
        )}
        <div key={tab} className="space-y-10">
          {groups.map(([date, games]) => {
            const rel = relLabel(date, cfg.asOfDate);
            return (
              <div key={date} className="grid gap-4 border-t-2 border-[color:var(--fg)] pt-5 lg:grid-cols-[13rem_1fr] lg:gap-10">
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

function StatLeaders({ cfg, onSelectTeam }) {
  const [cat, setCat] = useState(cfg.statCategories[0].key);
  const [expanded, setExpanded] = useState({}); // per category: true = show everyone
  const meta = cfg.statCategories.find((c) => c.key === cat);
  const rows = (cfg.statLeaders[cat] || [])
    .filter((r) => TEAMS_BY_ID[r.teamId])
    .sort((a, b) => b.value - a.value);
  const [first, ...rest] = rows;
  const TOP = 10; // leader card = #1, list shows #2-#10 until "View more"
  const isOpen = !!expanded[cat];
  const shown = isOpen ? rest : rest.slice(0, TOP - 1);
  const hasMore = rows.length > TOP;

  const fmt = (v) => `${v.toFixed(meta.decimals)}${meta.suffix || ""}`;
  const firstTeam = first ? TEAMS_BY_ID[first.teamId] : null;

  return (
    <section id="stats" className="pb-ink scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader title="Stat leaders" subtitle="Per-game averages, regular season." />
        <div className="mb-8">
          <Segmented label="Stat category" value={cat} onChange={setCat} options={cfg.statCategories.map((c) => ({ value: c.key, label: c.label }))} />
        </div>

        {!first && (
          <div className="border-y-2 border-[color:var(--fg)] py-12">
            <p className="pb-display text-4xl">No {meta.key} leaders yet</p>
            <p className="mt-2 text-sm text-[color:var(--mute)]">Stats appear after the first games are logged.</p>
          </div>
        )}
        {first && (
          <div key={cat} className="pb-fade-up grid gap-4 lg:grid-cols-12">
            <div className="relative overflow-hidden border-t-8 bg-[color:var(--panel)] p-5 lg:col-span-5" style={{ borderTopColor: firstTeam.primaryColor }}>
              <p className="relative mb-4 flex items-center gap-2 text-sm font-semibold pb-accent2-text"><Target size={14} aria-hidden="true" /> League leader, {meta.full.toLowerCase()}</p>
              <div className="relative flex gap-4">
                <div className="min-w-0">
                  <h3 className="pb-display break-words text-3xl font-extrabold leading-[0.95] tracking-tight sm:text-4xl">{first.username}</h3>
                  {first.position && <PosChip pos={first.position} className="mt-2" />}
                  <button type="button" onClick={() => onSelectTeam(firstTeam.id)} className="mt-3 inline-flex items-center gap-2 text-left hover:opacity-80">
                    <span className="text-sm text-[color:var(--soft)]">{firstTeam.name}</span>
                  </button>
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
                {shown.map((r, i) => {
                  const t = TEAMS_BY_ID[r.teamId];
                  const pct = Math.max(8, (r.value / first.value) * 100);
                  return (
                    <li key={`${r.username}-${i}`} className="flex items-stretch border-b border-[color:var(--line2)] last:border-b-0">
                      <button type="button" onClick={() => onSelectTeam(t.id)} className="group relative flex min-w-0 flex-1 items-center px-4 py-3.5 text-left hover:bg-[color:var(--hover)]">
                        <span className="pb-num w-8 text-sm text-[color:var(--faint)]">{i + 2}</span>
                        <span className="flex min-w-0 flex-1 items-center gap-3">
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{r.username}</span>
                            <span className="mt-0.5 flex items-center gap-2">
                              <span className="pb-num text-xs text-[color:var(--faint)]">{t.abbreviation}</span>
                              {r.position && <PosChip pos={r.position} />}
                            </span>
                          </span>
                        </span>
                        <span className="pb-num w-10 text-right text-sm text-[color:var(--mute)]">{r.gp}</span>
                        <span className="pb-num w-20 text-right text-lg font-bold">{fmt(r.value)}</span>
                        <span aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] transition-all duration-500" style={{ width: `${pct}%`, background: t.primaryColor, opacity: 0.7 }} />
                      </button>
                    </li>
                  );
                })}
              </ol>
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setExpanded((e) => ({ ...e, [cat]: !e[cat] }))}
                  aria-expanded={isOpen}
                  className="pb-display flex w-full items-center justify-center gap-1.5 border-t border-[color:var(--line)] px-4 py-3 text-xl text-[color:var(--soft)] hover:bg-[color:var(--hover)] hover:text-[color:var(--fg)]"
                >
                  {isOpen ? "Show less" : "View more"} <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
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
          <Icon size={14} aria-hidden="true" /> {s.role}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <h3 className="pb-display break-words text-4xl">{s.robloxUsername}</h3>
        </div>
        <p className="mt-1 text-sm text-[color:var(--faint)]">{[s.displayName, s.department].filter(Boolean).join(", ")}</p>
        {s.bio && <p className="mt-3 max-w-prose text-sm leading-relaxed text-[color:var(--mute)]">{s.bio}</p>}
      </div>
      <div className="flex flex-row items-center gap-2 md:flex-col md:items-end">
        {handle && <button
          type="button"
          onClick={copy}
          aria-label={`Copy Discord handle ${handle}`}
          className="flex items-center gap-2 border border-[color:var(--line3)] px-3 py-2 text-left transition-colors hover:border-[color:var(--fg)]"
        >
          <span className="pb-num text-sm">{copied ? "Copied" : handle}</span>
          {copied ? <Check size={14} className="shrink-0 text-[color:var(--good)]" aria-hidden="true" /> : <Copy size={14} className="shrink-0 text-[color:var(--faint)]" aria-hidden="true" />}
        </button>}
        <span className="flex items-center gap-1.5 text-sm text-[color:var(--faint)]"><Globe size={12} aria-hidden="true" /> {s.region}</span>
      </div>
    </article>
  );
}

function Staff({ cfg, onCopy }) {
  const [dept, setDept] = useState("all");
  const depts = Object.keys(cfg.departmentColors).filter((d) => cfg.staff.some((s) => s.department === d));
  const list = cfg.staff.filter((s) => dept === "all" || s.department === dept);

  return (
    <section id="staff" className="pb-ink relative scroll-mt-20 overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeader
          title="Staff"
          subtitle="League staff, helpers, referees, media, broadcasters and franchise owners. Tap a handle to copy it."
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
        {cfg.staff.length === 0 && (
          <div className="border-y-2 border-[color:var(--fg)] py-12">
            <p className="pb-display text-4xl">No staff listed yet</p>
          </div>
        )}
        <div key={dept} className="pb-fade-up grid gap-x-14 border-t-2 border-[color:var(--fg)] xl:grid-cols-2">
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
      className={`pb-num inline-flex items-center gap-1.5 border font-bold ${compact ? "px-1.5 py-0.5 text-xs" : "px-2.5 py-1 text-xs"} ${open ? "border-[color:var(--accent-line)] bg-[color:var(--accent-glow)] pb-accent-text" : "border-[color:var(--line3)] bg-[color:var(--sunk)] text-[color:var(--mute)]"}`}
    >
      <Icon size={compact ? 9 : 11} aria-hidden="true" /> {team.recruitment || "Open Tryouts"}
    </span>
  );
}


/* ============================================================================
 * 9. Footer + Toast
 * ========================================================================== */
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
export default function PracticalBasketballLeagueHub() {
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const today = useToday();
  const active = useActiveSection(SECTION_IDS);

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
    <div className="pb-root pb-ink min-h-screen overflow-x-clip">
      <GlobalStyle />
      <a href="#standings" onClick={goTo("standings")} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:bg-white focus:px-3 focus:py-2 focus:text-black">
        Skip to standings
      </a>
      <Ticker games={cfg.schedule} />
      <Navbar active={active} cfg={cfg} />
      <main>
        <Hero cfg={cfg} onSelectTeam={setSelectedTeamId} />
        <Standings cfg={cfg} onSelectTeam={setSelectedTeamId} />
        <Bracket cfg={cfg} onSelectTeam={setSelectedTeamId} />
        <Schedule cfg={cfg} />
        <StatLeaders cfg={cfg} onSelectTeam={setSelectedTeamId} />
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
      <Toast toast={toast} />
    </div>
  );
}
