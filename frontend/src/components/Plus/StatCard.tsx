import cn from "classnames";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

export interface SparklineData {
	values: number[];
	color?: string;
}

function Sparkline({ values, color = "var(--tblr-primary)" }: SparklineData) {
	if (values.length < 2) {
		return null;
	}
	const max = Math.max(1, ...values);
	const points = values
		.map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(1)},${(26 - (v / max) * 22).toFixed(1)}`)
		.join(" ");
	return (
		<svg
			viewBox="0 0 100 28"
			preserveAspectRatio="none"
			aria-hidden="true"
			className="w-100 mt-2 d-block"
			style={{ height: 28 }}
		>
			<polyline fill="none" stroke={color} strokeWidth={1.75} vectorEffect="non-scaling-stroke" points={points} />
		</svg>
	);
}

interface Props {
	/** Internal route; the card becomes a link */
	to?: string;
	label: string;
	value: ReactNode;
	valueClass?: string;
	chip?: { text: string; color: string };
	sub?: ReactNode;
	spark?: SparklineData;
}

/**
 * The one stat tile used across the dashboard and NPM Plus pages:
 * subheader label, large value, optional status chip, sub-line and sparkline.
 */
export function StatCard({ to, label, value, valueClass, chip, sub, spark }: Props) {
	const navigate = useNavigate();
	const body = (
		<div className="card-body">
			<div className="subheader">{label}</div>
			<div className="d-flex align-items-baseline mt-1">
				<div className={cn("h2", "mb-0", valueClass)} style={{ fontVariantNumeric: "tabular-nums" }}>
					{value}
				</div>
				{chip && <span className={`badge bg-${chip.color}-lt ms-2`}>{chip.text}</span>}
			</div>
			{sub && <div className="text-secondary small mt-1 text-truncate">{sub}</div>}
			{spark && <Sparkline {...spark} />}
		</div>
	);

	if (to) {
		return (
			<a
				href={to}
				className="card card-sm card-link card-link-pop h-100"
				onClick={(e) => {
					e.preventDefault();
					navigate(to);
				}}
			>
				{body}
			</a>
		);
	}
	return <div className="card card-sm h-100">{body}</div>;
}
