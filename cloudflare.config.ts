import { bindings, defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .env.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "libretv",
		compatibilityDate: "2025-05-05",
		compatibilityFlags: [
			"nodejs_compat",
			"enable_weak_ref",
		],
		entrypoint: ".open-next/worker.js",
		domains: [
			"tv.rushia.eu.org",
		],
		env: {
			SEARCH_MAX_PAGES: bindings.text("2"),
			ASSETS: bindings.assets(),
		},
	},
});
