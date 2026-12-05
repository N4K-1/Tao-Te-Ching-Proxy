import { css, type Component } from "dreamland/core";
import BrowserWorkspace from "./pages/BrowserView";
import {
	createBrowserTab,
	Omnibox,
	INTERNAL_PAGE_URLS,
	normalizeAddress,
	type BrowserTab,
} from "./pages/BrowserView";
import { Dock } from "./pages/Dock";
import './pages/style.css';
if (typeof document !== "undefined") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
  document.head.appendChild(link);
}

const App: Component<
	{},
	{},
	{
		tabs: BrowserTab[];
		activeTabId: string;
	}
> = function (cx) {
	const requestedDestination = new URLSearchParams(location.search).get("goto");
	const initialDestination = requestedDestination
		? normalizeAddress(requestedDestination) || INTERNAL_PAGE_URLS.home
		: INTERNAL_PAGE_URLS.home;
	this.tabs ??= [
		createBrowserTab(
			initialDestination === INTERNAL_PAGE_URLS.home ? "Home - Tao" : "New Tab",
			initialDestination,
		),
	];
	if (requestedDestination) {
		const cleanUrl = new URL(location.href);
		cleanUrl.searchParams.delete("goto");
		history.replaceState(null, "", `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`);
	}
	this.activeTabId ??= this.tabs[0].id;

	const activeTab = () =>
		this.tabs.find((tab) => tab.id === this.activeTabId) ?? this.tabs[0];
	const addTab = () => {
		const tab = createBrowserTab("New Tab", "");
		this.tabs = [...this.tabs, tab];
		this.activeTabId = tab.id;
	};
	const closeTab = (tab: BrowserTab) => {
		if (this.tabs.length === 1) return;
		const index = this.tabs.indexOf(tab);
		this.tabs = this.tabs.filter((item) => item !== tab);
		if (tab.id === this.activeTabId) {
			this.activeTabId = this.tabs[Math.max(0, index - 1)].id;
		}
	};

	return (
		<div>
			<div class="top-bar">
				<div class="browser-tabs">
					{use(this.tabs, this.activeTabId).map(([tabs, activeTabId]) =>
						tabs.map((tab) => (
							<div
								key={tab.id}
								class={`browser-tab ${tab.id === activeTabId ? "active" : ""}`}
								on:click={() => (this.activeTabId = tab.id)}
							>
								<span class="browser-tab-favicon-slot">
									<span
										class="browser-tab-favicon"
										style={use(tab.favicon).map((favicon) =>
											favicon
												? `background-image: url("${favicon.replaceAll('"', "%22")}");`
												: ""
										)}
										aria-hidden="true"
									>
										{use(tab.favicon).map((favicon) => (favicon ? "" : "language"))}
									</span>
								</span>
								<span class="browser-tab-title">{use(tab.title)}</span>
								<button
    type="button"
    class="browser-tab-close"
    on:click={(event: MouseEvent) => {
        event.stopPropagation();
        closeTab(tab);
    }}
    aria-label={`Close ${tab.title}`}
    style={tabs.length === 1 ? "visibility: hidden;" : ""}
>
    <span class="material-symbols-outlined">close</span>
</button>
							</div>
						))
					)}
					<button type="button" class="new-tab" on:click={addTab} aria-label="New tab">
						<span class="material-symbols-outlined">add</span>
					</button>
				</div>
				<div class="browser-toolbar">
					{use(this.activeTabId).map(() => <Omnibox tab={activeTab()} />)}
					
				</div>
			</div>
			<div class="browser-panel">
				<BrowserWorkspace
					tabs={use(this.tabs)}
					activeTabId={use(this.activeTabId)}
				/>
				{use(this.activeTabId).map(() => <Dock tab={activeTab()} />)}
			</div>
		</div>
	);
};

App.style = css`
	@import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20,400,0,0");
	@import url("https://googleapis.com");
    
	:scope {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
		margin: 0;
		overflow: hidden;
		position: absolute;
		top: 0;
		left: 0;

		padding: 0;
		background: #07111c;
		box-sizing: border-box;
		isolation: isolate;
	}
	:scope::before {
		content: "";
		position: fixed;
		inset: -12%;
		z-index: -1;
		background:
			radial-gradient(circle at 12% 18%, rgba(89, 37, 211, 0.3), transparent 30%),
			radial-gradient(circle at 84% 22%, rgba(78, 124, 255, 0.34), transparent 28%),
			radial-gradient(circle at 68% 86%, rgba(159, 112, 234, 0.26), transparent 32%),
			linear-gradient(135deg, #07111c 0%, #10243a 48%, #160f27 100%);
		filter: blur(52px);
		transform: scale(1.12);
		 pointer-events: none;
	}
	.material-symbols-outlined {
		font-family: "Material Symbols Outlined";
		font-weight: normal;
		font-style: normal;
		font-size: 11px;
		line-height: 1;
		letter-spacing: normal;
		text-transform: none;
		display: inline-block;
		white-space: nowrap;
		word-wrap: normal;
		direction: ltr;
		-webkit-font-smoothing: antialiased;
	}
	.top-bar {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0;
		margin-bottom: 0;
		border-bottom: 1px solid rgba(202, 231, 255, 0.18);
		background: rgba(7, 17, 28, 0.62);
		backdrop-filter: blur(24px) saturate(150%);
		-webkit-backdrop-filter: blur(24px) saturate(150%);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.22);
	}
	.browser-tabs {
		display: flex;
		align-items: center;
		width: 100%;
		min-height: 28px;
		border-bottom: 1px solid rgba(202, 231, 255, 0.1);
		padding: 0.25em 0.45em 0.25em 0.7em;
		gap: 0.25em;
	}
	.browser-tab {
		font-family: "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif !important;


		display: flex;
		align-items: center;
		gap: 0.3em;
		max-width: 180px;
		min-width: 90px;
		padding: 0.25em 0.45em 0.25em 0.7em;
		
		color: rgba(224, 241, 255, 0.62);
		cursor: pointer;
		font-size: 0.8em;
		border-radius: 7.5px;
	}
	.browser-tab:hover {
		background: rgba(227, 231, 233, 0.08);
	}
	.browser-tab.active {
		background: rgba(196, 232, 255, 0.14);
		color: #f3fbff;
		box-shadow: inset 0 1px rgba(255, 255, 255, 0.2);
	}
	.browser-tab-title {
		font-family: "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		flex: 1;
	}
	.browser-tab-favicon-slot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 13px !important;
		height: 13px !important;
		min-width: 13px !important;
		min-height: 13px !important;
		max-width: 13px !important;
		max-height: 13px !important;
		flex: 0 0 13px;
		overflow: hidden;
		line-height: 13px;
	}
	.browser-tab-favicon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 13px !important;
		height: 13px !important;
		min-width: 13px !important;
		min-height: 13px !important;
		max-width: 13px !important;
		max-height: 13px !important;
		background-position: center;
		background-repeat: no-repeat;
		background-size: contain;
		font-family: "Material Symbols Outlined";
		font-size: 11px !important;
		font-style: normal;
		font-weight: normal;
		text-align: center;
		white-space: nowrap;
		overflow: hidden;
	}
	.browser-tab-fallback-icon {
		font-size: 13px;
		color: #8f8f8f;
		line-height: 13px;
		width: 13px;
		height: 13px;
		flex: 0 0 13px;
	}
	.browser-tab-close,
	.new-tab {
		border: 0;
		background: transparent;
		color: rgba(218, 241, 255, 0.58);
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.25em;
		border-radius: 100px;
	}
	.browser-tab-close {
		opacity: 0 !important;
		pointer-events: none !important;
		transition: opacity 0.2s ease !important;
	}

	.browser-tab:hover .browser-tab-close {
		opacity: 1 !important;
		pointer-events: auto !important;
	}
	.browser-tab-close:hover {
		color: rgba(255, 44, 7, 0.38) !important;
		background: rgba(196, 232, 255, 0.00) !important;
	}
	.browser-tab-close:hover,
	.new-tab:hover {
		color: #fff;
		background: rgba(196, 232, 255, 0.16);
	}
	.browser-tab-close .material-symbols-outlined,
	.new-tab .material-symbols-outlined {
		font-size: 14px;
	}
	.new-tab {
		margin-left: 0.25em;
		
	}
	.browser-toolbar {
		display: flex;
		align-items: stretch;
		min-width: 0;
		width: 100%;
		min-height: 28px;
		background: rgba(7, 17, 28, 0.36);
	}
	.top-actions {
		display: flex;
		align-items: center;
		margin-left: auto;
		padding: 0 0.35em;
		min-height: 28px;
	}
	.browser-panel {
		flex: 1;
		width: 100%;
		min-width: 0;
		min-height: 0;
		display: flex;
		position: relative;
		background: rgba(5, 13, 24, 0.22);
	}
`;
export default App;
