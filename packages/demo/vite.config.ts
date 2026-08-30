import { viteStaticCopy } from "vite-plugin-static-copy";
import type { Plugin } from "vite";

type DuckDuckGoSuggestion = {
	phrase?: unknown;
};

const autocompletePlugin = (): Plugin => ({
	name: "demo-autocomplete",
	configureServer(server) {
		server.middlewares.use("/api/autocomplete", async (request, response) => {
			const query = new URL(
				request.url ?? "/",
				"http://localhost"
			).searchParams.get("q")?.trim();

			response.setHeader("Content-Type", "application/json");
			response.setHeader("Cache-Control", "no-store");

			if (!query) {
				response.end("[]");
				return;
			}

			try {
				const abortController = new AbortController();
				const timeout = setTimeout(() => abortController.abort(), 5_000);
				const upstream = await fetch(
					`https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}&type=list`,
					{ signal: abortController.signal }
				);
				clearTimeout(timeout);
				if (!upstream.ok) {
					response.statusCode = 502;
					response.end("[]");
					return;
				}

				const payload: unknown = await upstream.json();
				const nestedSuggestions =
					Array.isArray(payload) && Array.isArray(payload[1])
						? payload[1].filter(
								(item): item is string => typeof item === "string"
							)
						: [];
				const objectSuggestions = Array.isArray(payload)
					? payload
							.map((entry) => (entry as DuckDuckGoSuggestion).phrase)
							.filter((phrase): phrase is string => typeof phrase === "string")
						: [];
				const suggestions = (nestedSuggestions.length
					? nestedSuggestions
					: objectSuggestions
				).slice(0, 8);

				response.end(JSON.stringify(suggestions));
			} catch {
				response.statusCode = 502;
				response.end("[]");
			}
		});
	},
});

export default {
	plugins: [
		autocompletePlugin(),
		viteStaticCopy({
			structured: false,
			targets: [
				{
					src: "node_modules/@mercuryworkshop/scramjet/dist/*",
					dest: "scramjet",
				},
				{
					src: "node_modules/@mercuryworkshop/scramjet-controller/dist/*",
					dest: "controller",
				},
			],
			watch: {
				reloadPageOnChange: true,
			},
		}),
	],
};
