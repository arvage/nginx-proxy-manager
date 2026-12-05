interface Props {
	children: React.ReactNode;
}
export function SiteContainer({ children }: Props) {
	return (
		<div className="page-body">
			<div className="container-xl min-w-0 overflow-x-auto">{children}</div>
		</div>
	);
}
