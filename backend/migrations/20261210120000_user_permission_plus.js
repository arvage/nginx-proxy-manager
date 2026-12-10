import { migrate as logger } from "../logger.js";

const migrateName = "user_permission_plus";

const COLUMNS = ["traffic", "monitors", "notifications", "security", "logs", "audit_log"];

/**
 * Per-user permissions for the sections that used to be admin-only. Everyone starts with
 * them hidden, so access doesn't change until an admin grants it.
 *
 * @param   {Object} knex
 * @returns {Promise}
 */
const up = async (knex) => {
	logger.info(`[${migrateName}] Migrating Up...`);
	await knex.schema.alterTable("user_permission", (table) => {
		for (const column of COLUMNS) {
			table.string(column, 10).notNullable().defaultTo("hidden");
		}
	});
	logger.info(`[${migrateName}] user_permission Table altered`);
};

/**
 * Undo Migrate
 *
 * @param   {Object} knex
 * @returns {Promise}
 */
const down = async (knex) => {
	logger.info(`[${migrateName}] Migrating Down...`);
	await knex.schema.alterTable("user_permission", (table) => {
		table.dropColumns(...COLUMNS);
	});
	logger.info(`[${migrateName}] user_permission Table altered`);
};

export { up, down };
