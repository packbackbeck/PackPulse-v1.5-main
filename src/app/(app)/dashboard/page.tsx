import { PageHeader } from "@/components/layout/header";
import { DashboardKPIs } from "@/components/dashboard/dashboard-kpis";
import { KpiTrendChart } from "@/components/dashboard/kpi-trend-chart";
import { DashboardTabs } from "@/components/dashboard/dashboard-tabs";

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <PageHeader showFilters showMetrics />

            {/* KPI cards */}
            <section aria-label="Key performance indicators">
                <DashboardKPIs />
            </section>

            {/* KPI Trend chart */}
            <section aria-label="Metric trend chart">
                <KpiTrendChart />
            </section>

            {/* Tabbed section */}
            <section aria-label="Activity details">
                <DashboardTabs />
            </section>
        </div>
    );
}
