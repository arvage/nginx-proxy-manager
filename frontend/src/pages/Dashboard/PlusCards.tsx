import { liveTrafficChart, StatCard, TimeChart } from "src/components";
import { usePlusOverview, useSecurityStats, useTrafficLive } from "src/hooks";
import { formatBytes, formatNumber, t } from "src/modules/Plus";

/** NPM Plus overview on the dashboard (admins only). */
export default function PlusCards() {
	const { data: overview } = usePlusOverview();
	const { data: security } = useSecurityStats();
	const { data: traffic } = useTrafficLive(900);

	const m = overview?.monitors;
	const down = m?.down ?? 0;
	const requests = traffic?.series.map((p) => p.requests) ?? [];
	const errors = traffic?.series.map((p) => p.s4 + p.s5) ?? [];

	return (
		<>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/traffic"
					label={t("plus.traffic.kpi.rps")}
					value={traffic ? traffic.totals.rps : "-"}
					sub={traffic ? t("plus.dash.requests-15m", { count: formatNumber(traffic.totals.requests) }) : undefined}
					spark={requests.length > 1 ? { values: requests } : undefined}
				/>
			</div>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/traffic"
					label={t("plus.traffic.kpi.errors")}
					value={traffic ? `${traffic.totals.errorRate}%` : "-"}
					valueClass={traffic && traffic.totals.errorRate > 10 ? "text-orange" : undefined}
					sub={
						traffic
							? `4xx ${formatNumber(traffic.totals.status4xx)} · 5xx ${formatNumber(traffic.totals.status5xx)}`
							: undefined
					}
					spark={errors.length > 1 ? { values: errors, color: "var(--tblr-orange)" } : undefined}
				/>
			</div>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/monitors"
					label={t("plus.monitor.title")}
					value={m?.total ? `${m.up}/${m.total}` : "0"}
					valueClass={down ? "text-red" : m?.total ? "text-green" : undefined}
					chip={
						m?.total
							? down
								? { text: t("plus.dash.monitors-down-chip", { count: down }), color: "red" }
								: { text: t("plus.dash.monitors-allup"), color: "green" }
							: undefined
					}
					sub={
						m?.total
							? t("plus.dash.monitors-sub", { pending: m.pending, paused: m.paused })
							: t("plus.dash.monitors-none")
					}
				/>
			</div>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/security"
					label={t("plus.security.stat.active")}
					value={security?.active ?? "-"}
					valueClass={security?.active ? "text-orange" : undefined}
					sub={security ? t("plus.dash.bans-sub", { auto: security.auto }) : undefined}
				/>
			</div>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/traffic"
					label={t("plus.traffic.kpi.bandwidth")}
					value={traffic ? formatBytes(traffic.totals.bytes) : "-"}
					sub={t("plus.dash.last15m")}
				/>
			</div>
			<div className="col-sm-6 col-lg-3">
				<StatCard
					to="/traffic"
					label={t("plus.traffic.kpi.visitors")}
					value={traffic ? formatNumber(traffic.totals.uniqueIps) : "-"}
					sub={t("plus.dash.last15m")}
				/>
			</div>
			{traffic && traffic.totals.requests > 0 && (
				<div className="col-12">
					<div className="card">
						<div className="card-header">
							<h3 className="card-title">{t("plus.dash.traffic-15m")}</h3>
						</div>
						<div className="card-body">
							<TimeChart
								times={traffic.series.map((p) => p.t)}
								series={[
									{
										key: "req",
										label: t("plus.traffic.col.requests"),
										color: "#4299e1",
										values: traffic.series.map((p) => p.requests / traffic.step),
									},
								]}
								height={160}
								formatValue={(v) => (v >= 10 ? Math.round(v).toString() : v.toFixed(1))}
								ariaLabel={t("plus.dash.traffic-15m")}
								live={liveTrafficChart(traffic)}
							/>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
