import {
	IconActivityHeartbeat,
	IconArrowsCross,
	IconBell,
	IconBolt,
	IconBoltOff,
	IconBook,
	IconChartLine,
	IconDisc,
	IconFileText,
	IconHome,
	IconLock,
	IconSettings,
	IconShield,
	IconShieldLock,
	IconUser,
} from "@tabler/icons-react";
import cn from "classnames";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HasPermission, NavLink } from "src/components";
import { useUser } from "src/hooks";
import { T } from "src/locale";
import {
	ACCESS_LISTS,
	ADMIN,
	CERTIFICATES,
	DEAD_HOSTS,
	hasPermission,
	type MANAGE,
	PROXY_HOSTS,
	REDIRECTION_HOSTS,
	type Section,
	STREAMS,
	VIEW,
} from "src/modules/Permissions";

interface MenuItem {
	label: string;
	icon: React.ElementType;
	to: string;
	permissionSection?: Section | typeof ADMIN;
	permission?: typeof VIEW | typeof MANAGE;
}

interface MenuGroup {
	label: string;
	items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
	{
		label: "plus.menu.observe",
		items: [
			{ to: "/", icon: IconHome, label: "dashboard" },
			{ to: "/traffic", icon: IconChartLine, label: "plus.menu.traffic", permissionSection: ADMIN },
			{ to: "/monitors", icon: IconActivityHeartbeat, label: "plus.menu.monitors", permissionSection: ADMIN },
		],
	},
	{
		label: "hosts",
		items: [
			{
				to: "/nginx/proxy",
				icon: IconBolt,
				label: "proxy-hosts",
				permissionSection: PROXY_HOSTS,
				permission: VIEW,
			},
			{
				to: "/nginx/redirection",
				icon: IconArrowsCross,
				label: "redirection-hosts",
				permissionSection: REDIRECTION_HOSTS,
				permission: VIEW,
			},
			{ to: "/nginx/stream", icon: IconDisc, label: "streams", permissionSection: STREAMS, permission: VIEW },
			{
				to: "/nginx/404",
				icon: IconBoltOff,
				label: "dead-hosts",
				permissionSection: DEAD_HOSTS,
				permission: VIEW,
			},
		],
	},
	{
		label: "plus.menu.protect",
		items: [
			{ to: "/security", icon: IconShieldLock, label: "plus.menu.security", permissionSection: ADMIN },
			{ to: "/access", icon: IconLock, label: "access-lists", permissionSection: ACCESS_LISTS, permission: VIEW },
			{
				to: "/certificates",
				icon: IconShield,
				label: "certificates",
				permissionSection: CERTIFICATES,
				permission: VIEW,
			},
		],
	},
	{
		label: "plus.menu.system",
		items: [
			{ to: "/notifications", icon: IconBell, label: "plus.menu.notifications", permissionSection: ADMIN },
			{ to: "/users", icon: IconUser, label: "users", permissionSection: ADMIN },
			{ to: "/audit-log", icon: IconBook, label: "auditlogs", permissionSection: ADMIN },
			{ to: "/logs", icon: IconFileText, label: "logs", permissionSection: ADMIN },
			{ to: "/settings", icon: IconSettings, label: "settings", permissionSection: ADMIN },
		],
	},
];

function MenuGroupItems({ group, onClick }: { group: MenuGroup; onClick?: () => void }) {
	const { data: user } = useUser("me");
	const { pathname } = useLocation();

	const anyVisible = group.items.some(
		(item) =>
			!item.permissionSection ||
			hasPermission(item.permissionSection, item.permission || VIEW, user?.permissions, user?.roles),
	);
	if (!anyVisible) {
		return null;
	}

	return (
		<>
			<li className="nav-section-title">
				<T id={group.label} />
			</li>
			{group.items.map((item) => (
				<HasPermission
					key={item.to}
					section={item.permissionSection}
					permission={item.permission || VIEW}
					hideError
				>
					<li className={cn("nav-item", { active: pathname === item.to })}>
						<NavLink to={item.to} onClick={onClick}>
							<span className="nav-link-icon">
								{React.createElement(item.icon, { height: 24, width: 24 })}
							</span>
							<span className="nav-link-title">
								<T id={item.label} />
							</span>
						</NavLink>
					</li>
				</HasPermission>
			))}
		</>
	);
}

export function SiteMenu() {
	const navigate = useNavigate();
	const closeMenu = () =>
		setTimeout(() => {
			const navbarToggler = document.querySelector<HTMLElement>(".navbar-toggler");
			const navbarMenu = document.querySelector("#sidebar-menu");
			if (navbarToggler && navbarMenu?.classList.contains("show")) {
				navbarToggler.click();
			}
		}, 300);

	return (
		<aside className="navbar navbar-vertical navbar-expand-lg d-print-none" data-bs-theme="dark">
			<div className="container-fluid">
				<button
					className="navbar-toggler"
					type="button"
					data-bs-toggle="collapse"
					data-bs-target="#sidebar-menu"
					aria-controls="sidebar-menu"
					aria-expanded="false"
					aria-label="Toggle navigation"
				>
					<span className="navbar-toggler-icon" />
				</button>
				<h1 className="navbar-brand navbar-brand-autodark mb-0">
					<a
						href="/"
						onClick={(e) => {
							e.preventDefault();
							navigate("/");
						}}
					>
						<img
							src="/images/logo-no-text.svg"
							width={32}
							height={32}
							className="navbar-brand-image me-2"
							alt="Logo"
						/>
						NPM Plus
					</a>
				</h1>
				<div className="collapse navbar-collapse" id="sidebar-menu">
					<ul className="navbar-nav pt-lg-3">
						{menuGroups.map((group) => (
							<MenuGroupItems key={group.label} group={group} onClick={closeMenu} />
						))}
					</ul>
				</div>
			</div>
		</aside>
	);
}
