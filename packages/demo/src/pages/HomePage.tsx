import styles from "./homepage.css?raw";
import type { Component } from "dreamland/core";

type WeatherData = {
	location?: string;
	temperature?: number;
	weatherCode?: number;
	isUS?: boolean;
};

type NewsArticle = { link?: string; title?: string; source?: string };

type HomePageProps = {
	logo: string;
	version: string;
	build: string;
};

const weatherCodeMap: Record<number, { label: string; icon: string }> = {
	0: { label: "Clear", icon: "mdi:weather-sunny" },
	1: { label: "Mostly clear", icon: "mdi:weather-partly-cloudy" },
	2: { label: "Partly cloudy", icon: "mdi:weather-partly-cloudy" },
	3: { label: "Cloudy", icon: "mdi:weather-cloudy" },
	45: { label: "Foggy", icon: "mdi:weather-fog" },
	48: { label: "Foggy", icon: "mdi:weather-fog" },
	51: { label: "Light drizzle", icon: "mdi:weather-rainy" },
	53: { label: "Drizzle", icon: "mdi:weather-rainy" },
	55: { label: "Heavy drizzle", icon: "mdi:weather-pouring" },
	56: { label: "Freezing drizzle", icon: "mdi:weather-hail" },
	57: { label: "Freezing drizzle", icon: "mdi:weather-hail" },
	61: { label: "Light rain", icon: "mdi:weather-rainy" },
	63: { label: "Rain", icon: "mdi:weather-pouring" },
	65: { label: "Heavy rain", icon: "mdi:weather-pouring" },
	66: { label: "Freezing rain", icon: "mdi:weather-hail" },
	67: { label: "Freezing rain", icon: "mdi:weather-hail" },
	71: { label: "Light snow", icon: "mdi:weather-snowy" },
	73: { label: "Snow", icon: "mdi:weather-snowy" },
	75: { label: "Heavy snow", icon: "mdi:weather-snowy-heavy" },
	77: { label: "Snow grains", icon: "mdi:weather-snowy" },
	80: { label: "Rain showers", icon: "mdi:weather-partly-rainy" },
	81: { label: "Rain showers", icon: "mdi:weather-pouring" },
	82: { label: "Heavy showers", icon: "mdi:weather-pouring" },
	85: { label: "Snow showers", icon: "mdi:weather-snowy" },
	86: { label: "Heavy snow showers", icon: "mdi:weather-snowy-heavy" },
	95: { label: "Thunderstorm", icon: "mdi:weather-lightning-rainy" },
	96: { label: "Thunderstorm", icon: "mdi:weather-lightning-rainy" },
	99: { label: "Thunderstorm", icon: "mdi:weather-lightning-rainy" },
};

const isUSLocation = (lat: number, lon: number) =>
	lat >= 24 && lat <= 72 && lon >= -171 && lon <= -66;

export const HomePage: Component<HomePageProps> = function (cx) {
	cx.mount = () => {
		const root = cx.root;
		const doc = root.ownerDocument;
		const view = doc.defaultView!;
		const form = root.querySelector<HTMLFormElement>("#sj-form")!;
		const input = root.querySelector<HTMLInputElement>("#sj-address")!;
		const autocomplete = root.querySelector<HTMLDivElement>("#autocomplete")!;
		const weatherWidget = root.querySelector<HTMLDivElement>("#weather-widget")!;
		const weatherLocation = root.querySelector<HTMLDivElement>("#weather-location")!;
		const weatherTemp = root.querySelector<HTMLSpanElement>("#weather-temp")!;
		const weatherCondition = root.querySelector<HTMLSpanElement>("#weather-condition")!;
		const weatherIcon = root.querySelector<HTMLElement>("#weather-icon")!;
		const weatherUnit = root.querySelector<HTMLSpanElement>(".weather-temp-unit")!;
		const rssPanel = root.querySelector<HTMLDivElement>("#rss-panel")!;
		const rssList = root.querySelector<HTMLUListElement>("#rss-list")!;
		const goButton = root.querySelector<HTMLButtonElement>("#sj-go")!;
		let selected = -1;
		let suggestionRequest = 0;
		let suggestionTimer: number | undefined;

		const navigate = (url: string) => view.parent.postMessage({ type: "liberty:navigate", url }, "*");
		const showSuggestions = (items: string[]) => {
			autocomplete.replaceChildren();
			selected = -1;
			for (const item of items) {
				const el = doc.createElement("div");
				el.className = "suggestion";
				el.textContent = item;
				el.onclick = () => { input.value = item; autocomplete.hidden = true; input.focus(); };
				autocomplete.append(el);
			}
			autocomplete.hidden = !items.length;
		};
		const renderSuggestions = () => {
			const query = input.value.trim();
			if (!query) { showSuggestions([]); return; }
			const request = ++suggestionRequest;
			view.parent.postMessage({ type: "liberty:autocomplete-request", query, request }, "*");
		};
		form.onsubmit = (event) => { event.preventDefault(); if (input.value.trim()) navigate(input.value); };
		input.oninput = () => { if (suggestionTimer) view.clearTimeout(suggestionTimer); suggestionTimer = view.setTimeout(renderSuggestions, 180); };
		input.onkeydown = (event) => {
			const items = [...autocomplete.children] as HTMLElement[];
			if (event.key === "ArrowDown") { event.preventDefault(); selected = Math.min(selected + 1, items.length - 1); }
			if (event.key === "ArrowUp") { event.preventDefault(); selected = Math.max(selected - 1, 0); }
			if (event.key === "Enter" && selected >= 0) { event.preventDefault(); input.value = items[selected].textContent ?? ""; autocomplete.hidden = true; }
			if (event.key === "Escape") autocomplete.hidden = true;
			items.forEach((item, index) => item.classList.toggle("selected", index === selected));
		};
		doc.addEventListener("click", (event) => { if (!(event.target as Element).closest(".search-row")) autocomplete.hidden = true; });

		const renderWeather = (data: WeatherData | null) => {
			if (!data || !Number.isFinite(data.temperature)) { weatherWidget.hidden = true; return; }
			const code = weatherCodeMap[data.weatherCode ?? -1] ?? { label: "Weather", icon: "mdi:weather-partly-cloudy" };
			const isUS = Boolean(data.isUS);
			const tempCelsius = Number(data.temperature);
			const tempValue = isUS ? (tempCelsius * 9) / 5 + 32 : tempCelsius;
			weatherLocation.textContent = data.location || "Current location";
			weatherTemp.textContent = String(Math.round(tempValue));
			weatherUnit.textContent = isUS ? "°F" : "°C";
			weatherCondition.textContent = code.label;
			weatherIcon.setAttribute("icon", code.icon);
			weatherWidget.hidden = false;
		};
		const getWeatherForCoordinates = async (lat: number, lon: number, fallbackLocation = "Current location") => {
			try {
				const response = await view.fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`, { cache: "no-store" });
				if (!response.ok) throw new Error("Weather API request failed");
				const weather = await response.json();
				renderWeather({ location: fallbackLocation, temperature: weather?.current?.temperature_2m, weatherCode: weather?.current?.weather_code, isUS: isUSLocation(lat, lon) });
			} catch (error) { console.warn("Weather fetch failed:", error); renderWeather({ location: fallbackLocation, temperature: 21, weatherCode: 1, isUS: true }); }
		};
		const loadIpLocation = async () => {
			try {
				const response = await view.fetch("https://ipapi.co/json/", { cache: "no-store" });
				if (!response.ok) throw new Error("IP geo lookup failed");
				const data = await response.json();
				const lat = Number(data.latitude), lon = Number(data.longitude);
				if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("IP geo lookup returned invalid coordinates");
				await getWeatherForCoordinates(lat, lon, data.city || data.region || data.country_name || "Current location");
			} catch (error) { console.warn("Falling back to default weather:", error); renderWeather({ location: "New York", temperature: 21, weatherCode: 1, isUS: true }); }
		};
		const showWeatherLoading = (label = "Locating…") => { weatherLocation.textContent = label; weatherTemp.textContent = "--"; weatherCondition.textContent = "Checking location"; weatherIcon.setAttribute("icon", "mdi:map-marker-radius"); weatherWidget.hidden = false; };
		const requestWeatherLocation = async () => {
			if (!view.navigator.geolocation) { await loadIpLocation(); return; }
			showWeatherLoading("Requesting location…");
			view.parent.postMessage({ type: "liberty:geolocation-request" }, "*");
		};
		weatherWidget.addEventListener("click", () => { void requestWeatherLocation(); });

		const renderHeadlines = (articles: NewsArticle[]) => {
			rssList.replaceChildren();
			if (!articles.length) { rssPanel.hidden = true; return; }
			for (const article of articles) {
				const item = doc.createElement("li"); item.className = "rss-item";
				const link = doc.createElement("a"); link.className = "rss-link"; link.href = article.link ?? ""; link.textContent = article.title ?? ""; link.rel = "noopener noreferrer"; link.target = "_blank";
				link.onclick = (event) => { event.preventDefault(); const rawUrl = String(article.link || "").trim(); if (!rawUrl) return; try { const parsed = new URL(rawUrl); if (["localhost", "127.0.0.1", "::1"].includes(parsed.hostname.toLowerCase())) return; } catch { return; } view.parent.postMessage({ type: "liberty:open-new-tab", url: rawUrl }, "*"); };
				const source = doc.createElement("span"); source.className = "rss-source"; source.textContent = article.source || "News";
				item.append(link, source); rssList.append(item);
			}
			rssPanel.hidden = false;
		};
		const loadHeadlines = async () => { try { const response = await view.fetch("http://localhost:4143/api/news", { cache: "no-store" }); if (!response.ok) throw new Error("News request failed"); const data = await response.json(); renderHeadlines(Array.isArray(data?.articles) ? data.articles : []); } catch { renderHeadlines([]); } };
		view.addEventListener("message", (event) => {
			if (event.data?.type === "liberty:autocomplete-response" && event.data.request === suggestionRequest) showSuggestions(Array.isArray(event.data.suggestions) ? event.data.suggestions : []);
			if (event.data?.type === "liberty:geolocation-response") {
				if (event.data.success && Number.isFinite(event.data.latitude) && Number.isFinite(event.data.longitude)) void getWeatherForCoordinates(Number(event.data.latitude), Number(event.data.longitude)); else void loadIpLocation();
			}
		});
		showWeatherLoading("Requesting location…"); void requestWeatherLocation(); void loadHeadlines();
		view.setInterval(() => void loadHeadlines(), 5 * 60 * 1000);

		let targetX = 50, targetY = 50, targetOpacity = 0, currentX = 50, currentY = 50, currentOpacity = 0;
		doc.addEventListener("mousemove", (event) => { const rect = goButton.getBoundingClientRect(); const closestX = Math.max(rect.left, Math.min(event.clientX, rect.right)); const closestY = Math.max(rect.top, Math.min(event.clientY, rect.bottom)); const distance = Math.hypot(event.clientX - closestX, event.clientY - closestY); targetOpacity = Math.max(0, Math.min(1, 1 - distance / 180)); targetX = ((event.clientX - rect.left) / rect.width) * 100; targetY = ((event.clientY - rect.top) / rect.height) * 100; });
		const animate = () => { currentX += (targetX - currentX) * 0.08; currentY += (targetY - currentY) * 0.08; currentOpacity += (targetOpacity - currentOpacity) * 0.08; goButton.style.setProperty("--mouse-x", `${currentX}%`); goButton.style.setProperty("--mouse-y", `${currentY}%`); goButton.style.setProperty("--mouse-opacity", String(currentOpacity)); view.requestAnimationFrame(animate); };
		animate();
	};

	return <main class="sheet"><div class="main-center">
		<div title="Project Liberty" class="flex-center logo-wrapper header-center"><div style="display: flex; flex-direction: column; align-items: center"><div style="font-size: 1.2em; margin-bottom: 0.2em; color: #fff">Welcome to</div><img class="logo-image" src={this.logo} alt="Project Liberty" /></div></div>
		<div class="flex-center desc center-margin"></div>
		<form id="sj-form" class="flex-center search-row"><input id="sj-search-engine" value="https://www.google.com/search?q=%s" type="hidden" /><input id="sj-address" type="text" placeholder="Search the web freely" autocomplete="off" /><div id="autocomplete" class="autocomplete" hidden></div><button id="sj-go" type="submit"><span>Go</span></button></form>
		<div id="weather-widget" class="weather-widget" hidden><div class="weather-header"><div class="weather-title">Weather</div><div id="weather-location" class="weather-location">Use my location</div></div><div class="weather-body"><div class="weather-temp"><span id="weather-temp" class="weather-temp-value">--</span><span class="weather-temp-unit">°C</span></div><div class="weather-condition"><iconify-icon id="weather-icon" class="weather-icon" icon="mdi:weather-sunny"></iconify-icon><span id="weather-condition">Tap to enable</span></div></div></div>
		<div id="rss-panel" class="rss-panel" hidden><div class="rss-title">Headlines</div><ul id="rss-list" class="rss-list"></ul></div>
		<p class="meta">Scramjet {this.version} · <a href={`https://github.com/MercuryWorkshop/scramjet/commit/${this.build}`} target="_blank">Build {this.build}</a></p>
	</div></main>;
};

export { styles as homePageStyles };
