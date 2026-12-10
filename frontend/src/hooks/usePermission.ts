import { hasPermission, type Permission, type Section } from "src/modules/Permissions";
import { useUser } from "./useUser";

/** Whether the current user has this permission; false while loading */
export const usePermission = (section: Section | Section[], permission: Permission): boolean => {
	const { data } = useUser("me");
	return hasPermission(section, permission, data?.permissions, data?.roles);
};
