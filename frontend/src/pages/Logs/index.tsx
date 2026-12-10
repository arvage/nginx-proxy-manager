import { HasPermission } from "src/components";
import { LOGS, VIEW } from "src/modules/Permissions";
import LogViewer from "./LogViewer";

const Logs = () => {
	return (
		<HasPermission section={LOGS} permission={VIEW} pageLoading loadingNoLogo>
			<LogViewer />
		</HasPermission>
	);
};

export default Logs;
