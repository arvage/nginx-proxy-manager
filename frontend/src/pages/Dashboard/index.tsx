import { HasPermission, StatCard } from "src/components";
import { useCertificates, useHostReport, useProxyHosts } from "src/hooks";
import { T } from "src/locale";
import { ADMIN, CERTIFICATES, PROXY_HOSTS, VIEW } from "src/modules/Permissions";
import { formatNumber, relativeTime, t, toDate } from "src/modules/Plus";
import PlusCards from "./PlusCards";

function HostsTile() {
	const { data: report } = useHostReport();
	const { data: hosts } = useProxyHosts();
	const offline = hosts?.filter((h) => h.enabled && h.meta?.nginxOnline === false).length ?? 0;
	return (
		<StatCard
			to="/nginx/proxy"
			label={t("proxy-hosts")}
			value={formatNumber(report?.proxy)}
			chip={offline ? { text: t("plus.dash.hosts-offline", { count: offline }), color: "red" } : undefined}
			sub={t("plus.dash.hosts-sub", {
				redirection: report?.redirection ?? 0,
				stream: report?.stream ?? 0,
				dead: report?.dead ?? 0,
			})}
		/>
	);
}

function CertificatesTile() {
	const { data: certs } = useCertificates();
	const soonest = certs
		?.map((c) => ({ cert: c, date: toDate(c.expiresOn) }))
		.filter((c) => c.date !== null)
		.sort((a, b) => (a.date as Date).getTime() - (b.date as Date).getTime());
	const next = soonest?.[0];
	const cutoff = Date.now() + 30 * 24 * 3600 * 1000;
	const expiring = soonest?.filter((c) => (c.date as Date).getTime() < cutoff).length ?? 0;
	const expired = next && (next.date as Date).getTime() < Date.now();
	return (
		<StatCard
			to="/certificates"
			label={t("certificates")}
			value={formatNumber(certs?.length)}
			chip={
				expiring
					? { text: t("plus.dash.certs-expiring", { count: expiring }), color: expired ? "red" : "yellow" }
					: undefined
			}
			sub={
				next
					? t("plus.dash.certs-next", {
							domain: next.cert.niceName || next.cert.domainNames[0],
							time: relativeTime(next.cert.expiresOn),
						})
					: undefined
			}
		/>
	);
}

const Dashboard = () => {
	return (
		<div>
			<h2>
				<T id="dashboard" />
			</h2>
			<div className="row row-cards mt-2">
				<HasPermission section={PROXY_HOSTS} permission={VIEW} hideError>
					<div className="col-sm-6 col-lg-3">
						<HostsTile />
					</div>
				</HasPermission>
				<HasPermission section={CERTIFICATES} permission={VIEW} hideError>
					<div className="col-sm-6 col-lg-3">
						<CertificatesTile />
					</div>
				</HasPermission>
				<HasPermission section={ADMIN} permission={VIEW} hideError>
					<PlusCards />
				</HasPermission>
			</div>
		</div>
	);
};

export default Dashboard;
