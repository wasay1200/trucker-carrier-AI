import { unstable_cache } from "next/cache";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type { Json } from "@/lib/supabase/database.types";

type NumericLike = number | string | null;
type JsonRecord = Record<string, Json | undefined>;

type CarrierAccountRow = {
  id: string;
  client_id: string;
  legal_name: string;
  doing_business_as: string | null;
  mc_number: string | null;
  dot_number: string | null;
  equipment_types: string[];
  truck_count: number | null;
  trailer_count: number | null;
  home_base_city: string | null;
  home_base_state: string | null;
  service_regions: string[];
  preferred_lanes: string[];
  target_rate_per_mile: NumericLike;
  minimum_rate_per_mile: NumericLike;
  notes: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierLoadRow = {
  id: string;
  carrier_account_id: string;
  external_load_id: string | null;
  status: string;
  origin_city: string | null;
  origin_state: string | null;
  destination_city: string | null;
  destination_state: string | null;
  pickup_at: string | null;
  delivery_at: string | null;
  equipment_type: string | null;
  miles: NumericLike;
  offered_rate: NumericLike;
  booked_rate: NumericLike;
  target_margin: NumericLike;
  source: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierDocumentRow = {
  id: string;
  carrier_account_id: string;
  carrier_load_id: string | null;
  document_type: string;
  status: string;
  file_url: string | null;
  expires_at: string | null;
  verified_at: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierQuoteRow = {
  id: string;
  carrier_account_id: string;
  carrier_load_id: string | null;
  quoted_rate: NumericLike;
  floor_rate: NumericLike;
  target_rate: NumericLike;
  source_channel: string | null;
  quote_status: string;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierDriverRow = {
  client_id: string;
  id: string;
  carrier_account_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  status: string;
  current_location: Json;
  equipment_type: string | null;
  home_terminal: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierTaskRow = {
  id: string;
  client_id: string;
  carrier_account_id: string;
  carrier_load_id: string | null;
  carrier_document_id: string | null;
  carrier_rate_quote_id: string | null;
  assigned_user_id: string | null;
  task_type: string;
  priority: string;
  status: string;
  badge_label: string | null;
  title: string;
  detail: string | null;
  action_label: string | null;
  due_at: string | null;
  completed_at: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierLoadMessageRow = {
  id: string;
  client_id: string;
  carrier_account_id: string;
  carrier_load_id: string;
  created_by_user_id: string | null;
  role: string;
  actor_label: string | null;
  message_kind: string;
  body: string;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type CarrierDocumentScanRow = {
  id: string;
  client_id: string;
  carrier_account_id: string;
  carrier_document_id: string;
  carrier_load_id: string | null;
  upload_name: string;
  file_url: string | null;
  mime_type: string | null;
  byte_size: number | null;
  scan_status: string;
  summary: string | null;
  confidence: NumericLike;
  completed_at: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

export type DashboardSource = "live" | "error";
export type Tone = "default" | "success" | "warning" | "danger";

export type MetricItem = {
  label: string;
  value: string;
  detail?: string;
  tone?: Tone;
};

export type AlertView = {
  id: string;
  label: string;
  title: string;
  detail: string;
  tone: Tone;
};

export type CarrierAccountView = {
  headline: string;
  legalName: string;
  dba: string | null;
  mcNumber: string;
  dotNumber: string;
  homeBase: string;
  equipmentTypes: string[];
  serviceRegions: string[];
  preferredLanes: string[];
  truckCount: string;
  trailerCount: string;
  minimumRatePerMile: string;
  targetRatePerMile: string;
  notes: string | null;
  updatedLabel: string;
};

export type CarrierLoadView = {
  id: string;
  externalId: string;
  lane: string;
  status: string;
  statusLabel: string;
  pickupLabel: string;
  deliveryLabel: string;
  equipmentType: string;
  sourceLabel: string;
  milesLabel: string;
  rateLabel: string;
  rpmLabel: string;
  marginLabel: string;
  quoteCount: number;
  documentCount: number;
  quoteStateLabel: string;
  documentStateLabel: string;
  summary: string;
  notes: string[];
  updatedLabel: string;
  tone: Tone;
};

export type CarrierQuoteView = {
  id: string;
  loadId: string | null;
  lane: string;
  statusLabel: string;
  quotedRate: string;
  floorRate: string;
  targetRate: string;
  spreadLabel: string;
  sourceLabel: string;
  summary: string;
  createdLabel: string;
  posture: string;
  tone: Tone;
};

export type CarrierDocumentView = {
  id: string;
  loadId: string | null;
  title: string;
  lane: string;
  statusLabel: string;
  summary: string;
  expiresLabel: string;
  verifiedLabel: string;
  missingItems: string[];
  updatedLabel: string;
  tone: Tone;
};

export type CarrierDriverView = {
  id: string;
  name: string;
  statusLabel: string;
  locationLabel: string;
  equipmentType: string;
  contactLabel: string;
  homeTerminal: string;
  note: string;
  tone: Tone;
};

export type CarrierTaskView = {
  id: string;
  status: string;
  statusLabel: string;
  label: string;
  context: string;
  title: string;
  detail: string;
  actionLabel: string;
  dueLabel: string;
  tone: Tone;
};

export type CarrierLoadMessageView = {
  id: string;
  loadId: string;
  role: "system" | "operator" | "assistant";
  actorLabel: string;
  kindLabel: string;
  stamp: string;
  content: string;
  tone: Tone;
};

export type CarrierDocumentScanView = {
  id: string;
  documentId: string;
  loadId: string | null;
  uploadName: string;
  statusLabel: string;
  summary: string;
  completedLabel: string;
  confidenceLabel: string;
  tone: Tone;
};

export type ActivityView = {
  id: string;
  label: string;
  title: string;
  detail: string;
  timestamp: string;
  tone: Tone;
};

export type DashboardData = {
  source: DashboardSource;
  loadError?: string;
  fetchedAtLabel: string;
  account: CarrierAccountView;
  overview: {
    metrics: MetricItem[];
    pipeline: MetricItem[];
    ratePulse: MetricItem[];
    alerts: AlertView[];
  };
  loads: CarrierLoadView[];
  quotes: CarrierQuoteView[];
  documents: CarrierDocumentView[];
  drivers: CarrierDriverView[];
  tasks: CarrierTaskView[];
  loadMessages: CarrierLoadMessageView[];
  documentScans: CarrierDocumentScanView[];
  activity: ActivityView[];
};

const SEL = {
  account: [
    "id",
    "client_id",
    "legal_name",
    "doing_business_as",
    "mc_number",
    "dot_number",
    "equipment_types",
    "truck_count",
    "trailer_count",
    "home_base_city",
    "home_base_state",
    "service_regions",
    "preferred_lanes",
    "target_rate_per_mile",
    "minimum_rate_per_mile",
    "notes",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  load: [
    "id",
    "carrier_account_id",
    "external_load_id",
    "status",
    "origin_city",
    "origin_state",
    "destination_city",
    "destination_state",
    "pickup_at",
    "delivery_at",
    "equipment_type",
    "miles",
    "offered_rate",
    "booked_rate",
    "target_margin",
    "source",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  document: [
    "id",
    "carrier_account_id",
    "carrier_load_id",
    "document_type",
    "status",
    "file_url",
    "expires_at",
    "verified_at",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  quote: [
    "id",
    "carrier_account_id",
    "carrier_load_id",
    "quoted_rate",
    "floor_rate",
    "target_rate",
    "source_channel",
    "quote_status",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  driver: [
    "client_id",
    "id",
    "carrier_account_id",
    "full_name",
    "phone",
    "email",
    "status",
    "current_location",
    "equipment_type",
    "home_terminal",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  task: [
    "id",
    "client_id",
    "carrier_account_id",
    "carrier_load_id",
    "carrier_document_id",
    "carrier_rate_quote_id",
    "assigned_user_id",
    "task_type",
    "priority",
    "status",
    "badge_label",
    "title",
    "detail",
    "action_label",
    "due_at",
    "completed_at",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  message: [
    "id",
    "client_id",
    "carrier_account_id",
    "carrier_load_id",
    "created_by_user_id",
    "role",
    "actor_label",
    "message_kind",
    "body",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
  scan: [
    "id",
    "client_id",
    "carrier_account_id",
    "carrier_document_id",
    "carrier_load_id",
    "upload_name",
    "file_url",
    "mime_type",
    "byte_size",
    "scan_status",
    "summary",
    "confidence",
    "completed_at",
    "metadata",
    "created_at",
    "updated_at",
  ].join(","),
} as const;

function emptyAccount(): CarrierAccountView {
  return {
    headline: "Carrier Desk",
    legalName: "No carrier account",
    dba: null,
    mcNumber: "MC not set",
    dotNumber: "DOT not set",
    homeBase: "No home base",
    equipmentTypes: [],
    serviceRegions: [],
    preferredLanes: [],
    truckCount: "0 trucks",
    trailerCount: "0 trailers",
    minimumRatePerMile: "—",
    targetRatePerMile: "—",
    notes: null,
    updatedLabel: "No sync yet",
  };
}

function errorDashboard(loadError: string): DashboardData {
  return {
    source: "error",
    loadError,
    fetchedAtLabel: "Unavailable",
    account: emptyAccount(),
    overview: {
      metrics: [
        { label: "Active loads", value: "0" },
        { label: "Quote queue", value: "0" },
        { label: "Docs in chase", value: "0" },
        { label: "Fleet sync", value: "0" },
      ],
      pipeline: [],
      ratePulse: [],
      alerts: [],
    },
    loads: [],
    quotes: [],
    documents: [],
    drivers: [],
    tasks: [],
    loadMessages: [],
    documentScans: [],
    activity: [],
  };
}

function supabaseRows<T>(data: unknown): T[] {
  return (Array.isArray(data) ? data : []) as T[];
}

async function loadClientDashboardDataUncached(): Promise<DashboardData> {
  const supabase = getSupabaseClient();

  if (!supabase) {
    return errorDashboard(
      "Database not configured: add SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL plus a publishable or service role key."
    );
  }

  try {
    const { data: accountRaw, error: accountError } = await supabase
      .from("carrier_accounts")
      .select(SEL.account)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (accountError || !accountRaw) {
      const raw = accountError?.message;
      const reachability = friendlySupabaseReachabilityError(raw);

      return errorDashboard(
        reachability ??
          raw ??
          "No row in carrier_accounts. Seed a carrier workspace before loading the dashboard."
      );
    }

    const account = accountRaw as unknown as CarrierAccountRow;

    const [loadsRes, documentsRes, quotesRes, driversRes, tasksRes, messagesRes, scansRes] =
      await Promise.all([
      supabase
        .from("carrier_loads")
        .select(SEL.load)
        .eq("carrier_account_id", account.id)
        .order("pickup_at", { ascending: true, nullsFirst: false })
        .limit(50),
      supabase
        .from("carrier_documents")
        .select(SEL.document)
        .eq("carrier_account_id", account.id)
        .order("updated_at", { ascending: false })
        .limit(50),
      supabase
        .from("carrier_rate_quotes")
        .select(SEL.quote)
        .eq("carrier_account_id", account.id)
        .order("updated_at", { ascending: false })
        .limit(50),
      supabase
        .from("carrier_drivers")
        .select(SEL.driver)
        .eq("carrier_account_id", account.id)
        .order("updated_at", { ascending: false })
        .limit(50),
      supabase
        .from("carrier_tasks")
        .select(SEL.task)
        .eq("carrier_account_id", account.id)
        .order("due_at", { ascending: true, nullsFirst: false })
        .order("updated_at", { ascending: false })
        .limit(100),
      supabase
        .from("carrier_load_messages")
        .select(SEL.message)
        .eq("carrier_account_id", account.id)
        .order("created_at", { ascending: true })
        .limit(200),
      supabase
        .from("carrier_document_scans")
        .select(SEL.scan)
        .eq("carrier_account_id", account.id)
        .order("updated_at", { ascending: false })
        .limit(100),
    ]);

    const queryErrors: string[] = [];
    for (const [label, response] of [
      ["carrier_loads", loadsRes],
      ["carrier_documents", documentsRes],
      ["carrier_rate_quotes", quotesRes],
      ["carrier_drivers", driversRes],
      ["carrier_tasks", tasksRes],
      ["carrier_load_messages", messagesRes],
      ["carrier_document_scans", scansRes],
    ] as const) {
      if (response.error) {
        queryErrors.push(`${label}: ${response.error.message}`);
      }
    }

    if (queryErrors.length && process.env.NODE_ENV === "development") {
      console.warn("[carrier-client-dashboard] Partial Supabase errors:\n", queryErrors.join("\n"));
    }

    const loadRows = supabaseRows<CarrierLoadRow>(loadsRes.data);
    const documentRows = supabaseRows<CarrierDocumentRow>(documentsRes.data);
    const quoteRows = supabaseRows<CarrierQuoteRow>(quotesRes.data);
    const driverRows = supabaseRows<CarrierDriverRow>(driversRes.data);
    const taskRows = supabaseRows<CarrierTaskRow>(tasksRes.data);
    const messageRows = supabaseRows<CarrierLoadMessageRow>(messagesRes.data);
    const scanRows = supabaseRows<CarrierDocumentScanRow>(scansRes.data);

    const loadsById = new Map(loadRows.map((item) => [item.id, item]));
    const documentsById = new Map(documentRows.map((item) => [item.id, item]));
    const quotesById = new Map(quoteRows.map((item) => [item.id, item]));
    const quotesByLoadId = groupBy(
      quoteRows.filter((item) => item.carrier_load_id),
      (item) => item.carrier_load_id as string
    );
    const documentsByLoadId = groupBy(
      documentRows.filter((item) => item.carrier_load_id),
      (item) => item.carrier_load_id as string
    );

    const accountView = buildAccountView(account);

    const loadViews = loadRows
      .map((load) =>
        buildLoadView({
          account,
          load,
          quotes: quotesByLoadId.get(load.id) ?? [],
          documents: documentsByLoadId.get(load.id) ?? [],
        })
      );

    const quoteViews = quoteRows.map((quote) =>
      buildQuoteView({
        account,
        quote,
        load: quote.carrier_load_id ? loadsById.get(quote.carrier_load_id) ?? null : null,
      })
    );

    const documentViews = documentRows.map((document) =>
      buildDocumentView({
        document,
        load: document.carrier_load_id ? loadsById.get(document.carrier_load_id) ?? null : null,
      })
    );

    const driverViews = driverRows.map((driver) => buildDriverView(driver));
    const taskViews = taskRows.map((task) =>
      buildTaskView({
        task,
        load: task.carrier_load_id ? loadsById.get(task.carrier_load_id) ?? null : null,
        document: task.carrier_document_id
          ? documentsById.get(task.carrier_document_id) ?? null
          : null,
        quote: task.carrier_rate_quote_id ? quotesById.get(task.carrier_rate_quote_id) ?? null : null,
      })
    );
    const loadMessageViews = messageRows.map((message) =>
      buildLoadMessageView({
        message,
        load: loadsById.get(message.carrier_load_id) ?? null,
      })
    );
    const documentScanViews = scanRows.map((scan) =>
      buildDocumentScanView({
        scan,
        document: documentsById.get(scan.carrier_document_id) ?? null,
      })
    );

    return {
      source: "live",
      fetchedAtLabel: formatShortDateTime(new Date().toISOString()),
      account: accountView,
      overview: {
        metrics: buildOverviewMetrics(account, loadRows, documentRows, quoteRows, driverRows),
        pipeline: buildPipeline(loadRows),
        ratePulse: buildRatePulse(account, loadRows),
        alerts: buildAlerts(account, loadRows, documentRows, quoteRows, driverRows),
      },
      loads: loadViews,
      quotes: quoteViews,
      documents: documentViews,
      drivers: driverViews,
      tasks: taskViews,
      loadMessages: loadMessageViews,
      documentScans: documentScanViews,
      activity: buildActivity(loadRows, quoteRows, documentRows),
    };
  } catch (error) {
    console.error("[carrier-client-dashboard] loadClientDashboardDataUncached failed:", error);
    const message = error instanceof Error ? error.message : String(error);

    return errorDashboard(
      friendlySupabaseReachabilityError(message) ?? message ?? "Failed to load dashboard data."
    );
  }
}

function dashboardDataRevalidateSeconds(): number {
  const raw = process.env.DASHBOARD_DATA_REVALIDATE_SECONDS;

  if (raw !== undefined && raw !== "") {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= 15 && parsed <= 3600) {
      return parsed;
    }
  }

  return 30;
}

const readDashboardFromCache = unstable_cache(
  loadClientDashboardDataUncached,
  ["carrier-client-dashboard-v2"],
  { revalidate: dashboardDataRevalidateSeconds() }
);

export const getClientDashboardData = cache(readDashboardFromCache);

function buildAccountView(account: CarrierAccountRow): CarrierAccountView {
  return {
    headline: account.doing_business_as?.trim() || account.legal_name.trim(),
    legalName: account.legal_name,
    dba: account.doing_business_as?.trim() || null,
    mcNumber: account.mc_number?.trim() || "MC pending",
    dotNumber: account.dot_number?.trim() || "DOT pending",
    homeBase: formatLocation(account.home_base_city, account.home_base_state),
    equipmentTypes: account.equipment_types ?? [],
    serviceRegions: account.service_regions ?? [],
    preferredLanes: account.preferred_lanes ?? [],
    truckCount: `${account.truck_count ?? 0} trucks`,
    trailerCount: `${account.trailer_count ?? 0} trailers`,
    minimumRatePerMile: formatRatePerMileValue(account.minimum_rate_per_mile),
    targetRatePerMile: formatRatePerMileValue(account.target_rate_per_mile),
    notes: cleanText(account.notes),
    updatedLabel: formatShortDateTime(account.updated_at),
  };
}

function buildLoadView({
  account,
  load,
  quotes,
  documents,
}: {
  account: CarrierAccountRow;
  load: CarrierLoadRow;
  quotes: CarrierQuoteRow[];
  documents: CarrierDocumentRow[];
}): CarrierLoadView {
  const effectiveRate = firstNonNullNumber(load.booked_rate, load.offered_rate);
  const floor = toNumber(account.minimum_rate_per_mile);
  const rpm = ratePerMile(effectiveRate, load.miles);
  const riskBelowFloor = rpm !== null && floor !== null && rpm < floor;
  const summary =
    stringFromJson(recordFromJson(load.metadata).summary) ||
    `${titleCase(load.status.replace(/_/g, " "))} ${load.source ? `from ${titleCase(load.source)}` : "load"} in the carrier queue.`;

  const notes = [
    load.external_load_id ? `Ref ${load.external_load_id}` : null,
    riskBelowFloor && floor !== null && rpm !== null
      ? `${formatCurrency(floor - rpm, 2)}/mi under floor`
      : null,
    documents.some((item) => ["missing", "requested"].includes(item.status))
      ? `${documents.filter((item) => ["missing", "requested"].includes(item.status)).length} doc items still moving`
      : null,
    quotes[0] ? `Quote ${titleCase(quotes[0].quote_status.replace(/_/g, " "))}` : null,
    toNumber(load.target_margin) !== null
      ? `Target margin ${formatCurrency(toNumber(load.target_margin) ?? 0)}`
      : null,
  ].filter((item): item is string => Boolean(item));

  return {
    id: load.id,
    externalId: load.external_load_id?.trim() || "No external ref",
    lane: laneFromLoad(load),
    status: load.status,
    statusLabel: titleCase(load.status.replace(/_/g, " ")),
    pickupLabel: formatShortDateTime(load.pickup_at),
    deliveryLabel: formatShortDateTime(load.delivery_at),
    equipmentType: load.equipment_type?.trim() || "Unassigned equipment",
    sourceLabel: load.source ? titleCase(load.source) : "Manual",
    milesLabel: formatMiles(load.miles),
    rateLabel: formatMoney(load.booked_rate, load.offered_rate),
    rpmLabel: formatRatePerMileValue(rpm),
    marginLabel:
      toNumber(load.target_margin) !== null
        ? formatCurrency(toNumber(load.target_margin) ?? 0)
        : "No target margin",
    quoteCount: quotes.length,
    documentCount: documents.length,
    quoteStateLabel: summarizeQuoteState(quotes),
    documentStateLabel: summarizeDocumentState(documents),
    summary,
    notes,
    updatedLabel: formatRelativeTime(load.updated_at),
    tone: riskBelowFloor ? "danger" : toneFromLoadStatus(load.status),
  };
}

function buildQuoteView({
  account,
  quote,
  load,
}: {
  account: CarrierAccountRow;
  quote: CarrierQuoteRow;
  load: CarrierLoadRow | null;
}): CarrierQuoteView {
  const quotedRate = toNumber(quote.quoted_rate);
  const floor = firstNonNullNumber(quote.floor_rate, account.minimum_rate_per_mile);
  const target = firstNonNullNumber(quote.target_rate, account.target_rate_per_mile);
  const baseline = floor ?? target;
  const spread = quotedRate !== null && baseline !== null ? quotedRate - baseline : null;
  const status = titleCase(quote.quote_status.replace(/_/g, " "));

  return {
    id: quote.id,
    loadId: quote.carrier_load_id,
    lane: load ? laneFromLoad(load) : "Account-level quote",
    statusLabel: status,
    quotedRate: quotedRate !== null ? formatCurrency(quotedRate) : "No quote",
    floorRate: floor !== null ? formatCurrency(floor) : "No floor set",
    targetRate: target !== null ? formatCurrency(target) : "No target set",
    spreadLabel: formatSpread(spread, baseline === floor ? "floor" : "target"),
    sourceLabel: quote.source_channel ? titleCase(quote.source_channel) : "Manual",
    summary:
      stringFromJson(recordFromJson(quote.metadata).summary) ||
      `${status} on ${load ? laneFromLoad(load) : "carrier rate packet"}.`,
    createdLabel: formatRelativeTime(quote.updated_at),
    posture: summarizeQuotePosture(quotedRate, floor, target),
    tone: toneFromQuote(quotedRate, floor),
  };
}

function buildDocumentView({
  document,
  load,
}: {
  document: CarrierDocumentRow;
  load: CarrierLoadRow | null;
}): CarrierDocumentView {
  const metadata = recordFromJson(document.metadata);
  const missingItems = arrayFromJson(metadata.missing_items);

  return {
    id: document.id,
    loadId: document.carrier_load_id,
    title: titleCase(document.document_type),
    lane: load ? laneFromLoad(load) : "Account-level document",
    statusLabel: titleCase(document.status.replace(/_/g, " ")),
    summary:
      stringFromJson(metadata.summary) ||
      `${titleCase(document.document_type)} is ${document.status.replace(/_/g, " ")}.`,
    expiresLabel: document.expires_at ? formatShortDateTime(document.expires_at) : "No expiry on file",
    verifiedLabel: document.verified_at
      ? `Verified ${formatShortDateTime(document.verified_at)}`
      : "Awaiting verification",
    missingItems,
    updatedLabel: formatRelativeTime(document.updated_at),
    tone: toneFromDocumentStatus(document.status),
  };
}

function buildDriverView(driver: CarrierDriverRow): CarrierDriverView {
  const metadata = recordFromJson(driver.metadata);

  return {
    id: driver.id,
    name: driver.full_name,
    statusLabel: titleCase(driver.status.replace(/_/g, " ")),
    locationLabel: locationFromCurrentLocation(driver.current_location),
    equipmentType: driver.equipment_type?.trim() || "Equipment pending",
    contactLabel: [driver.phone, driver.email].filter(Boolean).join(" · ") || "No contact data",
    homeTerminal: driver.home_terminal?.trim() || "No terminal set",
    note:
      stringFromJson(metadata.note) ||
      stringFromJson(metadata.summary) ||
      "Driver record is live but richer dispatch context has not been synced yet.",
    tone: toneFromDriverStatus(driver.status),
  };
}

function buildTaskView({
  task,
  load,
  document,
  quote,
}: {
  task: CarrierTaskRow;
  load: CarrierLoadRow | null;
  document: CarrierDocumentRow | null;
  quote: CarrierQuoteRow | null;
}): CarrierTaskView {
  const metadata = recordFromJson(task.metadata);
  const taskType = titleCase(task.task_type.replace(/_/g, " "));

  return {
    id: task.id,
    status: task.status,
    statusLabel: titleCase(task.status.replace(/_/g, " ")),
    label:
      task.badge_label?.trim() ||
      (task.priority === "critical"
        ? "Urgent Risk"
        : task.priority === "high"
          ? "Action Required"
          : task.priority === "medium"
            ? "Operational Review"
            : "SLA Compliant"),
    context:
      load?.external_load_id?.trim() ||
      (load ? laneFromLoad(load) : null) ||
      (document ? titleCase(document.document_type) : null) ||
      (quote ? titleCase(quote.quote_status.replace(/_/g, " ")) : null) ||
      taskType,
    title: task.title.trim(),
    detail:
      cleanText(task.detail) ||
      stringFromJson(metadata.summary) ||
      `${taskType} task is ${task.status.replace(/_/g, " ")}.`,
    actionLabel: cleanText(task.action_label) || `Open ${taskType}`,
    dueLabel: task.due_at ? formatShortDateTime(task.due_at) : "No due date",
    tone: toneFromTask(task.priority, task.status),
  };
}

function buildLoadMessageView({
  message,
  load,
}: {
  message: CarrierLoadMessageRow;
  load: CarrierLoadRow | null;
}): CarrierLoadMessageView {
  return {
    id: message.id,
    loadId: message.carrier_load_id,
    role: messageRole(message.role),
    actorLabel:
      cleanText(message.actor_label) ||
      (message.role === "assistant"
        ? "Operations AI"
        : message.role === "operator"
          ? "Carrier Operator"
          : "System"),
    kindLabel: titleCase(message.message_kind.replace(/_/g, " ")),
    stamp: `${cleanText(message.actor_label) || (message.role === "assistant" ? "Operations AI" : message.role === "operator" ? "Operator" : "System")} / ${formatShortDateTime(message.created_at)}`,
    content:
      cleanText(message.body) ||
      (load ? `Update recorded for ${laneFromLoad(load)}.` : "Message recorded."),
    tone:
      message.role === "assistant"
        ? "warning"
        : message.role === "operator"
          ? "default"
          : "success",
  };
}

function buildDocumentScanView({
  scan,
  document,
}: {
  scan: CarrierDocumentScanRow;
  document: CarrierDocumentRow | null;
}): CarrierDocumentScanView {
  const metadata = recordFromJson(scan.metadata);

  return {
    id: scan.id,
    documentId: scan.carrier_document_id,
    loadId: scan.carrier_load_id,
    uploadName: cleanText(scan.upload_name) || (document ? titleCase(document.document_type) : "Upload"),
    statusLabel: titleCase(scan.scan_status.replace(/_/g, " ")),
    summary:
      cleanText(scan.summary) ||
      stringFromJson(metadata.summary) ||
      (document
        ? `${titleCase(document.document_type)} scan is ${scan.scan_status.replace(/_/g, " ")}.`
        : `Scan is ${scan.scan_status.replace(/_/g, " ")}.`),
    completedLabel: scan.completed_at
      ? formatShortDateTime(scan.completed_at)
      : formatShortDateTime(scan.updated_at),
    confidenceLabel: formatConfidence(scan.confidence),
    tone: toneFromScanStatus(scan.scan_status),
  };
}

function buildOverviewMetrics(
  account: CarrierAccountRow,
  loads: CarrierLoadRow[],
  documents: CarrierDocumentRow[],
  quotes: CarrierQuoteRow[],
  drivers: CarrierDriverRow[]
): MetricItem[] {
  const activeLoadCount = loads.filter((item) =>
    ["open", "quoted", "booked", "in_transit"].includes(item.status)
  ).length;
  const pendingDocs = documents.filter((item) =>
    ["missing", "requested", "received"].includes(item.status)
  ).length;
  const liveQuotes = quotes.filter((item) =>
    ["proposed", "pending_docs", "countered"].includes(item.quote_status)
  ).length;
  const availableDrivers = drivers.filter((item) => item.status === "available").length;
  const syncedDrivers = drivers.length;

  return [
    {
      label: "Active loads",
      value: String(activeLoadCount),
      detail: `${loads.filter((item) => item.status === "quoted").length} quoted · ${loads.filter((item) => item.status === "booked").length} booked`,
      tone: activeLoadCount > 0 ? "success" : "default",
    },
    {
      label: "Quote queue",
      value: String(liveQuotes),
      detail: `${quotes.length} total carrier asks`,
      tone: liveQuotes > 0 ? "warning" : "default",
    },
    {
      label: "Docs in chase",
      value: String(pendingDocs),
      detail: `${documents.filter((item) => item.status === "missing").length} missing items`,
      tone: pendingDocs > 0 ? "warning" : "success",
    },
    {
      label: "Fleet sync",
      value: syncedDrivers > 0 ? `${availableDrivers}/${syncedDrivers}` : `${account.truck_count ?? 0}`,
      detail: syncedDrivers > 0 ? "available drivers" : "trucks on account",
      tone: syncedDrivers > 0 ? "success" : "default",
    },
  ];
}

function buildPipeline(loads: CarrierLoadRow[]): MetricItem[] {
  const statuses = ["open", "quoted", "booked", "in_transit", "delivered"] as const;

  return statuses.map((status) => ({
    label: titleCase(status.replace(/_/g, " ")),
    value: String(loads.filter((item) => item.status === status).length),
    tone:
      status === "delivered"
        ? "success"
        : status === "open" || status === "quoted"
          ? "warning"
          : "default",
  }));
}

function buildRatePulse(account: CarrierAccountRow, loads: CarrierLoadRow[]): MetricItem[] {
  const rpmValues = loads
    .map((item) => ratePerMile(firstNonNullNumber(item.booked_rate, item.offered_rate), item.miles))
    .filter((value): value is number => value !== null);
  const averageRpm =
    rpmValues.length > 0 ? rpmValues.reduce((sum, value) => sum + value, 0) / rpmValues.length : null;
  const bestBooked = loads
    .map((item) => ratePerMile(item.booked_rate, item.miles))
    .filter((value): value is number => value !== null)
    .sort((left, right) => right - left)[0] ?? null;

  return [
    {
      label: "Floor RPM",
      value: formatRatePerMileValue(account.minimum_rate_per_mile),
      tone: "danger",
    },
    {
      label: "Target RPM",
      value: formatRatePerMileValue(account.target_rate_per_mile),
      tone: "success",
    },
    {
      label: "Pipeline average",
      value: averageRpm !== null ? formatRatePerMileValue(averageRpm) : "—",
      tone: averageRpm !== null ? "default" : "warning",
    },
    {
      label: "Best booked",
      value: bestBooked !== null ? formatRatePerMileValue(bestBooked) : "—",
      tone: bestBooked !== null ? "success" : "default",
    },
  ];
}

function buildAlerts(
  account: CarrierAccountRow,
  loads: CarrierLoadRow[],
  documents: CarrierDocumentRow[],
  quotes: CarrierQuoteRow[],
  drivers: CarrierDriverRow[]
): AlertView[] {
  const alerts: AlertView[] = [];
  const floor = toNumber(account.minimum_rate_per_mile);

  for (const load of loads) {
    const rpm = ratePerMile(firstNonNullNumber(load.booked_rate, load.offered_rate), load.miles);
    if (rpm !== null && floor !== null && rpm < floor) {
      alerts.push({
        id: `load-floor-${load.id}`,
        label: "Rate floor",
        title: `${laneFromLoad(load)} is under floor`,
        detail: `${formatRatePerMileValue(rpm)} against a ${formatRatePerMileValue(floor)} floor.`,
        tone: "danger",
      });
    }
  }

  for (const document of documents.filter((item) => ["missing", "requested"].includes(item.status))) {
    const metadata = recordFromJson(document.metadata);
    alerts.push({
      id: `document-${document.id}`,
      label: "Document chase",
      title: `${titleCase(document.document_type)} is ${document.status.replace(/_/g, " ")}`,
      detail:
        stringFromJson(metadata.summary) ||
        `${titleCase(document.document_type)} still needs dispatch follow-through.`,
      tone: document.status === "missing" ? "danger" : "warning",
    });
  }

  for (const quote of quotes.filter((item) => item.quote_status === "pending_docs")) {
    alerts.push({
      id: `quote-${quote.id}`,
      label: "Release blocker",
      title: "Quote is parked on documents",
      detail:
        stringFromJson(recordFromJson(quote.metadata).summary) ||
        "Carrier packet is ready on price but not ready on paperwork.",
      tone: "warning",
    });
  }

  if (drivers.length === 0) {
    alerts.push({
      id: "drivers-missing",
      label: "Fleet sync",
      title: "No live driver records yet",
      detail: "The dashboard is connected, but driver presence has not been synced into carrier_drivers.",
      tone: "warning",
    });
  }

  return alerts.slice(0, 6);
}

function buildActivity(
  loads: CarrierLoadRow[],
  quotes: CarrierQuoteRow[],
  documents: CarrierDocumentRow[]
): ActivityView[] {
  const items: Array<ActivityView & { sortAt: string }> = [];

  for (const load of loads) {
    items.push({
      id: `load-${load.id}`,
      label: "Load",
      title: `${titleCase(load.status.replace(/_/g, " "))} · ${laneFromLoad(load)}`,
      detail: `${formatMoney(load.booked_rate, load.offered_rate)} · ${load.source ? titleCase(load.source) : "Manual feed"}`,
      timestamp: formatRelativeTime(load.updated_at),
      tone: toneFromLoadStatus(load.status),
      sortAt: load.updated_at,
    });
  }

  for (const quote of quotes) {
    items.push({
      id: `quote-${quote.id}`,
      label: "Rate",
      title: `Quote ${titleCase(quote.quote_status.replace(/_/g, " "))}`,
      detail:
        stringFromJson(recordFromJson(quote.metadata).summary) ||
        `${formatCurrency(toNumber(quote.quoted_rate) ?? 0)} through ${quote.source_channel ? titleCase(quote.source_channel) : "manual entry"}.`,
      timestamp: formatRelativeTime(quote.updated_at),
      tone: toneFromQuote(toNumber(quote.quoted_rate), toNumber(quote.floor_rate)),
      sortAt: quote.updated_at,
    });
  }

  for (const document of documents) {
    items.push({
      id: `document-${document.id}`,
      label: "Docs",
      title: `${titleCase(document.document_type)} ${document.status.replace(/_/g, " ")}`,
      detail:
        stringFromJson(recordFromJson(document.metadata).summary) ||
        `${titleCase(document.document_type)} changed to ${document.status.replace(/_/g, " ")}.`,
      timestamp: formatRelativeTime(document.updated_at),
      tone: toneFromDocumentStatus(document.status),
      sortAt: document.updated_at,
    });
  }

  return items
    .sort((left, right) => right.sortAt.localeCompare(left.sortAt))
    .slice(0, 10)
    .map(({ sortAt, ...item }) => {
      void sortAt;
      return item;
    });
}

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[carrier-client-dashboard] Missing Supabase env: set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL and one of SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
    }

    return null;
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function groupBy<T>(items: T[], keyGetter: (item: T) => string) {
  const map = new Map<string, T[]>();

  for (const item of items) {
    const key = keyGetter(item);
    const bucket = map.get(key);

    if (bucket) {
      bucket.push(item);
    } else {
      map.set(key, [item]);
    }
  }

  return map;
}

function recordFromJson(value: Json | null | undefined): JsonRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value as JsonRecord;
}

function arrayFromJson(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim());
}

function stringFromJson(value: Json | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function toNumber(value: NumericLike | undefined): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function firstNonNullNumber(...values: Array<NumericLike | undefined>): number | null {
  for (const value of values) {
    const parsed = toNumber(value);
    if (parsed !== null) {
      return parsed;
    }
  }

  return null;
}

function ratePerMile(rate: NumericLike | undefined, miles: NumericLike | undefined): number | null {
  const rateValue = toNumber(rate);
  const milesValue = toNumber(miles);

  if (rateValue === null || milesValue === null || milesValue <= 0) {
    return null;
  }

  return rateValue / milesValue;
}

function formatCurrency(value: number, digits = 0): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}

function formatMoney(primary: NumericLike | undefined, fallback?: NumericLike | undefined): string {
  const value = firstNonNullNumber(primary, fallback);
  return value !== null ? formatCurrency(value) : "No rate on file";
}

function formatRatePerMileValue(value: NumericLike | undefined): string {
  const parsed = toNumber(value);
  return parsed !== null ? `${formatCurrency(parsed, 2)}/mi` : "—";
}

function formatSpread(value: number | null, baselineLabel: string): string {
  if (value === null) {
    return `No ${baselineLabel} benchmark`;
  }

  if (value === 0) {
    return `On ${baselineLabel}`;
  }

  return `${formatCurrency(Math.abs(value))} ${value > 0 ? "over" : "under"} ${baselineLabel}`;
}

function formatMiles(value: NumericLike | undefined): string {
  const parsed = toNumber(value);
  return parsed !== null ? `${Math.round(parsed).toLocaleString("en-US")} mi` : "Miles pending";
}

function formatLocation(city: string | null | undefined, state: string | null | undefined): string {
  return [city?.trim(), state?.trim()].filter(Boolean).join(", ") || "No location set";
}

function laneFromLoad(load: CarrierLoadRow): string {
  return `${formatLocation(load.origin_city, load.origin_state)} -> ${formatLocation(load.destination_city, load.destination_state)}`;
}

function locationFromCurrentLocation(value: Json): string {
  const current = recordFromJson(value);
  const city = stringFromJson(current.city);
  const state = stringFromJson(current.state);
  const label = [city, state].filter(Boolean).join(", ");

  return label || "Awaiting GPS sync";
}

function summarizeQuoteState(quotes: CarrierQuoteRow[]): string {
  if (quotes.length === 0) {
    return "No quote";
  }

  return titleCase(quotes[0].quote_status.replace(/_/g, " "));
}

function summarizeDocumentState(documents: CarrierDocumentRow[]): string {
  if (documents.length === 0) {
    return "No docs";
  }

  const missing = documents.filter((item) => item.status === "missing").length;
  const requested = documents.filter((item) => item.status === "requested").length;
  const received = documents.filter((item) => item.status === "received").length;

  if (missing > 0) {
    return `${missing} missing`;
  }

  if (requested > 0) {
    return `${requested} requested`;
  }

  if (received > 0) {
    return `${received} received`;
  }

  return `${documents.length} approved`;
}

function summarizeQuotePosture(
  quotedRate: number | null,
  floorRate: number | null,
  targetRate: number | null
): string {
  if (quotedRate === null) {
    return "No quoted rate";
  }

  if (floorRate !== null && quotedRate < floorRate) {
    return "Below carrier floor";
  }

  if (targetRate !== null && quotedRate >= targetRate) {
    return "On target";
  }

  if (floorRate !== null && quotedRate >= floorRate) {
    return "Safe over floor";
  }

  return "Needs operator review";
}

function toneFromLoadStatus(status: string): Tone {
  if (status === "delivered" || status === "in_transit") {
    return "success";
  }

  if (status === "open" || status === "quoted") {
    return "warning";
  }

  if (status === "cancelled") {
    return "danger";
  }

  return "default";
}

function toneFromQuote(quotedRate: number | null, floorRate: number | null): Tone {
  if (quotedRate !== null && floorRate !== null && quotedRate < floorRate) {
    return "danger";
  }

  if (quotedRate !== null && floorRate !== null && quotedRate >= floorRate) {
    return "success";
  }

  return "warning";
}

function toneFromDocumentStatus(status: string): Tone {
  if (status === "approved") {
    return "success";
  }

  if (status === "missing" || status === "rejected") {
    return "danger";
  }

  if (status === "requested") {
    return "warning";
  }

  return "default";
}

function toneFromDriverStatus(status: string): Tone {
  if (status === "available") {
    return "success";
  }

  if (status === "offline") {
    return "danger";
  }

  if (status === "under_load") {
    return "warning";
  }

  return "default";
}

function toneFromTask(priority: string, status: string): Tone {
  if (status === "blocked") {
    return "danger";
  }

  if (status === "done") {
    return "success";
  }

  if (priority === "critical") {
    return "danger";
  }

  if (priority === "high") {
    return "warning";
  }

  return "default";
}

function toneFromScanStatus(status: string): Tone {
  if (status === "verified") {
    return "success";
  }

  if (status === "rejected" || status === "failed") {
    return "danger";
  }

  if (status === "processing" || status === "queued") {
    return "warning";
  }

  return "default";
}

function messageRole(value: string): "system" | "operator" | "assistant" {
  if (value === "assistant") {
    return "assistant";
  }

  if (value === "operator") {
    return "operator";
  }

  return "system";
}

function formatShortDateTime(value: string | null | undefined): string {
  if (!value) {
    return "No timestamp";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatRelativeTime(value: string | null | undefined): string {
  if (!value) {
    return "No recent activity";
  }

  const milliseconds = new Date(value).getTime() - Date.now();
  const minutes = Math.round(milliseconds / 60000);
  const formatter = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });

  if (Math.abs(minutes) < 60) {
    return formatter.format(minutes, "minute");
  }

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 48) {
    return formatter.format(hours, "hour");
  }

  const days = Math.round(hours / 24);
  return formatter.format(days, "day");
}

function formatConfidence(value: NumericLike | undefined): string {
  const parsed = toNumber(value);

  if (parsed === null) {
    return "No confidence score";
  }

  return `${Math.round(parsed * 100)}% confidence`;
}

function cleanText(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function friendlySupabaseReachabilityError(raw: string | undefined): string | null {
  if (!raw) {
    return null;
  }

  const trimmed = raw.trimStart();
  const lower = raw.toLowerCase();

  if (
    trimmed.startsWith("<!") ||
    trimmed.startsWith("<html") ||
    (lower.includes("521") && lower.includes("web server")) ||
    (lower.includes("cloudflare") && lower.includes("error code"))
  ) {
    return "Supabase is reachable from the dashboard URL, but the API origin is currently down. Check project health in Supabase and retry in a few minutes.";
  }

  if (raw.length > 600) {
    return "Supabase returned a non-JSON error page instead of table data.";
  }

  return null;
}
