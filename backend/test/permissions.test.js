/**
 * Section permission rules (lib/access/*.json) for the NPM Plus pages, logs and audit log.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";
import Ajv from "ajv/dist/2020.js";

const load = (name) => JSON.parse(fs.readFileSync(new URL(`../lib/access/${name}.json`, import.meta.url), "utf8"));

const allowed = (rule, roles, permissions = {}) =>
	new Ajv({ schemas: [load("roles"), load("permissions")] }).validate(load(rule), {
		scope: ["user"],
		roles,
		...permissions,
	});

describe("section permissions", () => {
	for (const section of ["traffic", "monitors", "notifications", "security"]) {
		it(`${section}: view and manage`, () => {
			const can = (action, level) => allowed(`${section}-${action}`, ["user"], { [`permission_${section}`]: level });
			assert.deepEqual(["hidden", "view", "manage"].map((l) => can("view", l)), [false, true, true]);
			assert.deepEqual(["hidden", "view", "manage"].map((l) => can("manage", l)), [false, false, true]);
			assert.equal(can("view", undefined), false);
			assert.equal(allowed(`${section}-manage`, ["admin", "user"]), true);
		});
	}

	for (const [rule, section] of [
		["logs-list", "logs"],
		["auditlog-list", "audit_log"],
	]) {
		it(`${rule}: needs its own section`, () => {
			assert.equal(allowed(rule, ["user"], { [`permission_${section}`]: "view" }), true);
			assert.equal(allowed(rule, ["user"], { [`permission_${section}`]: "hidden" }), false);
			assert.equal(allowed(rule, ["user"], { permission_security: "manage" }), false);
			assert.equal(allowed(rule, ["admin", "user"]), true);
		});
	}

	it("geoip lookup: security or traffic", () => {
		assert.equal(allowed("geoip-lookup", ["user"], { permission_security: "view" }), true);
		assert.equal(allowed("geoip-lookup", ["user"], { permission_traffic: "view" }), true);
		assert.equal(allowed("geoip-lookup", ["user"], { permission_monitors: "manage" }), false);
	});

	it("settings and user management stay admin-only", () => {
		const all = Object.fromEntries(
			["traffic", "monitors", "notifications", "security", "logs", "audit_log"].map((s) => [`permission_${s}`, "manage"]),
		);
		for (const rule of ["settings-update", "users-create", "users-permissions"]) {
			assert.equal(allowed(rule, ["user"], all), false, rule);
		}
	});
});
