import {
  defaultDashboardSessionId,
  impactEvents,
  monitorThreshold,
  reviewThreshold,
  type EventDirection,
  type PlayerStatus,
} from "@/lib/neurotrack-data";

type UploadedRow = Record<string, string>;

type UploadedEvent = {
  playerId: string;
  playerName: string;
  jerseyNumber?: number;
  timestamp?: string;
  eventIntensity: number;
  eventDirection: EventDirection;
  eventType: string;
  confidenceScore: number;
  confidenceLevel: "Low" | "Medium" | "High";
  cumulativeExposureScore: number;
  status: PlayerStatus;
};

type UploadedAthlete = {
  playerId: string;
  playerName: string;
  jerseyNumber?: number;
  events: number;
  strongestEvent: number;
  highConfidenceEvents: number;
  cumulativeExposureScore: number;
  status: PlayerStatus;
};

export type UploadConfidenceBand =
  | "Coach-ready"
  | "Partial mapping"
  | "Metadata only";

export type UploadedFileAnalysis = {
  fileName: string;
  detectedFormat: string;
  sizeLabel: string;
  ingestRoute: string;
  confidenceBand: UploadConfidenceBand;
  acceptedEvents: number;
  totalRows: number;
  playersDetected: number;
  highConfidenceAlerts: number;
  playersRecommended: number;
  strongestEvent: number | null;
  recognizedColumns: string[];
  issues: string[];
  topAthletes: UploadedAthlete[];
  directionMix: Array<{ label: EventDirection; value: number }>;
  note: string;
  helperText: string;
};

type UploadInput = {
  name: string;
  type: string;
  size: number;
  text?: string;
};

const fieldAliases = {
  playerId: ["playerid", "athleteid", "player_id", "athlete_id", "id"],
  playerName: [
    "playername",
    "athletename",
    "player_name",
    "athlete_name",
    "player",
    "athlete",
    "name",
  ],
  jerseyNumber: ["jerseynumber", "jersey", "number", "shirt"],
  timestamp: ["timestamp", "time", "datetime", "date", "eventtime", "event_time"],
  eventIntensity: [
    "eventintensity",
    "intensity",
    "g",
    "peakg",
    "gforce",
    "g_force",
    "peak_g",
  ],
  eventDirection: [
    "eventdirection",
    "direction",
    "impactdirection",
    "impact_direction",
    "vector",
  ],
  eventType: ["eventtype", "event", "type", "event_type", "impacttype"],
  confidenceLevel: ["confidencelevel", "confidence", "level", "alertlevel", "alert_level"],
  confidenceScore: [
    "confidencescore",
    "confidence_score",
    "probability",
    "score",
    "confidencepct",
  ],
  cumulativeExposureScore: [
    "cumulativeexposurescore",
    "cumulativeexposure",
    "exposure",
    "exposurescore",
    "load",
    "loadscore",
    "cumulative_load",
  ],
  status: ["status", "coachstatus", "coach_status"],
} satisfies Record<string, string[]>;

const textExtensions = new Set(["csv", "json", "txt", "tsv", "log", "ndjson"]);
const structuredExtensions = new Set(["xlsx", "xls"]);
const likelyBinaryExtensions = new Set([
  "pdf",
  "mp4",
  "mov",
  "avi",
  "zip",
  "bin",
  "dat",
]);
const directionValues = [
  "Frontal",
  "Left lateral",
  "Right lateral",
  "Posterior",
  "Crown",
] as const;

function getExtension(name: string) {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts.at(-1) ?? "" : "";
}

function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function normalizeKey(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function parseNumber(input?: string) {
  if (!input) {
    return undefined;
  }

  const cleaned = input.replace(/[^0-9.\-]/g, "");
  if (!cleaned) {
    return undefined;
  }

  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function mapDirection(input?: string): EventDirection {
  const value = input?.toLowerCase() ?? "";

  if (value.includes("left")) {
    return "Left lateral";
  }

  if (value.includes("right")) {
    return "Right lateral";
  }

  if (value.includes("back") || value.includes("posterior")) {
    return "Posterior";
  }

  if (value.includes("crown") || value.includes("top")) {
    return "Crown";
  }

  return "Frontal";
}

function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function getStatus(score: number): PlayerStatus {
  if (score >= reviewThreshold) {
    return "Review Recommended";
  }

  if (score >= monitorThreshold) {
    return "Monitor";
  }

  return "Normal";
}

function parseConfidence(
  levelValue?: string,
  scoreValue?: string,
  intensity?: number,
): Pick<UploadedEvent, "confidenceLevel" | "confidenceScore"> {
  const explicitScore = parseNumber(scoreValue);
  const normalizedLevel = (levelValue ?? "").toLowerCase();
  let confidenceLevel: UploadedEvent["confidenceLevel"] = "Low";

  if (normalizedLevel.includes("high")) {
    confidenceLevel = "High";
  } else if (
    normalizedLevel.includes("med") ||
    normalizedLevel.includes("moderate")
  ) {
    confidenceLevel = "Medium";
  } else if (normalizedLevel.includes("low")) {
    confidenceLevel = "Low";
  }

  let confidenceScore = explicitScore;
  if (confidenceScore !== undefined && confidenceScore > 1) {
    confidenceScore = confidenceScore / 100;
  }

  if (confidenceScore === undefined) {
    if (confidenceLevel === "High") {
      confidenceScore = 0.88;
    } else if (confidenceLevel === "Medium") {
      confidenceScore = 0.68;
    } else {
      confidenceScore = intensity && intensity >= 68 ? 0.84 : 0.42;
    }
  }

  confidenceScore = clamp(confidenceScore, 0, 0.99);

  if (confidenceScore >= 0.82) {
    confidenceLevel = "High";
  } else if (confidenceScore >= 0.58) {
    confidenceLevel = "Medium";
  } else {
    confidenceLevel = "Low";
  }

  return { confidenceLevel, confidenceScore };
}

function parseStatus(input?: string) {
  const value = input?.toLowerCase() ?? "";

  if (value.includes("review")) {
    return "Review Recommended" as const;
  }

  if (value.includes("monitor")) {
    return "Monitor" as const;
  }

  if (value.includes("normal")) {
    return "Normal" as const;
  }

  return undefined;
}

function inferFormat(input: UploadInput) {
  const extension = getExtension(input.name);
  const mime = input.type.toLowerCase();

  if (extension === "json" || mime.includes("json")) {
    return "JSON";
  }

  if (extension === "csv" || mime.includes("csv")) {
    return "CSV";
  }

  if (extension === "tsv") {
    return "Delimited text";
  }

  if (structuredExtensions.has(extension)) {
    return "Spreadsheet export";
  }

  if (likelyBinaryExtensions.has(extension)) {
    return "Binary export";
  }

  if (extension === "log" || extension === "txt") {
    return "Text log";
  }

  return input.text?.trim() ? "Session file" : "Unknown file";
}

function getMatchedKey(column: string, target: keyof typeof fieldAliases) {
  const normalizedColumn = normalizeKey(column);
  return fieldAliases[target].includes(normalizedColumn);
}

function getValue(row: UploadedRow, target: keyof typeof fieldAliases) {
  const entries = Object.entries(row);
  const match = entries.find(([key]) => getMatchedKey(key, target));
  return match?.[1];
}

function pickDelimitedSeparator(text: string) {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const candidates = [",", "\t", ";", "|"];

  return candidates.reduce(
    (best, candidate) => {
      const count = firstLine.split(candidate).length;
      return count > best.count ? { separator: candidate, count } : best;
    },
    { separator: ",", count: 0 },
  ).separator;
}

function parseDelimitedText(text: string, separator: string) {
  const rows: string[][] = [];
  let current = "";
  let line: string[] = [];
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === separator) {
      line.push(current.trim());
      current = "";
      continue;
    }

    if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }

      if (current.length || line.length) {
        line.push(current.trim());
        rows.push(line);
      }

      current = "";
      line = [];
      continue;
    }

    current += char;
  }

  if (current.length || line.length) {
    line.push(current.trim());
    rows.push(line);
  }

  const [headerRow, ...valueRows] = rows.filter((row) =>
    row.some((cell) => cell.length > 0),
  );

  if (!headerRow?.length) {
    return { columns: [], rows: [] as UploadedRow[] };
  }

  const columns = headerRow.map((header, index) => header || `column_${index + 1}`);
  const parsedRows = valueRows
    .map((row) =>
      Object.fromEntries(columns.map((column, index) => [column, row[index] ?? ""])),
    )
    .filter((row) => Object.values(row).some(Boolean));

  return { columns, rows: parsedRows };
}

function parseJsonRows(text: string) {
  const parsed = JSON.parse(text) as unknown;

  if (Array.isArray(parsed)) {
    return parsed.filter(
      (entry): entry is Record<string, unknown> =>
        typeof entry === "object" && entry !== null && !Array.isArray(entry),
    );
  }

  if (parsed && typeof parsed === "object") {
    const objectValues = Object.values(parsed).find(
      (value) =>
        Array.isArray(value) &&
        value.every(
          (entry) => typeof entry === "object" && entry !== null && !Array.isArray(entry),
        ),
    );

    if (Array.isArray(objectValues)) {
      return objectValues as Record<string, unknown>[];
    }
  }

  return [];
}

function recordToRow(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key,
      value === null || value === undefined ? "" : String(value),
    ]),
  );
}

function normalizeEvent(row: UploadedRow, index: number): UploadedEvent | undefined {
  const playerName =
    getValue(row, "playerName")?.trim() || getValue(row, "playerId")?.trim();
  const playerId =
    getValue(row, "playerId")?.trim() || (playerName ? slugify(playerName) : "");
  const intensity = parseNumber(getValue(row, "eventIntensity"));

  if (!playerName || !playerId || intensity === undefined) {
    return undefined;
  }

  const confidence = parseConfidence(
    getValue(row, "confidenceLevel"),
    getValue(row, "confidenceScore"),
    intensity,
  );
  const exposureSeed =
    parseNumber(getValue(row, "cumulativeExposureScore")) ??
    intensity * 0.62 + index * 1.4 + confidence.confidenceScore * 12;
  const cumulativeExposureScore = Math.round(exposureSeed);
  const status =
    parseStatus(getValue(row, "status")) ?? getStatus(cumulativeExposureScore);

  return {
    playerId,
    playerName,
    jerseyNumber: parseNumber(getValue(row, "jerseyNumber")),
    timestamp: getValue(row, "timestamp"),
    eventIntensity: Math.round(intensity),
    eventDirection: mapDirection(getValue(row, "eventDirection")),
    eventType: getValue(row, "eventType")?.trim() || "Imported event",
    confidenceScore: confidence.confidenceScore,
    confidenceLevel: confidence.confidenceLevel,
    cumulativeExposureScore,
    status,
  } satisfies UploadedEvent;
}

function buildAthleteSummaries(events: UploadedEvent[]) {
  const athletesById = new Map<string, UploadedAthlete>();

  for (const event of events) {
    const existing = athletesById.get(event.playerId);
    const nextStatus =
      event.status === "Review Recommended" ||
      existing?.status === "Review Recommended"
        ? "Review Recommended"
        : event.status === "Monitor" || existing?.status === "Monitor"
          ? "Monitor"
          : "Normal";

    athletesById.set(event.playerId, {
      playerId: event.playerId,
      playerName: event.playerName,
      jerseyNumber: event.jerseyNumber ?? existing?.jerseyNumber,
      events: (existing?.events ?? 0) + 1,
      strongestEvent: Math.max(existing?.strongestEvent ?? 0, event.eventIntensity),
      highConfidenceEvents:
        (existing?.highConfidenceEvents ?? 0) +
        (event.confidenceLevel === "High" ? 1 : 0),
      cumulativeExposureScore: Math.max(
        existing?.cumulativeExposureScore ?? 0,
        event.cumulativeExposureScore,
      ),
      status: nextStatus,
    });
  }

  return Array.from(athletesById.values()).sort(
    (left, right) =>
      right.cumulativeExposureScore - left.cumulativeExposureScore ||
      right.strongestEvent - left.strongestEvent,
  );
}

function buildDirectionMix(events: UploadedEvent[]) {
  const counts = new Map<EventDirection, number>();

  for (const direction of directionValues) {
    counts.set(direction, 0);
  }

  for (const event of events) {
    counts.set(event.eventDirection, (counts.get(event.eventDirection) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .filter(([, value]) => value > 0)
    .map(([label, value]) => ({ label, value }))
    .sort((left, right) => right.value - left.value);
}

function buildMetadataAnalysis(
  input: UploadInput,
  detectedFormat: string,
  issues: string[],
): UploadedFileAnalysis {
  const route =
    detectedFormat === "Spreadsheet export"
      ? "Structured file queued for parser adapter"
      : detectedFormat === "Binary export"
        ? "Binary export queued for offline analysis"
        : "Metadata intake only";

  return {
    fileName: input.name,
    detectedFormat,
    sizeLabel: formatFileSize(input.size),
    ingestRoute: route,
    confidenceBand: "Metadata only",
    acceptedEvents: 0,
    totalRows: 0,
    playersDetected: 0,
    highConfidenceAlerts: 0,
    playersRecommended: 0,
    strongestEvent: null,
    recognizedColumns: [],
    issues: issues.length
      ? issues
      : [
          "This file type is accepted, but the demo parser needs mapped event fields before athlete-level analysis can run.",
        ],
    topAthletes: [],
    directionMix: [],
    note: "File staged successfully. Add mapped event fields to unlock coach-facing analysis.",
    helperText:
      "CSV and JSON files are parsed immediately in demo mode. Other files are profiled and routed for a future adapter.",
  };
}

export function analyzeSessionUpload(input: UploadInput): UploadedFileAnalysis {
  const detectedFormat = inferFormat(input);
  const extension = getExtension(input.name);
  const text = input.text?.trim() ?? "";
  const issues: string[] = [];

  if (!text && (structuredExtensions.has(extension) || likelyBinaryExtensions.has(extension))) {
    return buildMetadataAnalysis(input, detectedFormat, issues);
  }

  if (!text && !textExtensions.has(extension)) {
    return buildMetadataAnalysis(input, detectedFormat, [
      "No text payload was available for parsing. The file was accepted and staged for a future adapter.",
    ]);
  }

  let columns: string[] = [];
  let rows: UploadedRow[] = [];

  try {
    if (detectedFormat === "JSON") {
      const records = parseJsonRows(text);
      rows = records.map(recordToRow);
      columns = Array.from(
        new Set(rows.flatMap((row) => Object.keys(row)).filter(Boolean)),
      );
    } else {
      const separator =
        detectedFormat === "Delimited text" ? "\t" : pickDelimitedSeparator(text);
      const parsed = parseDelimitedText(text, separator);
      rows = parsed.rows;
      columns = parsed.columns;
    }
  } catch {
    return buildMetadataAnalysis(input, detectedFormat, [
      "The file could not be parsed cleanly. It has been accepted and staged for manual mapping.",
    ]);
  }

  if (!rows.length) {
    return buildMetadataAnalysis(input, detectedFormat, [
      "No structured rows were detected in the file. Add a header row or JSON event array to generate a coach summary.",
    ]);
  }

  const recognizedColumns = Object.keys(fieldAliases).filter((field) =>
    columns.some((column) => getMatchedKey(column, field as keyof typeof fieldAliases)),
  );
  const normalizedEvents = rows
    .map((row, index) => normalizeEvent(row, index))
    .filter((event): event is UploadedEvent => Boolean(event));

  if (!recognizedColumns.includes("playerName") && !recognizedColumns.includes("playerId")) {
    issues.push("Player identifiers were not mapped. Add playerName or playerId to rank athletes.");
  }

  if (!recognizedColumns.includes("eventIntensity")) {
    issues.push(
      "Event intensity was not detected. Add eventIntensity, g, or peakG to unlock alert scoring.",
    );
  }

  if (!recognizedColumns.includes("timestamp")) {
    issues.push("Timestamp was not detected. Session ordering will stay approximate.");
  }

  if (!recognizedColumns.includes("cumulativeExposureScore")) {
    issues.push("Cumulative exposure was inferred from event intensity because no load column was found.");
  }

  const athletes = buildAthleteSummaries(normalizedEvents);
  const highConfidenceAlerts = normalizedEvents.filter(
    (event) => event.confidenceLevel === "High",
  ).length;
  const playersRecommended = athletes.filter(
    (athlete) => athlete.status === "Review Recommended",
  ).length;
  const strongestEvent =
    normalizedEvents.length > 0
      ? Math.max(...normalizedEvents.map((event) => event.eventIntensity))
      : null;
  const confidenceBand: UploadConfidenceBand =
    normalizedEvents.length >= 5 && recognizedColumns.length >= 4
      ? "Coach-ready"
      : normalizedEvents.length >= 1 || recognizedColumns.length >= 3
        ? "Partial mapping"
        : "Metadata only";

  const ingestRoute =
    confidenceBand === "Coach-ready"
      ? "Client-side quick analysis"
      : confidenceBand === "Partial mapping"
        ? "Partial coach summary with inferred fields"
        : "Metadata intake only";

  const note =
    normalizedEvents.length === 0
      ? "File accepted, but more event fields are needed before the dashboard can recommend a coaching response."
      : playersRecommended > 0
        ? `${playersRecommended} athlete${playersRecommended === 1 ? "" : "s"} surfaced for closer review from the uploaded file.`
        : highConfidenceAlerts > 0
          ? "Uploaded session contains higher-confidence events, but overall load remains below the current review threshold."
          : "Uploaded session load looks manageable against the current coach thresholds.";

  return {
    fileName: input.name,
    detectedFormat,
    sizeLabel: formatFileSize(input.size),
    ingestRoute,
    confidenceBand,
    acceptedEvents: normalizedEvents.length,
    totalRows: rows.length,
    playersDetected: athletes.length,
    highConfidenceAlerts,
    playersRecommended,
    strongestEvent,
    recognizedColumns,
    issues,
    topAthletes: athletes.slice(0, 4),
    directionMix: buildDirectionMix(normalizedEvents),
    note,
    helperText:
      "Use this intake to spot elevated session load quickly before the file moves into the full analysis pipeline.",
  };
}

export function buildDemoUploadCsv() {
  const headers = [
    "playerName",
    "jerseyNumber",
    "sessionId",
    "timestamp",
    "eventIntensity",
    "eventDirection",
    "eventType",
    "confidenceLevel",
    "confidenceScore",
    "cumulativeExposureScore",
    "status",
  ];
  const sampleRows = impactEvents
    .filter((event) => event.sessionId === defaultDashboardSessionId())
    .slice(6, 16);

  return [
    headers.join(","),
    ...sampleRows.map((event) =>
      [
        event.playerName,
        String(event.jerseyNumber),
        event.sessionId,
        event.timestamp,
        String(event.eventIntensity),
        event.eventDirection,
        event.eventType,
        event.confidenceLevel,
        event.confidenceScore.toFixed(2),
        String(event.cumulativeExposureScore),
        event.status,
      ]
        .map((value) => `"${value.replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
}
