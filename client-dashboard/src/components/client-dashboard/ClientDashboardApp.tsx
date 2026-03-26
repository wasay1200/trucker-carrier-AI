"use client";

import { startTransition, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  CloudUpload,
  Database,
  Download,
  FileText,
  Info,
  ListChecks,
  MapPin,
  Menu,
  RefreshCw,
  Send,
  Truck,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type {
  CarrierDocumentView,
  CarrierDocumentScanView,
  CarrierLoadView,
  CarrierLoadMessageView,
  CarrierQuoteView,
  DashboardData,
  Tone,
} from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

export type TabId = "loads" | "tasks" | "documents";

const TAB_CONFIG: Record<
  TabId,
  {
    label: string;
    shortLabel: string;
    icon: LucideIcon;
  }
> = {
  loads: {
    label: "Loads",
    shortLabel: "Loads",
    icon: Truck,
  },
  tasks: {
    label: "Tasks",
    shortLabel: "Tasks",
    icon: ClipboardList,
  },
  documents: {
    label: "Docs",
    shortLabel: "Docs",
    icon: FileText,
  },
};

type AppProps = {
  data: DashboardData;
  initialTab: TabId;
  basePath: string;
};

type TaskView = {
  id: string;
  label: string;
  context: string;
  title: string;
  detail: string;
  actionLabel: string;
  tone: Tone;
};

function buildTabHref(basePath: string, tab: TabId) {
  return `${basePath}?tab=${tab}`;
}

function progressFromStatus(status: string) {
  if (status === "delivered") {
    return 100;
  }

  if (status === "in_transit") {
    return 88;
  }

  if (status === "booked") {
    return 60;
  }

  if (status === "quoted") {
    return 38;
  }

  return 18;
}

function buildTaskItems(data: DashboardData): TaskView[] {
  if (data.tasks.length > 0) {
    return data.tasks
      .filter((item) => !["done", "dismissed"].includes(item.status))
      .map((item) => ({
        id: item.id,
        label: item.label,
        context: item.context,
        title: item.title,
        detail:
          item.dueLabel !== "No due date"
            ? `${item.detail} Due ${item.dueLabel}.`
            : item.detail,
        actionLabel: item.actionLabel,
        tone: item.tone,
      }))
      .slice(0, 6);
  }

  const alerts = data.overview.alerts.map((alert) => ({
    id: `alert-${alert.id}`,
    label: alert.label,
    context: "Carrier Queue",
    title: alert.title,
    detail: alert.detail,
    actionLabel:
      alert.label === "Document chase"
        ? "Resolve Document"
        : alert.label === "Rate floor"
          ? "Review Rate"
          : alert.label === "Release blocker"
            ? "Approve Release"
            : "Open Task",
    tone: alert.tone,
  }));

  const documentTasks = data.documents
    .filter((item) => item.statusLabel !== "Approved")
    .map((item) => ({
      id: `document-${item.id}`,
      label:
        item.tone === "danger"
          ? "Urgent Risk"
          : item.tone === "warning"
            ? "AI Suggestion"
            : "SLA Compliant",
      context: item.lane,
      title:
        item.title === "Rate Confirmation"
          ? "Confirm Rate Packet"
          : item.title === "Insurance Certificate"
            ? "Verify Insurance Renewal"
            : `Resolve ${item.title}`,
      detail: item.summary,
      actionLabel:
        item.title === "Proof Of Delivery" ? "Upload POD" : `Open ${item.title}`,
      tone: item.tone,
    }));

  const loadTasks = data.loads
    .filter((item) => item.tone !== "success")
    .map((item) => ({
      id: `load-${item.id}`,
      label:
        item.tone === "danger"
          ? "Urgent Risk"
          : item.quoteStateLabel === "Pending Docs"
            ? "AI Suggestion"
            : "Operational Review",
      context: item.externalId,
      title:
        item.documentStateLabel.includes("missing")
          ? "Clear Missing Load Packet"
          : item.quoteStateLabel !== "No quote"
            ? "Review Quote Coverage"
            : "Confirm Load Handshake",
      detail: `${item.lane}. ${item.summary}`,
      actionLabel:
        item.documentStateLabel.includes("missing") ? "Resolve Packet" : "Open Load",
      tone: item.tone,
    }));

  return [...alerts, ...documentTasks, ...loadTasks].slice(0, 6);
}

export default function ClientDashboardApp({
  data,
  initialTab,
  basePath,
}: AppProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const [selectedLoadId, setSelectedLoadId] = useState<string | null>(
    data.loads[0]?.id ?? null
  );
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    data.documents[0]?.id ?? null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedLoad =
    data.loads.find((item) => item.id === selectedLoadId) ?? data.loads[0] ?? null;
  const selectedDocument =
    data.documents.find((item) => item.id === selectedDocumentId) ??
    data.documents[0] ??
    null;
  const linkedDocs = selectedLoad
    ? data.documents.filter((item) => item.loadId === selectedLoad.id)
    : [];
  const linkedQuotes = selectedLoad
    ? data.quotes.filter((item) => item.loadId === selectedLoad.id)
    : [];
  const selectedLoadMessages = selectedLoad
    ? data.loadMessages.filter((item) => item.loadId === selectedLoad.id)
    : [];
  const selectedDocumentScans = selectedDocument
    ? data.documentScans.filter((item) => item.documentId === selectedDocument.id)
    : [];
  const taskItems = buildTaskItems(data);

  function handleTabChange(tab: TabId) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    startTransition(() => {
      router.replace(buildTabHref(basePath, tab), { scroll: false });
    });
  }

  return (
    <div className="min-h-screen bg-[color:var(--background)] text-[color:var(--foreground)]">
      <div className="flex min-h-screen md:items-start">
        <DesktopSidebar
          activeTab={activeTab}
          data={data}
          onTabChange={handleTabChange}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileHeader
            activeTab={activeTab}
            data={data}
            mobileMenuOpen={mobileMenuOpen}
            onMenuToggle={() => setMobileMenuOpen((value) => !value)}
            onTabChange={handleTabChange}
          />

          <ConnectionStrip data={data} />

          {activeTab === "tasks" ? (
            <TasksView data={data} taskItems={taskItems} />
          ) : null}

          {activeTab === "documents" ? (
            <DocumentsView
              data={data}
              selectedDocument={selectedDocument}
              selectedDocumentScans={selectedDocumentScans}
              onSelectDocument={setSelectedDocumentId}
            />
          ) : null}

          {activeTab === "loads" ? (
            <LoadsView
              data={data}
              selectedLoad={selectedLoad}
              linkedDocs={linkedDocs}
              loadMessages={selectedLoadMessages}
              linkedQuotes={linkedQuotes}
              onSelectLoad={setSelectedLoadId}
            />
          ) : null}

          <MobileBottomNav activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      </div>
    </div>
  );
}

function DesktopSidebar({
  activeTab,
  data,
  onTabChange,
}: {
  activeTab: TabId;
  data: DashboardData;
  onTabChange: (tab: TabId) => void;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 self-start border-r-2 border-zinc-900 bg-white/95 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur md:flex md:flex-col">
      <div className="px-6 py-8">
        <div className="mb-12 text-xl font-bold tracking-tighter text-zinc-900 uppercase">
          FREIGHT_PORTAL
        </div>
        <nav className="flex flex-col gap-2 font-medium tracking-tight">
          {(Object.keys(TAB_CONFIG) as TabId[]).map((tab) => {
            const item = TAB_CONFIG[tab];
            const Icon = item.icon;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 text-left transition-all duration-100",
                  activeTab === tab
                    ? "border-l-4 border-zinc-900 bg-zinc-100 text-zinc-900 shadow-[8px_8px_0_0_rgba(27,27,27,0.04)]"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 hover:-translate-y-px"
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t-2 border-zinc-900 p-6">
        <div className="border border-zinc-900 bg-zinc-50 p-4 shadow-[8px_8px_0_0_rgba(27,27,27,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-500">
                {data.source === "live" ? "Live Supabase" : "Sync Issue"}
              </div>
              <div className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-zinc-900">
                {data.account.headline}
              </div>
            </div>
            <div
              className={cn(
                "h-3 w-3 rounded-full",
                data.source === "live"
                  ? "bg-[color:var(--tertiary)]"
                  : "bg-[color:var(--error)]"
              )}
            />
          </div>
          <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
            carrier_* only · synced {data.fetchedAtLabel}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <SidebarMiniStat label="Loads" value={String(data.loads.length)} />
            <SidebarMiniStat label="Docs" value={String(data.documents.length)} />
            <SidebarMiniStat label="Rates" value={String(data.quotes.length)} />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4">
          <Bell className="size-5 text-zinc-800" />
          <CircleUserRound className="size-6 text-zinc-800" />
        </div>
      </div>
    </aside>
  );
}

function MobileHeader({
  activeTab,
  data,
  mobileMenuOpen,
  onMenuToggle,
  onTabChange,
}: {
  activeTab: TabId;
  data: DashboardData;
  mobileMenuOpen: boolean;
  onMenuToggle: () => void;
  onTabChange: (tab: TabId) => void;
}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-zinc-900 bg-white/95 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="text-lg font-bold tracking-tighter text-zinc-900 uppercase">
            FREIGHT_PORTAL
          </div>
          <div className="flex items-center gap-4">
            <Bell className="size-5 text-zinc-800" />
            <button type="button" onClick={onMenuToggle}>
              <Menu className="size-5 text-zinc-800" />
            </button>
          </div>
        </div>
      </header>

      {mobileMenuOpen ? (
        <div className="border-b-2 border-zinc-900 bg-white/95 px-4 py-4 supports-[backdrop-filter]:bg-white/85 supports-[backdrop-filter]:backdrop-blur md:hidden">
          <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-500">
            {data.account.headline}
          </div>
          <div className="space-y-2">
            {(Object.keys(TAB_CONFIG) as TabId[]).map((tab) => {
              const item = TAB_CONFIG[tab];
              const Icon = item.icon;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange(tab)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-3 text-left",
                    activeTab === tab
                      ? "bg-zinc-100 text-zinc-900"
                      : "text-zinc-500"
                  )}
                >
                  <Icon className="size-5" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </>
  );
}

function ConnectionStrip({ data }: { data: DashboardData }) {
  if (data.source === "error") {
    return (
      <div className="border-b border-[color:var(--error)] bg-[color:var(--error-container)]">
        <div className="mx-auto flex w-full max-w-screen-2xl items-start gap-3 px-6 py-3">
          <TriangleAlert className="mt-0.5 size-4 text-[color:var(--on-error-container)]" />
          <div>
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-[color:var(--on-error-container)]">
              Database Check Required
            </p>
            <p className="mt-1 text-sm text-[color:var(--on-error-container)]">
              {data.loadError ?? "Carrier dashboard data could not be loaded."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-[color:var(--outline)] bg-[color:var(--surface-container-lowest)]">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-3 px-6 py-3 text-[0.6875rem] font-bold uppercase tracking-[0.18em]">
        <span className="inline-flex items-center gap-2 text-[color:var(--tertiary)]">
          <CheckCircle2 className="size-4" />
          Live Supabase
        </span>
        <span className="text-[color:var(--outline)]">carrier_* tables only</span>
        <span className="text-[color:var(--foreground)]">{data.loads.length} loads</span>
        <span className="text-[color:var(--foreground)]">{data.documents.length} docs</span>
        <span className="text-[color:var(--foreground)]">{data.quotes.length} rates</span>
        <span className="inline-flex items-center gap-2 text-[color:var(--outline)]">
          <Database className="size-4" />
          Synced {data.fetchedAtLabel}
        </span>
      </div>
    </div>
  );
}

function TasksView({
  data,
  taskItems,
}: {
  data: DashboardData;
  taskItems: TaskView[];
}) {
  const activeLoads = data.loads.length;
  const urgentActions = taskItems.filter((item) => item.tone === "danger").length;
  const complianceRate = data.documents.length
    ? Math.round(
        (data.documents.filter(
          (item) =>
            item.statusLabel === "Approved" || item.statusLabel === "Received"
        ).length /
          data.documents.length) *
          100
      )
    : 0;
  const quoteCoverage = data.loads.length
    ? Math.round(
        (data.loads.filter((item) => item.quoteCount > 0).length / data.loads.length) *
          100
      )
    : 0;
  const activeDrivers = data.drivers.length
    ? `${data.drivers.filter((item) => item.statusLabel === "Available").length}/${data.drivers.length}`
    : data.account.truckCount.replace(" trucks", "");

  return (
    <main className="mx-auto mb-24 w-full max-w-4xl px-6 py-12 md:mb-12">
      <section className="mb-12">
        <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--secondary)]">
          Operational Command
        </p>
        <h1 className="mb-4 text-5xl font-extrabold tracking-tighter text-[color:var(--foreground)]">
          Pending Tasks
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-[color:var(--surface-container)] px-3 py-1">
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest">
              Active Loads: {activeLoads}
            </span>
          </div>
          <div className="bg-[color:var(--error-container)] px-3 py-1 text-[color:var(--on-error-container)]">
            <span className="text-[0.6875rem] font-bold uppercase tracking-widest">
              Urgent Actions: {urgentActions}
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-1">
        {taskItems.map((task) => (
          <div
            key={task.id}
            className={cn(
              "group flex flex-col items-start justify-between gap-6 border-l-4 bg-[color:var(--surface-container-lowest)] p-8 ring-1 ring-inset ring-[color:var(--outline)]/10 transition-all hover:bg-[color:var(--surface-container-low)] md:flex-row md:items-center",
              taskBorder(task.tone)
            )}
          >
            <div className="flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <span className={cn("px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-widest", taskTag(task.tone))}>
                  {task.label}
                </span>
                <span className="text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                  {task.context}
                </span>
              </div>
              <h2 className="mb-2 text-2xl font-bold tracking-tight text-[color:var(--foreground)]">
                {task.title}
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[color:var(--muted-foreground)]">
                {task.detail}
              </p>
            </div>
            <div className="mt-2 md:mt-0">
              <button
                type="button"
                className={cn(
                  "px-8 py-4 text-xs font-bold uppercase tracking-widest shadow-sm transition-all active:scale-95",
                  taskButton(task.tone)
                )}
              >
                {task.actionLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      <section className="mt-16 grid grid-cols-1 gap-1 md:grid-cols-3">
        <MetricBlock label="Docs Verified" value={`${complianceRate}%`} />
        <MetricBlock label="Quote Coverage" value={`${quoteCoverage}%`} />
        <MetricBlock label="Active Drivers" value={activeDrivers} />
      </section>
    </main>
  );
}

function DocumentsView({
  data,
  selectedDocument,
  selectedDocumentScans,
  onSelectDocument,
}: {
  data: DashboardData;
  selectedDocument: CarrierDocumentView | null;
  selectedDocumentScans: CarrierDocumentScanView[];
  onSelectDocument: (id: string) => void;
}) {
  const verifiedPercent = data.documents.length
    ? Math.round(
        (data.documents.filter(
          (item) =>
            item.statusLabel === "Approved" || item.statusLabel === "Received"
        ).length /
          data.documents.length) *
          100
      )
    : 0;

  return (
    <>
      <main className="mx-auto w-full max-w-screen-2xl px-6 py-12">
        <div className="mb-12 border-l-4 border-[color:var(--primary)] pl-6">
          <span className="mb-2 block text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--primary)]">
            Compliance Overview
          </span>
          <div className="flex flex-wrap items-baseline gap-4">
            <h1 className="text-[3.5rem] font-bold leading-tight tracking-tighter text-[color:var(--foreground)]">
              {verifiedPercent}%
            </h1>
            <p className="text-lg font-semibold uppercase tracking-tight text-[color:var(--outline)]">
              Verified Fleet Documentation
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="border border-[color:var(--outline)] bg-[color:var(--surface-container-lowest)] lg:col-span-7">
            <div className="bg-[color:var(--primary)] px-6 py-4">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-white">
                <ListChecks className="size-4" />
                Required Documents
              </h2>
            </div>
            <div className="divide-y divide-[color:var(--outline)]/20">
              {data.documents.map((document) => (
                <button
                  key={document.id}
                  type="button"
                  onClick={() => onSelectDocument(document.id)}
                  className={cn(
                    "group flex w-full items-center justify-between px-6 py-5 text-left transition-colors hover:bg-[color:var(--surface-container-low)]",
                    selectedDocument?.id === document.id
                      ? "bg-[color:var(--surface-container-low)]"
                      : ""
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn("flex h-12 w-12 items-center justify-center", docIconSurface(document.tone))}>
                      {document.tone === "danger" ? (
                        <TriangleAlert className="size-5 text-[color:var(--error)]" />
                      ) : document.tone === "warning" ? (
                        <RefreshCw className="size-5 text-[color:var(--secondary)]" />
                      ) : (
                        <CheckCircle2 className="size-5 text-[color:var(--tertiary)]" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold uppercase tracking-tight text-[color:var(--foreground)]">
                        {document.title}
                      </h3>
                      <p className="text-sm text-[color:var(--outline)]">
                        {document.lane}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className={cn("px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest", docBadge(document.tone))}>
                      {document.statusLabel}
                    </span>
                    <ChevronRight className="size-4 text-[color:var(--outline)]" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-8 lg:col-span-5">
            <div className="group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden border-2 border-dashed border-[color:var(--outline)] bg-[color:var(--surface-container-lowest)] p-12 text-center transition-colors hover:border-[color:var(--secondary)]">
              <div className="absolute inset-0 bg-[color:var(--secondary)]/5 opacity-0 transition-opacity group-hover:opacity-100" />
              <CloudUpload className="mb-4 size-12 text-[color:var(--outline)] transition-transform group-hover:-translate-y-1 group-hover:text-[color:var(--secondary)]" />
              <h2 className="mb-2 text-sm font-bold uppercase tracking-widest text-[color:var(--foreground)]">
                Drop Files Here
              </h2>
              <p className="mb-8 text-sm text-[color:var(--outline)]">
                PDF, JPG, or PNG
              </p>
              <button
                type="button"
                className="bg-[color:var(--primary)] px-8 py-3 font-bold uppercase tracking-widest text-white transition-all active:scale-95"
              >
                Select File
              </button>
            </div>

            <div className="border border-[color:var(--outline)] bg-[color:var(--surface-container-high)] p-6">
              <h3 className="mb-4 flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--secondary)]">
                <Info className="size-4" />
                Upload Guidelines
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm font-medium text-[color:var(--foreground)]">
                  <span className="text-[color:var(--tertiary)]">01</span>
                  Ensure all four corners of the document are visible.
                </li>
                <li className="flex gap-3 text-sm font-medium text-[color:var(--foreground)]">
                  <span className="text-[color:var(--tertiary)]">02</span>
                  Avoid glare so AI extraction stays clean.
                </li>
                <li className="flex gap-3 text-sm font-medium text-[color:var(--foreground)]">
                  <span className="text-[color:var(--tertiary)]">03</span>
                  Missing packet items should be uploaded before payment release.
                </li>
              </ul>
            </div>

            {selectedDocument ? (
              <div className="border border-[color:var(--outline)] bg-white p-6">
                <h4 className="text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                  Selected Document
                </h4>
                <div className="mt-4 space-y-2">
                  <p className="text-lg font-bold tracking-tight text-[color:var(--foreground)]">
                    {selectedDocument.title}
                  </p>
                  <p className="text-sm text-[color:var(--muted-foreground)]">
                    {selectedDocument.summary}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                    {selectedDocument.expiresLabel}
                  </p>
                  {selectedDocumentScans[0] ? (
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                      Latest scan: {selectedDocumentScans[0].statusLabel} · {selectedDocumentScans[0].completedLabel}
                    </p>
                  ) : null}
                  {selectedDocument.missingItems.length > 0 ? (
                    <div className="pt-2">
                      {selectedDocument.missingItems.map((item) => (
                        <div
                          key={item}
                          className="mt-2 border border-[color:var(--outline)] bg-[color:var(--surface-container-low)] px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[color:var(--outline)]"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="border-t-2 border-[color:var(--foreground)] pt-4">
              <h4 className="mb-4 text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                Latest Scan Results
              </h4>
              {data.documentScans.length > 0 ? (
                <div className="space-y-3">
                  {data.documentScans.slice(0, 3).map((scan) => (
                    <div key={scan.id} className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase">
                        <span className="text-[color:var(--foreground)]">
                          {scan.uploadName}
                        </span>
                        <span
                          className={cn(
                            scan.tone === "success"
                              ? "text-[color:var(--tertiary)]"
                              : scan.tone === "warning"
                                ? "text-[color:var(--secondary)]"
                                : scan.tone === "danger"
                                  ? "text-[color:var(--error)]"
                                  : "text-[color:var(--outline)]"
                          )}
                        >
                          {scan.statusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[color:var(--muted-foreground)]">
                        {scan.summary}
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                        <span>{scan.completedLabel}</span>
                        <span>{scan.confidenceLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-dashed border-[color:var(--outline)] bg-white px-4 py-6 text-sm text-[color:var(--muted-foreground)]">
                  No scan activity has been written to <span className="font-semibold text-[color:var(--foreground)]">carrier_document_scans</span> yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <button
        type="button"
        className="fixed bottom-20 right-6 z-40 flex h-14 w-14 items-center justify-center bg-[color:var(--secondary)] text-white shadow-xl transition-all active:scale-90 md:bottom-8"
      >
        <Upload className="size-5" />
      </button>
    </>
  );
}

function LoadsView({
  data,
  selectedLoad,
  linkedDocs,
  loadMessages,
  linkedQuotes,
  onSelectLoad,
}: {
  data: DashboardData;
  selectedLoad: CarrierLoadView | null;
  linkedDocs: CarrierDocumentView[];
  loadMessages: CarrierLoadMessageView[];
  linkedQuotes: CarrierQuoteView[];
  onSelectLoad: (id: string) => void;
}) {
  const progress = progressFromStatus(selectedLoad?.status ?? "open");
  const primaryDoc = linkedDocs[0] ?? data.documents[0] ?? null;
  const primaryQuote = linkedQuotes[0] ?? data.quotes[0] ?? null;

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
      <section className="flex min-h-0 flex-1 flex-col border-r border-[color:var(--outline-variant)]/30 bg-[color:var(--surface-container-lowest)] md:flex-[2]">
        <div className="border-b border-[color:var(--outline)] px-6 py-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {data.loads.map((load) => (
              <button
                key={load.id}
                type="button"
                onClick={() => onSelectLoad(load.id)}
                className={cn(
                  "shrink-0 border px-4 py-3 text-left transition-colors",
                  selectedLoad?.id === load.id
                    ? "border-zinc-900 bg-zinc-100 text-zinc-900"
                    : "border-[color:var(--outline)] bg-white text-[color:var(--outline)] hover:text-[color:var(--foreground)]"
                )}
              >
                <div className="text-[11px] font-bold uppercase tracking-widest">
                  {load.externalId}
                </div>
                <div className="mt-1 text-sm font-semibold">{load.lane}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-[color:var(--outline)] px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center bg-[color:var(--secondary-container)]">
              <Bot className="size-5 text-[color:var(--on-secondary-container)]" />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-tight">
                Mission Operations AI
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[color:var(--tertiary)]">
                SLA compliant / active monitoring
              </p>
            </div>
          </div>
          <div className="border border-[color:var(--outline)] bg-[color:var(--surface-container)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
            {selectedLoad?.externalId ?? "No Load"}
          </div>
        </div>

        <div className="no-scrollbar flex-1 space-y-8 overflow-y-auto p-8">
          {selectedLoad ? (
            loadMessages.length > 0 ? (
              loadMessages.map((message) => (
                <WorkspaceMessageBubble key={message.id} message={message} />
              ))
            ) : (
              <div className="border border-[color:var(--outline)] bg-white p-6">
                <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[color:var(--outline)]">
                  Load Workspace
                </p>
                <h3 className="mt-3 text-xl font-bold tracking-tight text-[color:var(--foreground)]">
                  No message history in carrier_load_messages yet
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[color:var(--muted-foreground)]">
                  {selectedLoad.summary}{" "}
                  {primaryQuote
                    ? `Latest quote is ${primaryQuote.quotedRate} and currently ${primaryQuote.statusLabel.toLowerCase()}.`
                    : "No quote messages have been logged yet."}{" "}
                  {primaryDoc
                    ? `Document state is ${primaryDoc.statusLabel.toLowerCase()}.`
                    : "No document updates have been logged yet."}
                </p>
                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <OpsSnapshotCard
                    label="Quote posture"
                    value={selectedLoad.quoteStateLabel}
                    detail={primaryQuote ? primaryQuote.spreadLabel : "No rate history"}
                  />
                  <OpsSnapshotCard
                    label="Document posture"
                    value={selectedLoad.documentStateLabel}
                    detail={primaryDoc ? primaryDoc.summary : "No packet activity"}
                  />
                </div>
              </div>
            )
          ) : (
            <div className="border border-[color:var(--outline)] bg-white p-6 text-sm text-[color:var(--muted-foreground)]">
              No loads available yet.
            </div>
          )}
        </div>

        <div className="border-t-2 border-[color:var(--foreground)] bg-white p-6">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[color:var(--outline)]">
            Read-only until carrier_load_messages write actions are wired
          </p>
          <div className="flex items-center gap-4 border border-[color:var(--outline)] bg-[color:var(--surface-container-lowest)] p-2">
            <button type="button" disabled>
              <Upload className="size-5 text-[color:var(--outline)]" />
            </button>
            <input
              disabled
              className="flex-1 border-none bg-transparent text-sm font-medium uppercase tracking-widest text-[color:var(--foreground)] outline-none placeholder:text-[color:var(--outline)]/50 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Workspace feed is read-only"
              type="text"
            />
            <button
              type="button"
              disabled
              className="flex items-center justify-center bg-[color:var(--primary)] p-3 text-white opacity-50"
            >
              <Send className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <aside className="flex flex-1 flex-col gap-6 overflow-y-auto bg-[color:var(--surface)] p-6">
        <div className="border border-[color:var(--foreground)] bg-[color:var(--surface-container-lowest)] p-6 shadow-sm">
          <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-[color:var(--outline)]">
            Operational Status
          </p>
          <div className="flex items-baseline gap-2">
            <h1 className="text-4xl font-extrabold tracking-tighter text-[color:var(--foreground)]">
              {selectedLoad?.statusLabel.toUpperCase() ?? "OPEN"}
            </h1>
            <div className="h-3 w-3 animate-pulse rounded-full bg-[color:var(--tertiary)]" />
          </div>
          <div className="mt-4 h-1 w-full bg-[color:var(--surface-container)]">
            <div
              className="h-full bg-[color:var(--tertiary)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[10px] font-bold uppercase tracking-tighter">
            <span>{selectedLoad?.pickupLabel ?? "Origin pending"}</span>
            <span>{selectedLoad?.deliveryLabel ?? "Destination pending"}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="mt-1 flex flex-col items-center gap-1">
              <MapPin className="size-4 text-[color:var(--outline)]" />
              <div className="h-12 w-[2px] bg-[color:var(--outline-variant)]" />
              <Truck className="size-4 text-[color:var(--primary)]" />
            </div>
            <div className="flex-1">
              <div className="mb-6">
                <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                  Pickup
                </p>
                <h3 className="text-lg font-bold">
                  {selectedLoad?.lane.split(" -> ")[0] ?? "Origin"}
                </h3>
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  {selectedLoad?.pickupLabel ?? "No pickup"} , {selectedLoad?.statusLabel ?? "Open"}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
                  Delivery
                </p>
                <h3 className="text-lg font-bold">
                  {selectedLoad?.lane.split(" -> ")[1] ?? "Destination"}
                </h3>
                <p className="text-sm text-[color:var(--muted-foreground)]">
                  {selectedLoad?.deliveryLabel ?? "No delivery"} , ETA tracked
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {primaryDoc ? (
            <div className="border border-[color:var(--error)] bg-[color:var(--error-container)] p-4">
              <p className="flex items-center gap-2 text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--on-error-container)]">
                <TriangleAlert className="size-4" />
                Required Action
              </p>
              <h4 className="mt-1 text-sm font-bold text-[color:var(--on-error-container)]">
                {primaryDoc.title}
              </h4>
              <p className="mt-1 text-[11px] text-[color:var(--on-error-container)]/80">
                {primaryDoc.summary}
              </p>
              <button
                type="button"
                className="mt-3 w-full bg-[color:var(--error)] py-3 text-[0.6875rem] font-bold uppercase tracking-widest text-white hover:opacity-90"
              >
                Upload Document
              </button>
            </div>
          ) : null}

          {primaryQuote ? (
            <div className="group flex items-center justify-between border border-[color:var(--outline)] bg-white p-4 transition-colors hover:border-[color:var(--foreground)]">
              <div>
                <p className="text-[0.6875rem] font-bold uppercase tracking-widest">
                  Rate Confirmation
                </p>
                <p className="text-[11px] font-bold uppercase text-[color:var(--outline)]">
                  {primaryQuote.quotedRate} , {primaryQuote.statusLabel}
                </p>
              </div>
              <Download className="size-4 text-[color:var(--outline)] group-hover:text-[color:var(--foreground)]" />
            </div>
          ) : null}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-3">
          <QuickStat label="Rate" value={selectedLoad?.rateLabel ?? "No rate"} />
          <QuickStat label="Miles" value={selectedLoad?.milesLabel ?? "0 mi"} />
          <QuickStat label="Quotes" value={String(linkedQuotes.length)} />
          <QuickStat label="Docs" value={String(linkedDocs.length)} />
        </div>
      </aside>
    </main>
  );
}

function MobileBottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}) {
  return (
    <footer className="fixed bottom-0 left-0 z-50 flex h-16 w-full justify-around border-t-2 border-zinc-900 bg-white md:hidden">
      {(Object.keys(TAB_CONFIG) as TabId[]).map((tab) => {
        const item = TAB_CONFIG[tab];
        const Icon = item.icon;

        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={cn(
              "flex h-full w-full flex-col items-center justify-center transition-opacity active:opacity-80",
              activeTab === tab ? "bg-zinc-100 text-zinc-900" : "text-zinc-400"
            )}
          >
            <Icon className="size-5" />
            <span className="text-[11px] font-bold uppercase tracking-widest">
              {item.shortLabel}
            </span>
          </button>
        );
      })}
    </footer>
  );
}

function WorkspaceMessageBubble({
  message,
}: {
  message: CarrierLoadMessageView;
}) {
  const rightAligned = message.role === "operator";

  return (
    <div
      className={cn(
        "flex max-w-[85%] flex-col gap-2",
        rightAligned ? "ml-auto items-end" : ""
      )}
    >
      <div
        className={cn(
          "p-5",
          message.role === "system"
            ? "border-l-4 border-[color:var(--primary)] bg-[color:var(--surface-container-high)]"
            : message.role === "assistant"
              ? "border border-[color:var(--secondary-container)] bg-white"
              : "bg-[color:var(--primary)] text-white"
        )}
      >
        <p
          className={cn(
            "text-sm leading-relaxed",
            message.role === "assistant" ? "text-[color:var(--foreground)]" : ""
          )}
        >
          {message.content}
        </p>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-tight text-[color:var(--outline)]">
        {message.stamp}
      </span>
    </div>
  );
}

function OpsSnapshotCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="border border-[color:var(--outline)] bg-[color:var(--surface-container-low)] p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[color:var(--outline)]">
        {label}
      </p>
      <p className="mt-2 text-lg font-bold tracking-tight text-[color:var(--foreground)]">
        {value}
      </p>
      <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">{detail}</p>
    </div>
  );
}

function MetricBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-zinc-900 bg-white p-6">
      <p className="mb-2 text-[0.6875rem] font-bold uppercase tracking-widest text-[color:var(--outline)]">
        {label}
      </p>
      <p className="text-4xl font-extrabold tracking-tighter text-[color:var(--foreground)]">
        {value}
      </p>
    </div>
  );
}

function SidebarMiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-zinc-200 bg-white px-2 py-3 text-center">
      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-extrabold tracking-tight text-zinc-900">
        {value}
      </p>
    </div>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[color:var(--outline-variant)] bg-[color:var(--surface-container-low)] p-3">
      <p className="text-[10px] font-bold uppercase text-[color:var(--outline)]">{label}</p>
      <p className="text-lg font-bold tracking-tighter">{value}</p>
    </div>
  );
}

function taskBorder(tone: Tone) {
  if (tone === "danger") {
    return "border-[color:var(--error)]";
  }

  if (tone === "warning") {
    return "border-[color:var(--secondary)]";
  }

  if (tone === "success") {
    return "border-[color:var(--tertiary)]";
  }

  return "border-[color:var(--primary)]";
}

function taskTag(tone: Tone) {
  if (tone === "danger") {
    return "bg-[color:var(--error-container)] text-[color:var(--error)]";
  }

  if (tone === "warning") {
    return "bg-[color:var(--secondary-container)]/30 text-[color:var(--on-secondary-container)]";
  }

  if (tone === "success") {
    return "bg-[color:var(--tertiary-fixed)] text-[color:var(--tertiary)]";
  }

  return "bg-[color:var(--primary-fixed)] text-[color:var(--primary)]";
}

function taskButton(tone: Tone) {
  if (tone === "warning") {
    return "bg-[color:var(--secondary)] text-[color:var(--on-secondary)] hover:bg-[color:var(--on-secondary-fixed-variant)]";
  }

  return "bg-[color:var(--primary)] text-[color:var(--on-primary)] hover:bg-[color:var(--primary-container)]";
}

function docIconSurface(tone: Tone) {
  if (tone === "danger") {
    return "bg-[color:var(--error-container)]";
  }

  if (tone === "warning") {
    return "bg-[color:var(--secondary-container)]/20";
  }

  return "bg-[color:var(--tertiary-container)]";
}

function docBadge(tone: Tone) {
  if (tone === "danger") {
    return "bg-[color:var(--error)] text-white";
  }

  if (tone === "warning") {
    return "bg-[color:var(--secondary)] text-white";
  }

  return "border border-[color:var(--tertiary)] text-[color:var(--tertiary)]";
}
