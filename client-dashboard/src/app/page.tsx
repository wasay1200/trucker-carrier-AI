import ClientDashboardApp, {
  type TabId,
} from "@/components/client-dashboard/ClientDashboardApp";
import { getClientDashboardData } from "@/lib/dashboard-data";

const VALID_TABS: TabId[] = ["loads", "tasks", "documents"];

function coerceTab(value: string | string[] | undefined): TabId {
  if (typeof value === "string" && VALID_TABS.includes(value as TabId)) {
    return value as TabId;
  }

  return "tasks";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const data = await getClientDashboardData();
  const params = await searchParams;

  return (
    <ClientDashboardApp
      data={data}
      initialTab={coerceTab(params.tab)}
      basePath="/"
    />
  );
}
