import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { StatCard } from "./StatCard";

const renderCard = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("StatCard", () => {
	it("renders label, value, chip and sub-line", () => {
		renderCard(
			<StatCard label="Certificates" value="41" chip={{ text: "2 expiring soon", color: "yellow" }} sub="next: airtaz.com" />,
		);
		expect(screen.getByText("Certificates")).toBeInTheDocument();
		expect(screen.getByText("41")).toBeInTheDocument();
		const chip = screen.getByText("2 expiring soon");
		expect(chip.className).toContain("bg-yellow-lt");
		expect(screen.getByText("next: airtaz.com")).toBeInTheDocument();
	});

	it("renders as a link when `to` is given, plain card otherwise", () => {
		const { container, rerender } = renderCard(<StatCard to="/certificates" label="Certificates" value="41" />);
		expect(container.querySelector("a.card")).toHaveAttribute("href", "/certificates");
		rerender(
			<MemoryRouter>
				<StatCard label="Certificates" value="41" />
			</MemoryRouter>,
		);
		expect(container.querySelector("a.card")).toBeNull();
		expect(container.querySelector("div.card")).not.toBeNull();
	});

	it("draws a sparkline only with two or more points", () => {
		const { container, rerender } = renderCard(<StatCard label="Req/s" value="12" spark={{ values: [1, 5, 3] }} />);
		expect(container.querySelector("svg polyline")).not.toBeNull();
		rerender(
			<MemoryRouter>
				<StatCard label="Req/s" value="12" spark={{ values: [1] }} />
			</MemoryRouter>,
		);
		expect(container.querySelector("svg polyline")).toBeNull();
	});
});
