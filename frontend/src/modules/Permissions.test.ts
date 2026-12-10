import type { UserPermissions } from "src/api/backend";
import { ADMIN, hasPermission, MANAGE, MONITORS, SECURITY, TRAFFIC, VIEW } from "src/modules/Permissions";
import { describe, expect, it } from "vitest";

const perms = { monitors: "view", security: "manage", traffic: "hidden" } as UserPermissions;

describe("hasPermission", () => {
	it("checks one section", () => {
		expect(hasPermission(MONITORS, VIEW, perms, [])).toBe(true);
		expect(hasPermission(MONITORS, MANAGE, perms, [])).toBe(false);
		expect(hasPermission(SECURITY, MANAGE, perms, [])).toBe(true);
		expect(hasPermission(ADMIN, VIEW, perms, [])).toBe(false);
	});

	it("needs only one of several sections", () => {
		expect(hasPermission([TRAFFIC, MONITORS], VIEW, perms, [])).toBe(true);
		expect(hasPermission([TRAFFIC, MONITORS], MANAGE, perms, [])).toBe(false);
		expect(hasPermission([TRAFFIC], VIEW, perms, ["admin"])).toBe(true);
	});
});
