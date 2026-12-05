import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TimeChart } from "./TimeChart";

beforeAll(() => {
	if (typeof window.ResizeObserver === "undefined") {
		vi.stubGlobal(
			"ResizeObserver",
			class {
				observe() {}
				unobserve() {}
				disconnect() {}
			},
		);
	}
});

afterEach(cleanup);

const series = [
	{ key: "s2", label: "2xx", color: "#2fb344", values: [5, 7, 6] },
	{ key: "s4", label: "4xx", color: "#f59f00", values: [1, 0, 2] },
];
const times = [0, 60_000, 120_000];

describe("TimeChart legend", () => {
	it("hides and restores a series when its legend entry is clicked", () => {
		const { container } = render(<TimeChart times={times} series={series} stacked ariaLabel="requests" />);
		expect(container.querySelectorAll("polyline")).toHaveLength(2);

		const toggle = screen.getByRole("button", { name: "4xx" });
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		fireEvent.click(toggle);
		expect(container.querySelectorAll("polyline")).toHaveLength(1);
		expect(toggle).toHaveAttribute("aria-pressed", "false");

		fireEvent.click(toggle);
		expect(container.querySelectorAll("polyline")).toHaveLength(2);
	});

	it("shows no legend for a single series", () => {
		render(<TimeChart times={times} series={[series[0]]} ariaLabel="requests" />);
		expect(screen.queryByRole("button")).toBeNull();
	});
});
