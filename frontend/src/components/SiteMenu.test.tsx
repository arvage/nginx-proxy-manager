import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteMenu } from "./SiteMenu";

const { state } = vi.hoisted(() => ({
	state: { user: { roles: ["admin"] as string[], permissions: {} as Record<string, string> } },
}));

vi.mock("src/hooks", () => ({
	useUser: () => ({ data: state.user, isLoading: false }),
}));

const renderMenu = (path = "/") =>
	render(
		<MemoryRouter initialEntries={[path]}>
			<SiteMenu />
		</MemoryRouter>,
	);

afterEach(() => {
	cleanup();
	state.user = { roles: ["admin"], permissions: {} };
});

describe("SiteMenu", () => {
	it("shows every group with its section title to an admin", () => {
		renderMenu();
		for (const title of ["Observe", "Hosts", "Protect", "System"]) {
			expect(screen.getByText(title)).toBeInTheDocument();
		}
		expect(screen.getByText("Settings")).toBeInTheDocument();
		expect(screen.getByText("Live Traffic")).toBeInTheDocument();
	});

	it("hides a whole group, title included, when no item in it is visible", () => {
		state.user = { roles: [], permissions: { proxyHosts: "view" } };
		renderMenu();
		expect(screen.getByText("Observe")).toBeInTheDocument(); // dashboard is for everyone
		expect(screen.getByText("Hosts")).toBeInTheDocument();
		expect(screen.getByText("Proxy Hosts")).toBeInTheDocument();
		expect(screen.queryByText("Protect")).toBeNull();
		expect(screen.queryByText("System")).toBeNull();
		expect(screen.queryByText("Settings")).toBeNull();
	});

	it("marks the current page's item active", () => {
		renderMenu("/certificates");
		const link = screen.getByText("Certificates").closest("li");
		expect(link?.className).toContain("active");
		expect(screen.getByText("Dashboard").closest("li")?.className).not.toContain("active");
	});
});
