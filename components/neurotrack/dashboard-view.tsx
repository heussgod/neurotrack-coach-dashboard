"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Download,
  Filter,
  LineChart as LineChartIcon,
  ShieldAlert,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AnalysisDropzone } from "@/components/neurotrack/analysis-dropzone";
import { AlertsFeed } from "@/components/neurotrack/alerts-feed";
import { CoachShell } from "@/components/neurotrack/coach-shell";
import { MountedChart } from "@/components/neurotrack/mounted-chart";
import { PlayerTable, type SortKey } from "@/components/neurotrack/player-table";
import {
  ActionButton,
  CoachStatusPill,
  LiveBadge,
  SectionSurface,
  StatTile,
} from "@/components/neurotrack/surface";
import {
  defaultDashboardSessionId,
  defaultDashboardTeamId,
  formatSessionDate,
  formatTime,
  getDashboardBundle,
  getSessionsForTeam,
  type PlayerStatus,
} from "@/lib/neurotrack-data";

const containerMotion = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      staggerChildren: 0.08,
    },
  },
};

const itemMotion = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

const statusOrder: Record<PlayerStatus, number> = {
  "Review Recommended": 3,
  Monitor: 2,
  Normal: 1,
};

export function DashboardView() {
  const [teamId, setTeamId] = useState(defaultDashboardTeamId());
  const [requestedSessionId, setRequestedSessionId] = useState(
    defaultDashboardSessionId(),
  );
  const [statusFilter, setStatusFilter] = useState<PlayerStatus | "All">("All");
  const [sortKey, setSortKey] = useState<SortKey>("cumulativeExposureScore");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>("");
  const [feedTick, setFeedTick] = useState(0);
  const [liveClock, setLiveClock] = useState(
    new Date("2026-04-13T19:24:00-04:00"),
  );

  const availableSessions = useMemo(() => getSessionsForTeam(teamId), [teamId]);
  const activeSessionId = availableSessions.some(
    (session) => session.id === requestedSessionId,
  )
    ? requestedSessionId
    : availableSessions[0]?.id ?? defaultDashboardSessionId();

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFeedTick((current) => current + 1);
      setLiveClock((current) => new Date(current.getTime() + 60_000));
    }, 3200);

    return () => window.clearInterval(interval);
  }, []);

  const dashboard = useMemo(
    () => getDashboardBundle(teamId, activeSessionId),
    [activeSessionId, teamId],
  );

  const filteredPlayers = useMemo(() => {
    const nextPlayers =
      statusFilter === "All"
        ? [...dashboard.players]
        : dashboard.players.filter((player) => player.status === statusFilter);

    return nextPlayers.sort((left, right) => {
      const order = sortDirection === "desc" ? -1 : 1;

      if (sortKey === "playerName") {
        return left.playerName.localeCompare(right.playerName) * order;
      }

      if (sortKey === "lastEventTime") {
        return (
          (+new Date(left.lastEventTime) - +new Date(right.lastEventTime)) * order
        );
      }

      if (sortKey === "status") {
        return (statusOrder[left.status] - statusOrder[right.status]) * order;
      }

      return ((left[sortKey] as number) - (right[sortKey] as number)) * order;
    });
  }, [dashboard.players, sortDirection, sortKey, statusFilter]);

  const activeSelectedPlayerId = filteredPlayers.some(
    (player) => player.playerId === selectedPlayerId,
  )
    ? selectedPlayerId
    : filteredPlayers[0]?.playerId ?? dashboard.players[0]?.playerId ?? "";

  const selectedPlayer =
    dashboard.players.find((player) => player.playerId === activeSelectedPlayerId) ??
    dashboard.players[0];

  const featuredAlerts = dashboard.recentAlerts.slice(0, 4);
  const highlightedAlert =
    featuredAlerts[feedTick % Math.max(featuredAlerts.length, 1)];

  function handleSort(nextKey: SortKey) {
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "desc" ? "asc" : "desc"));
      return;
    }

    setSortKey(nextKey);
    setSortDirection(nextKey === "playerName" ? "asc" : "desc");
  }

  function downloadSummary() {
    const blob = new Blob([dashboard.summaryBlock], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${dashboard.session.label.toLowerCase().replaceAll(" ", "-")}-summary.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <CoachShell
      eyebrow="Coach workspace"
      title={`${dashboard.team.name} - ${dashboard.session.label}`}
      description="Fast, coach-facing exposure context for live monitoring and post-session decisions."
      headerActions={
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="space-y-2">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                Team
              </span>
              <select
                value={teamId}
                onChange={(event) => setTeamId(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/6 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-300/30"
              >
                <option value="bu-womens">BU Women&apos;s Soccer - First Team</option>
                <option value="bu-development">BU Women&apos;s Soccer - Development Squad</option>
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                Session
              </span>
              <select
                value={dashboard.session.id}
                onChange={(event) => setRequestedSessionId(event.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/6 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-300/30"
              >
                {availableSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.label} - {formatSessionDate(session.date)}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                Athlete status
              </span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as PlayerStatus | "All")
                }
                className="w-full rounded-lg border border-white/10 bg-white/6 px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-300/30"
              >
                <option value="All">All athletes</option>
                <option value="Normal">Normal</option>
                <option value="Monitor">Monitor</option>
                <option value="Review Recommended">Review Recommended</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <LiveBadge live={dashboard.session.status === "Live"} />
            <div className="rounded-lg border border-white/10 bg-white/6 px-3 py-2 text-sm text-slate-300">
              Last sync {formatTime(liveClock.toISOString())}
            </div>
          </div>
        </div>
      }
    >
      <motion.div
        variants={containerMotion}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <motion.div variants={itemMotion}>
          <AnalysisDropzone />
        </motion.div>

        <motion.div
          variants={itemMotion}
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <StatTile
            label="Active players"
            value={String(dashboard.summary.activePlayers)}
            helper="Monitored devices currently paired or uploading."
            accent="cyan"
          />
          <StatTile
            label="Total logged events"
            value={String(dashboard.summary.totalLoggedEvents)}
            helper="Probable events stored for this session view."
            accent="emerald"
          />
          <StatTile
            label="High-confidence alerts"
            value={String(dashboard.summary.highConfidenceAlerts)}
            helper="Only escalated events above the coach alert threshold."
            accent="amber"
          />
          <StatTile
            label="Review recommended"
            value={String(dashboard.summary.playersRecommended)}
            helper="Athletes currently above the review threshold."
            accent="rose"
          />
        </motion.div>

        <motion.div variants={itemMotion}>
          <SectionSurface
            eyebrow="Session risk overview"
            title="Cumulative team exposure is elevated compared with a normal technical block"
            description="Signals reflect probable head-impact workload from the prototype sensor stream. Use this view to spot athletes who may need reduced heading volume or video review."
            actions={
              <>
                <div className="rounded-lg border border-white/10 bg-white/4 px-3 py-2 text-sm text-slate-200">
                  {dashboard.summary.teamExposureAverage} avg exposure score
                </div>
                <div className="rounded-lg border border-amber-300/15 bg-amber-300/8 px-3 py-2 text-sm text-amber-100">
                  {dashboard.summary.elevatedTrendPercent}% above recent baseline
                </div>
              </>
            }
          >
            <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="border-l border-cyan-300/30 pl-4">
                    <p className="text-sm text-slate-400">Strongest event</p>
                    <p className="mt-2 text-3xl font-semibold text-white">
                      {dashboard.summary.strongestEvent} g
                    </p>
                  </div>
                  <div className="border-l border-amber-300/20 pl-4">
                    <p className="text-sm text-slate-400">High-confidence alerts</p>
                    <p className="mt-2 text-3xl font-semibold text-white">
                      {dashboard.summary.highConfidenceAlerts}
                    </p>
                  </div>
                  <div className="border-l border-rose-300/20 pl-4">
                    <p className="text-sm text-slate-400">Athletes to review</p>
                    <p className="mt-2 text-3xl font-semibold text-white">
                      {dashboard.summary.playersRecommended}
                    </p>
                  </div>
                </div>

                {selectedPlayer ? (
                  <div className="rounded-lg border border-white/10 bg-white/4 p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-lg border border-white/10 bg-white/6 px-3 py-1.5 text-sm font-medium text-white">
                        Focus athlete
                      </span>
                      <span className="text-lg font-semibold text-white">
                        {selectedPlayer.playerName} #{selectedPlayer.jerseyNumber}
                      </span>
                      <CoachStatusPill status={selectedPlayer.status} />
                    </div>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                      {selectedPlayer.baselineDelta >= 12
                        ? "Higher-than-usual session load relative to recent sessions. Review video and consider reducing heading volume in the next block."
                        : selectedPlayer.baselineDelta >= 6
                          ? "Session load is rising versus recent baseline. Keep the athlete in the monitor group through the end of the session."
                          : "Current session load remains near recent baseline. Continue normal observation unless video or symptoms suggest a closer look."}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-400">
                      <span>{selectedPlayer.totalEvents} logged events</span>
                      <span className="h-1 w-1 self-center rounded-full bg-slate-500" />
                      <span>{selectedPlayer.highConfidenceEvents} high-confidence alerts</span>
                      <span className="h-1 w-1 self-center rounded-full bg-slate-500" />
                      <span>Last event {formatTime(selectedPlayer.lastEventTime)}</span>
                    </div>
                  </div>
                ) : null}
              </div>

              <MountedChart className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                  <BarChart
                    layout="vertical"
                    data={dashboard.topRiskAthletes}
                    margin={{ top: 6, right: 16, left: 24, bottom: 0 }}
                  >
                    <CartesianGrid horizontal={false} stroke="rgba(148,163,184,0.12)" />
                    <XAxis type="number" stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <YAxis
                      type="category"
                      dataKey="playerName"
                      width={96}
                      stroke="#94a3b8"
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(15,23,42,0.48)" }}
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid rgba(255,255,255,0.08)",
                        background: "rgba(8,15,26,0.96)",
                        color: "#fff",
                      }}
                    />
                    <Bar
                      dataKey="cumulativeExposureScore"
                      radius={[8, 8, 8, 8]}
                      fill="#67e8f9"
                    >
                      {dashboard.topRiskAthletes.map((player) => (
                        <Cell
                          key={player.playerId}
                          fill={
                            player.status === "Review Recommended"
                              ? "#fb7185"
                              : player.status === "Monitor"
                                ? "#fbbf24"
                                : "#67e8f9"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </MountedChart>
            </div>
          </SectionSurface>
        </motion.div>

        <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
          <motion.div variants={itemMotion}>
            <SectionSurface
              eyebrow="Ranked athletes"
              title="Who needs the closest look right now"
              description="Sort by load, strongest event, or recency to surface the athletes who may need a lower heading dose next."
              actions={
                <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/4 px-3 py-2 text-sm text-slate-300">
                  <Filter className="h-4 w-4" />
                  {statusFilter === "All" ? "Showing all athletes" : `Filtered to ${statusFilter}`}
                </div>
              }
            >
              <PlayerTable
                players={filteredPlayers}
                selectedPlayerId={activeSelectedPlayerId}
                sortKey={sortKey}
                sortDirection={sortDirection}
                onSelect={setSelectedPlayerId}
                onSort={handleSort}
              />
            </SectionSurface>
          </motion.div>

          <div className="space-y-6">
            <motion.div variants={itemMotion}>
              <SectionSurface
                eyebrow="Exposure trend"
                title="Cumulative team exposure over time"
                description="A quick view of how session load has built across the last hour."
              >
                <MountedChart className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                    <AreaChart data={dashboard.exposureTimeline}>
                      <defs>
                        <linearGradient id="teamExposureGradient" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#67e8f9" stopOpacity={0.4} />
                          <stop offset="100%" stopColor="#67e8f9" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(148,163,184,0.1)" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="#94a3b8"
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid rgba(255,255,255,0.08)",
                          background: "rgba(8,15,26,0.96)",
                          color: "#fff",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="teamExposure"
                        stroke="#67e8f9"
                        strokeWidth={2.5}
                        fill="url(#teamExposureGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </MountedChart>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-400">
                  <span className="inline-flex items-center gap-2">
                    <LineChartIcon className="h-4 w-4 text-cyan-200" />
                    Load climbed fastest between 18:50 and 19:10.
                  </span>
                </div>
              </SectionSurface>
            </motion.div>

            <motion.div variants={itemMotion}>
              <SectionSurface
                eyebrow="Recent alerts"
                title="Higher-confidence events"
                description="Only the events most likely to warrant coach review are surfaced here."
                actions={
                  highlightedAlert ? (
                    <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-sm text-cyan-50">
                      Latest: {highlightedAlert.playerName} at{" "}
                      {formatTime(highlightedAlert.timestamp)}
                    </div>
                  ) : null
                }
              >
                <AlertsFeed
                  alerts={featuredAlerts}
                  highlightedEventId={highlightedAlert?.eventId}
                />
              </SectionSurface>
            </motion.div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <motion.div variants={itemMotion}>
            <SectionSurface
              eyebrow="Post-session summary"
              title="If this session ended now"
              description="A quick readout coaches can share immediately after practice."
            >
              <div className="space-y-4 text-sm leading-6 text-slate-300">
                <p>
                  {dashboard.summary.playersRecommended} athletes are currently above the review
                  threshold. The heaviest total load is concentrated in the center back and central
                  midfield groups.
                </p>
                <p>
                  Team exposure is trending {dashboard.summary.elevatedTrendPercent}% above a normal
                  technical block, with the sharpest rise late in the second half of the session.
                </p>
                <p>
                  Strongest logged event: {dashboard.summary.strongestEvent} g. Continue to frame
                  the session as exposure context rather than diagnosis.
                </p>
              </div>
            </SectionSurface>
          </motion.div>

          <motion.div variants={itemMotion}>
            <SectionSurface
              eyebrow="Coach actions"
              title="Close the loop"
              description="Export a coach brief, wrap the current session, or jump into the athlete who currently needs the closest look."
            >
              <div className="grid gap-4 md:grid-cols-3">
                <ActionButton
                  emphasis="primary"
                  onClick={downloadSummary}
                  icon={<Download className="h-4 w-4" />}
                >
                  Export summary
                </ActionButton>
                <Link
                  href="/session-summary"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  End session
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={selectedPlayer ? `/athletes/${selectedPlayer.playerId}` : "/dashboard"}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  View athlete details
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {selectedPlayer ? (
                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded-lg border border-white/10 bg-white/4 p-4">
                    <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                      <Users className="h-4 w-4 text-cyan-200" />
                      Selected athlete
                    </div>
                    <p className="mt-3 text-lg font-semibold text-white">
                      {selectedPlayer.playerName} #{selectedPlayer.jerseyNumber}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/4 p-4">
                    <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                      <Activity className="h-4 w-4 text-cyan-200" />
                      Current exposure
                    </div>
                    <p className="mt-3 text-lg font-semibold text-white">
                      {selectedPlayer.cumulativeExposureScore}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/4 p-4">
                    <div className="inline-flex items-center gap-2 text-sm text-slate-300">
                      <ShieldAlert className="h-4 w-4 text-cyan-200" />
                      Status
                    </div>
                    <div className="mt-3">
                      <CoachStatusPill status={selectedPlayer.status} />
                    </div>
                  </div>
                </div>
              ) : null}
            </SectionSurface>
          </motion.div>
        </div>
      </motion.div>
    </CoachShell>
  );
}
