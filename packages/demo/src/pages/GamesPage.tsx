import styles from "./games.css?raw";
import type { Component } from "dreamland/core";

type Game = { id?: string; name?: string; url?: string; featured?: boolean };
type GamesPageProps = { logo: string };
const zonesURL = "https://cdn.jsdelivr.net/gh/N4K-1/miniature-octo-waddle@main/zones.json";
const coverURL = "https://cdn.jsdelivr.net/gh/N4K-1/miniature-octo-waddle@main/covers";
const htmlURL = "https://cdn.jsdelivr.net/gh/N4K-1/miniature-octo-waddle@main/html-main";
const localZonesURL = new URL("./zones.json", import.meta.url);

export const GamesPage: Component<GamesPageProps> = function (cx) {
	cx.mount = () => {
		const root = cx.root, doc = root.ownerDocument, view = doc.defaultView!;
		const featuredGrid = root.querySelector<HTMLDivElement>("#featured-grid")!, gameGrid = root.querySelector<HTMLDivElement>("#game-grid")!, search = root.querySelector<HTMLInputElement>("#game-search")!, randomGame = root.querySelector<HTMLButtonElement>("#random-game")!, gameCount = root.querySelector<HTMLDivElement>("#game-count")!;
		let zones: Game[] = [];
		const weekSeed = () => { const date = new Date(), firstDay = new Date(Date.UTC(date.getUTCFullYear(), 0, 1)), day = Math.floor((date.getTime() - firstDay.getTime()) / 86400000); return `${date.getUTCFullYear()}-${Math.floor((day + firstDay.getUTCDay()) / 7)}`; };
		const hash = (value: string) => { let result = 2166136261; for (let index = 0; index < value.length; index += 1) { result ^= value.charCodeAt(index); result = Math.imul(result, 16777619); } return result >>> 0; };
		const getGameUrl = (game: Game) => game.url?.startsWith("http") ? game.url : game.url ? game.url.replace("{COVER_URL}", coverURL).replace("{HTML_URL}", htmlURL) : `${htmlURL}/${game.id}.html`;
		const getImageUrl = (game: Game) => `${coverURL}/${game.id}.png`;
		const placeholderUrl = (game: Game) => { const initial = String(game.name || game.id || "?").trim().charAt(0).toUpperCase(); const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#173968"/><stop offset="1" stop-color="#07111c"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><circle cx="320" cy="150" r="72" fill="#8ebeff" fill-opacity=".16"/><text x="320" y="180" text-anchor="middle" font-family="sans-serif" font-size="88" font-weight="700" fill="#eef7ff">${initial}</text></svg>`; return `data:image/svg+xml,${encodeURIComponent(svg)}`; };
		const openGame = (event: Event, game: Game) => { event.preventDefault(); const link = event.currentTarget as HTMLAnchorElement; if (link.classList.contains("is-opening")) return; link.classList.add("is-opening"); const targetUrl = getGameUrl(game); view.setTimeout(() => view.parent.postMessage({ type: "liberty:open-new-tab", url: targetUrl, title: game.name || game.id, favicon: getImageUrl(game) }, "*"), 180); };
		const createCard = (game: Game) => { const link = doc.createElement("a"); link.className = "game-card"; link.href = getGameUrl(game); link.target = "_blank"; link.rel = "noopener noreferrer"; link.addEventListener("click", (event) => openGame(event, game)); const image = doc.createElement("img"); image.className = "game-thumb"; image.src = getImageUrl(game); image.alt = ""; image.loading = "lazy"; image.onerror = () => { image.src = placeholderUrl(game); }; const mark = doc.createElement("span"); mark.className = "game-play-mark"; mark.setAttribute("aria-hidden", "true"); mark.innerHTML = '<i class="bi bi-play-fill"></i>'; const name = doc.createElement("span"); name.className = "game-name"; name.textContent = game.name || game.id || ""; link.append(image, mark, name); return link; };
		const renderGrid = (target: HTMLDivElement, entries: Game[], emptyText: string) => { target.replaceChildren(); if (!entries.length) { const empty = doc.createElement("div"); empty.className = "empty-grid"; empty.textContent = emptyText; target.append(empty); return; } entries.forEach((game) => target.append(createCard(game))); };
		const render = () => { const query = search.value.trim().toLowerCase(), filtered = zones.filter((game) => String(game.name || game.id || "").toLowerCase().includes(query)), featured = [...zones].sort((left, right) => hash(`${weekSeed()}:${left.id || left.name}`) - hash(`${weekSeed()}:${right.id || right.name}`)).slice(0, 6).filter((game) => String(game.name || game.id || "").toLowerCase().includes(query)); renderGrid(featuredGrid, featured, query ? "No featured games match your search." : "Featured games will appear here."); renderGrid(gameGrid, filtered, query ? "No games match your search." : "Your game library is empty for now."); gameCount.textContent = query ? `${filtered.length} matching game${filtered.length === 1 ? "" : "s"}` : `${zones.length} games available`; };
		search.oninput = render;
		randomGame.onclick = () => { if (!zones.length) return; const game = zones[Math.floor(Math.random() * zones.length)]; view.parent.postMessage({ type: "liberty:open-new-tab", url: getGameUrl(game), title: game.name || game.id, favicon: getImageUrl(game) }, "*"); };
		const applyZones = (json: unknown) => {
			if (Array.isArray(json)) {
				zones = json as Game[];
			} else {
				const catalog = json as { zones?: Game[]; value?: Game[] };
				zones = catalog.zones ?? catalog.value ?? [];
			}
			if (zones.length) zones[0].featured = true;
			render();
		};
		void view.fetch(zonesURL).then(async (response) => { if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`); applyZones(await response.json()); }).catch(async () => {
			try {
				const response = await view.fetch(localZonesURL);
				if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
				applyZones(await response.json());
			} catch (error) {
				console.error("Could not load zones catalog:", error);
				renderGrid(featuredGrid, [], "The game catalog is unavailable right now.");
				renderGrid(gameGrid, [], "The game catalog is unavailable right now.");
			}
		});
	};
	return <main><header class="page-heading"><img class="brand" src={this.logo} alt="Project Liberty" /><h1>Games</h1></header><section id="featured"><h2><i class="bi bi-stars section-mark" aria-hidden="true"></i> Featured This Week</h2><div id="featured-grid" class="panel game-grid"><div class="empty-grid">Featured games will appear here.</div></div></section><section id="all-games"><h2><i class="bi bi-grid-3x3-gap-fill section-mark" aria-hidden="true"></i> All Games</h2><div class="game-tools"><a class="request-game" id="request-game" href="https://docs.google.com/forms/d/e/1FAIpQLSdDP4AYfrHXclfBsCku1N_zKqX-tZXrKm8eBHad_JwvlcVmMw/viewform?usp=publish-editor" target="_blank" rel="noopener noreferrer" title="Request a game"><i class="bi bi-chat-square-text" aria-hidden="true"></i> Request</a><input class="game-search" id="game-search" type="search" placeholder="Search your library..." aria-label="Search games" /><button class="random-game" id="random-game" type="button" title="Open a random game" aria-label="Open a random game"><i class="bi bi-dice-5-fill" aria-hidden="true"></i></button></div><div id="game-count" class="game-count" aria-live="polite"></div><div id="game-grid" class="panel game-grid"><div class="empty-grid">Loading the game library.</div></div></section></main>;
};

export { styles as gamesPageStyles };
