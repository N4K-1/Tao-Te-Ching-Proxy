import type { Component } from "dreamland/core";

type Game = {
	name: string;
	url: string;
	image: string;
};

const BASE_URL = "https://tungtung.baby";

const resolveGameUrl = (path: string) => new URL(path, `${BASE_URL}/`).href;

const normalizeGames = (payload: unknown): Game[] => {
	const entries = Array.isArray(payload)
		? payload
		: payload && typeof payload === "object" && "games" in payload
			? (payload as { games?: unknown }).games
			: [];

	if (!Array.isArray(entries)) return [];

	return entries.flatMap((entry) => {
		if (!entry || typeof entry !== "object") return [];
		const candidate = entry as Partial<Game>;
		if (
			typeof candidate.name !== "string" ||
			typeof candidate.url !== "string" ||
			typeof candidate.image !== "string"
		) {
			return [];
		}
		return [{
			name: candidate.name,
			url: candidate.url,
			image: candidate.image,
		}];
	});
};

export const GamesPage: Component = function (cx) {
	cx.mount = () => {
		const root = cx.root;
		const doc = root.ownerDocument;
		const view = doc.defaultView!;
		const grid = root.querySelector<HTMLDivElement>("#studies-grid")!;
		const search = root.querySelector<HTMLInputElement>("#games-search")!;
		const count = root.querySelector<HTMLSpanElement>("#games-count")!;
		const status = root.querySelector<HTMLParagraphElement>("#games-status")!;
		let games: Game[] = [];

		const render = () => {
			const query = search.value.trim().toLocaleLowerCase();
			const visible = games.filter((game) =>
				game.name.toLocaleLowerCase().includes(query),
			);
			grid.replaceChildren();
			count.textContent = `${visible.length} ${visible.length === 1 ? "game" : "games"}`;

			if (!visible.length) {
				const empty = doc.createElement("div");
				empty.className = "games-empty";
				empty.textContent = query
					? "No games match your search."
					: "No games are available right now.";
				grid.append(empty);
				return;
			}

			for (const game of visible) {
				const link = doc.createElement("a");
				link.className = "study-card";
				link.href = resolveGameUrl(game.url);
				link.setAttribute("aria-label", `Play ${game.name}`);
				link.addEventListener("click", (event) => {
					event.preventDefault();
					view.parent.postMessage({
						type: "tao:open-new-tab",
						url: link.href,
						title: game.name,
						favicon: resolveGameUrl(game.image),
					}, "*");
				});

				const image = doc.createElement("img");
				image.className = "study-image";
				image.src = resolveGameUrl(game.image);
				image.alt = game.name;
				image.loading = "lazy";
				image.onerror = () => {
					image.hidden = true;
					link.classList.add("image-unavailable");
				};

				const details = doc.createElement("span");
				details.className = "study-details";
				const name = doc.createElement("span");
				name.className = "study-name";
				name.textContent = game.name;
				const action = doc.createElement("span");
				action.className = "study-action";
				action.textContent = "Play";
				details.append(name, action);
				link.append(image, details);
				grid.append(link);
			}
		};

		search.addEventListener("input", render);
		status.textContent = "Loading the game library...";
		void view.fetch("/tglsc.json", { cache: "no-store" })
			.then(async (response) => {
				if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
				games = normalizeGames(await response.json());
				status.textContent = games.length ? "Choose a game to open it in a new tab." : "The catalog is empty.";
				render();
			})
			.catch((error: unknown) => {
				console.error("Could not load the game catalog:", error);
				status.textContent = "The game library could not load. Try again in a moment.";
				grid.replaceChildren();
				count.textContent = "";
			});
	};

	return (
		<main class="games-page">
			<header class="games-heading">
				<span class="games-eyebrow">TAO ARCADE</span>
				<h1>Games</h1>
				<p>Pick a game and jump right in.</p>
			</header>
			<section class="games-library" aria-label="Game library">
				<div class="games-toolbar">
					<label class="games-search-wrap">
						<span class="material-symbols-outlined" aria-hidden="true">search</span>
						<input id="games-search" type="search" placeholder="Search games..." aria-label="Search games" />
					</label>
					<span id="games-count" class="games-count" aria-live="polite"></span>
				</div>
				<p id="games-status" class="games-status" role="status">Loading the game library...</p>
				<div id="studies-grid" class="studies-grid" aria-live="polite"></div>
			</section>
		</main>
	);
};
