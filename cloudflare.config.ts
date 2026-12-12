import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "website",
		compatibilityDate: "2026-08-20",
		compatibilityFlags: [
			"nodejs_compat",
			"global_fetch_strictly_public",
		],
		workersDev: false,
		previewUrls: false,
		observability: {
			enabled: true,
		},
		domains: [
			"themed1c.com",
			"www.themed1c.com",
		],
		env: {
			SESSION: bindings.kv({
				id: "0dcd9c3cd9ba49da8757092e6d956e35",
			}),
			ASSETS: bindings.assets(),
		},
	},
});
