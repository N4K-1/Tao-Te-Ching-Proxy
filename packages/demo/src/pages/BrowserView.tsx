import { css, getDomImpl, setDomImpl, type Component, createState } from "dreamland/core";
import {
  CatchEscapedLinksPlugin,
  UrlWatcherPlugin,
} from "@mercuryworkshop/scramjet-utils";
import { versionInfo } from "@mercuryworkshop/scramjet";
import { cachePlugin, controller } from "..";
import { demoSettingsStore } from "../store";
import apps from "./apps.html?raw";
import chat from "./chat.html?raw";
import settings from "./settings.html?raw";
import school from "./school.html?raw";
import { GamesPage } from "./GamesPage";
import gamesPageStyles from "./games.css?raw";
import { HomePage, homePageStyles } from "./HomePage";
import schoolPageStyles from "./schoolpage.css?raw";
import flamingTextLogo from "../../../../assets/flamingtext_com-183534362.png?inline";
import {
  ManagedPlugin,
  type Frame,
} from "@mercuryworkshop/scramjet-controller";
if (typeof document !== "undefined") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
  document.head.appendChild(link);
}
export type BrowserTab = {
  id: string;
  title: string;
  favicon: string;
  url: string;
  frame: Frame | null;
  history: string[];
  historyIndex: number;
};

type TabNavigation = {
  entries: string[];
  index: number;
};

const tabNavigation = new WeakMap<BrowserTab, TabNavigation>();
const tabIframes = new WeakMap<BrowserTab, HTMLIFrameElement>();

class GameAssetCompatibilityPlugin extends ManagedPlugin {
  constructor() {
    super("game-html-mime", []);
  }

  install(frame: Frame) {
    super.install(frame);
    this.tap(frame.fetchHandler.hooks.fetch.request, (context, props) => {
      if (
        context.parsed.url.hostname !== "cdn.jsdelivr.net" ||
        !/\.(?:wasm|data)(?:\.part\d+)?$/i.test(context.parsed.url.pathname)
      ) {
        return;
      }

      const headers = props.init.headers ?? [];
      props.init.headers = [
        ...headers.filter(
          (header: readonly [string, string]) =>
            header[0].toLowerCase() !== "accept-encoding",
        ),
        ["accept-encoding", "br, gzip"],
      ];
    });
    this.tap(frame.fetchHandler.hooks.fetch.preresponse, (context, props) => {
      const { parsed } = context;
      const isGameDocument =
        (parsed.destination === "document" ||
          parsed.destination === "iframe") &&
        parsed.url.hostname === "cdn.jsdelivr.net" &&
        parsed.url.pathname.startsWith(
          "/gh/N4K-1/miniature-octo-waddle@main/html-main/",
        ) &&
        /\.html(?:-[^/]+)?$/i.test(parsed.url.pathname);

      if (
        isGameDocument &&
        ["text/plain", "application/octet-stream"].includes(
          props.response.headers
            .get("content-type")
            ?.split(";", 1)[0]
            .trim()
            .toLowerCase() ?? "",
        )
      ) {
        const contentType = "text/html; charset=utf-8";
        props.response.headers.set("content-type", contentType);
        props.response.rawHeaders = [
          ...props.response.rawHeaders.filter(
            (header: readonly [string, string]) =>
              header[0].toLowerCase() !== "content-type",
          ),
          ["content-type", contentType],
        ];
      }
    });
  }
}

export const INTERNAL_PAGE_URLS = {
  home: "",
  school: "tao://school",
  games: "tao://games",
  apps: "tao://apps",
  chat: "tao://chat",
  settings: "tao://settings",
} as const;

const INTERNAL_PAGE_TITLES: Record<string, string> = {
  [INTERNAL_PAGE_URLS.home]: "Home - Tao",
  [INTERNAL_PAGE_URLS.school]: "Northstar Learning",
  [INTERNAL_PAGE_URLS.games]: "Games",
  [INTERNAL_PAGE_URLS.apps]: "Apps",
  [INTERNAL_PAGE_URLS.chat]: "Chat",
  [INTERNAL_PAGE_URLS.settings]: "Settings",
};

const internalPageSources: Record<string, string> = {
	[INTERNAL_PAGE_URLS.school]: school,
  [INTERNAL_PAGE_URLS.apps]: apps,
  [INTERNAL_PAGE_URLS.chat]: chat,
  [INTERNAL_PAGE_URLS.settings]: settings,
};
const internalPageComponents: Record<string, Component<any>> = {
  [INTERNAL_PAGE_URLS.home]: HomePage,
	[INTERNAL_PAGE_URLS.games]: GamesPage,
};
const MATERIAL_PATHS: Record<string, string> = {
  home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  school: "M12 3 2 8l10 5 8-4v6h2V8L12 3zm-5 9.2v3.3c0 1.7 2.2 3.5 5 3.5s5-1.8 5-3.5v-3.3l-5 2.5-5-2.5z",
  sports_esports: "M21.58 16.09l-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19h.03c.83 0 1.58-.42 2.02-1.08L9 15h6l1.99 2.92c.45.66 1.2 1.08 2.02 1.08h.03c1.55 0 2.74-1.37 2.54-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm3 3c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z",
  apps: "M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z",
  chat: "M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z",
  settings: "M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z",
};

const createMaterialFavicon = (iconName: string, color = "#ecf8ff") => {
  const path = MATERIAL_PATHS[iconName] ?? "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"><path fill="${color}" d="${path}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const INTERNAL_PAGE_FAVICONS: Record<string, string> = {
  [INTERNAL_PAGE_URLS.home]: createMaterialFavicon("home"),
  [INTERNAL_PAGE_URLS.school]: createMaterialFavicon("school"),
  [INTERNAL_PAGE_URLS.games]: createMaterialFavicon("sports_esports"),
  [INTERNAL_PAGE_URLS.apps]: createMaterialFavicon("apps"),
  [INTERNAL_PAGE_URLS.chat]: createMaterialFavicon("chat"),
  [INTERNAL_PAGE_URLS.settings]: createMaterialFavicon("settings"),
};
const isInternalPage = (url: string) =>
  url === "" || Object.hasOwn(internalPageSources, url) || Object.hasOwn(internalPageComponents, url);
const isTaoGameUrl = (url: string) =>
  url.startsWith(
    "https://cdn.jsdelivr.net/gh/N4K-1/miniature-octo-waddle@main/html-main/",
  );

const loadTaoGame = async (iframe: HTMLIFrameElement, url: string) => {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Game request failed: " + response.status);
    let source = await response.text();
    if (!/<base\s/i.test(source)) {
      const baseUrl = new URL(".", url).href;
      source = source.replace(
        /<head(\b[^>]*)>/i,
        '<head$1><base href="' + baseUrl + '">',
      );
    }
    iframe.srcdoc = source;
  } catch (error) {
    console.error("Could not load game document:", error);
    iframe.src = url;
  }
};

export function createBrowserTab(
  title = "New Tab",
  url = "",
  favicon = "",
): BrowserTab {
  const tab = createState({
    id: `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    favicon,
    url,
    frame: null as Frame | null,
    history: url ? [url] : [""],
    historyIndex: 0,
  }) as BrowserTab;
  tabNavigation.set(tab, {
    entries: url ? [url] : [""],
    index: 0,
  });
  return tab;
}

export const browserState = createBrowserTab();

export function normalizeAddress(input: string) {
  const value = input.trim();
  if (!value) return "";

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    if (
      ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname.toLowerCase())
    ) {
      return "";
    }
    return parsed.href;
  } catch {}

  if (
    /^(?:www\.)?(?:localhost|(?:[^\s./]+\.)+[^\s./]+)(?::\d+)?(?:[/?#][^\s]*)?$/i.test(
      value,
    )
  ) {
    const hostname = value.replace(/^https?:\/\//i, "").split(/[/?#]/)[0];
    if (["localhost", "127.0.0.1", "::1"].includes(hostname.toLowerCase())) {
      return "";
    }
    return `https://${value}`;
  }
  return `https://duckduckgo.com/?q=${encodeURIComponent(value)}`;
}

export function navigateTab(tab: BrowserTab, url: string, record = true) {
  if (Object.hasOwn(INTERNAL_PAGE_TITLES, url)) {
    tab.title = INTERNAL_PAGE_TITLES[url];
  }
  if (Object.hasOwn(INTERNAL_PAGE_FAVICONS, url)) {
    tab.favicon = INTERNAL_PAGE_FAVICONS[url];
  }
  
  const navigation = tabNavigation.get(tab) ?? {
    entries: tab.history.length ? [...tab.history] : [""],
    index: Math.max(0, tab.historyIndex),
  };
  tabNavigation.set(tab, navigation);
  if (record) {
    navigation.entries = [
      ...navigation.entries.slice(0, navigation.index + 1),
      url,
    ];
    navigation.index = navigation.entries.length - 1;
  }
  tab.history = [...navigation.entries];
  tab.historyIndex = navigation.index;
  tab.url = url;
  if (isInternalPage(url)) {
    tabIframes.get(tab)?.setAttribute("src", loadPage(url));
  } else if (isTaoGameUrl(url)) {
    const iframe = tabIframes.get(tab);
    if (iframe) void loadTaoGame(iframe, url);
  } else {
    tab.frame?.go(url);
  }
}

export const Omnibox: Component<{ tab: BrowserTab }> = function (cx) {
  const navigate = () => {
    const destination = normalizeAddress(this.tab.url);
    if (!destination) return;
    this.tab.url = destination;

    demoSettingsStore.homeUrl = this.tab.url;
    navigateTab(this.tab, this.tab.url);
  };
  const goBack = () => {
    const navigation = tabNavigation.get(this.tab) ?? {
      entries: [...this.tab.history],
      index: this.tab.historyIndex,
    };
    if (navigation.index <= 0 && this.tab.url) {
      navigation.entries = ["", this.tab.url];
      navigation.index = 1;
    }
    if (navigation.index <= 0) return;
    tabNavigation.set(this.tab, navigation);
    navigation.index -= 1;
    navigateTab(this.tab, navigation.entries[navigation.index], false);
  };
  const goForward = () => {
    const navigation = tabNavigation.get(this.tab);
    if (!navigation || navigation.index >= navigation.entries.length - 1)
      return;
    navigation.index += 1;
    navigateTab(this.tab, navigation.entries[navigation.index], false);
  };
  return (
    <form
      class="url-form"
      on:submit={(e: SubmitEvent) => {
        e.preventDefault();
        navigate();
      }}
    >
      <div class="omnibox-nav" aria-hidden="true">
        <button type="button" class="nav-btn" on:click={goBack}>
          <span class="material-symbols-outlined">arrow_back</span>
        </button>

        <button type="button" class="nav-btn" on:click={goForward}>
          <span class="material-symbols-outlined">arrow_forward</span>
        </button>

        <button
          type="button"
          class="nav-btn"
          on:click={() => {
            if (this.tab.url === INTERNAL_PAGE_URLS.school) {
              navigateTab(this.tab, INTERNAL_PAGE_URLS.home);
            } else {
              this.tab.frame?.reload();
            }
          }}
        >
          <span class="material-symbols-outlined">refresh</span>
        </button>
      </div>

      <div class="browser-omnibox-shell">
        <input
          id="search"
          class="url-input"
          type="text"
          value={use(this.tab.url)}
          on:input={(event: InputEvent) => {
            this.tab.url = (event.target as HTMLInputElement).value;
          }}
          spellcheck="false"
          placeholder="Enter URL or search..."
        />
      </div>
    </form>
  );
};
Omnibox.style = css`
  :scope {
    display: flex;
    align-items: center;
    padding: 0.4em 0.6em;
    background: rgba(175, 220, 255, 0.06);
    border-bottom: 1px solid rgba(202, 231, 255, 0.12);
    min-width: 0;
    width: 100%;
  }
  .browser-omnibox-shell {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 0.35em;
    min-width: 0;
    border: 1px solid rgba(210, 239, 255, 0.16);
    border-radius: 8px;
    background: rgba(202, 232, 255, 0.08);
    padding: 0.18em 0.28em;
    box-shadow:
      inset 0 1px rgba(255, 255, 255, 0.1),
      0 4px 18px rgba(0, 0, 0, 0.12);
    flex: 1;
  }
  .omnibox-nav {
    display: flex;
    align-items: center;
    gap: 0.5em;
    flex-shrink: 0;
  }
  .nav-btn {
    border: 0;
    background: transparent;
    color: rgba(218, 241, 255, 0.62);
    width: 2em;
    height: 2em;
    padding: 0;
    border-radius: 10px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .nav-btn:hover {
    background: rgba(202, 231, 255, 0.16);
    color: #d0d0d0;
  }
  .browser-omnibox-shell .material-symbols-outlined {
    font-size: 15px !important;
    line-height: 1 !important;
    font-variation-settings:
      "OPSZ" 20,
      "wght" 300,
      "FILL" 0,
      "GRAD" 0;
  }
  .browser-omnibox-shell {
    display: flex;
    flex: 1;
    width: 100%;
    min-width: 0;
    align-items: center;
    border: 1px solid rgba(210, 239, 255, 0.16);
    border-radius: 8px;
    background: rgba(202, 232, 255, 0.08);
    padding: 0.18em 0.28em;
    box-shadow:
      inset 0 1px rgba(255, 255, 255, 0.1),
      0 4px 18px rgba(0, 0, 0, 0.12);
  }
  .url-form {
    display: flex;
    align-items: center;
    gap: 1em;
    width: 100%;
    min-width: 0;
  }
  .url-input {
    font-family:
      "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif !important;
    box-sizing: border-box;
    width: 100%;
    padding: 0.22em 0.18em;
    font-size: 0.9em;
    border: 1px solid transparent;
    border-radius: 3px;
    background: transparent;
    color: #ecf8ff;
    outline: none;
  }

  .url-input::placeholder {
    font-family:
      "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif !important;
    color: #6f7680;
  }
  .url-input:-webkit-autofill,
  .url-input:-webkit-autofill:hover,
  .url-input:-webkit-autofill:focus,
  .url-input:-webkit-autofill:active {
    -webkit-text-fill-color: #ecf8ff !important;
    -webkit-background-clip: text !important;
    background-clip: text !important;
    transition: background-color 9999s ease-in-out 0s;
  }
`;

const toBase64 = (value: string) => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
};

const loadPage = (url: string) => {
  if (Object.hasOwn(internalPageComponents, url)) return "about:blank";
  let realHomepage = internalPageSources[url] ?? internalPageSources[INTERNAL_PAGE_URLS.apps];
	if (url === INTERNAL_PAGE_URLS.school) {
		realHomepage = realHomepage.replace("<!-- SCHOOL_STYLES -->", `<style>${schoolPageStyles}</style>`);
	}
  realHomepage = realHomepage.replaceAll(
    "{{SCRAMJET_VERSION}}",
    String(versionInfo.version),
  );
  realHomepage = realHomepage.replaceAll(
    "{{SCRAMJET_BUILD}}",
    String(versionInfo.build),
  );
  realHomepage = realHomepage.replaceAll(
    "{{SCRAMJET_DATE_PRETTY}}",
    new Date(versionInfo.date).toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    }),
  );
  realHomepage = realHomepage.replaceAll(
    "{{FLAMINGTEXT_LOGO}}",
    flamingTextLogo,
  );
  return `data:text/html;base64,${toBase64(realHomepage)}`;
};

const renderInternalPage = (doc: Document, url: string) => {
  const component = internalPageComponents[url];
  if (!component) return;

  const isGames = url === INTERNAL_PAGE_URLS.games;
  const styles = isGames ? gamesPageStyles : homePageStyles;
  const logo = flamingTextLogo;

  doc.open();
  const isHome = url === INTERNAL_PAGE_URLS.home;
  const pageTitle = isGames ? "Games" : isHome ? "Home - Tao" : "Tao";
  doc.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${pageTitle}</title><style>${styles}</style></head><body></body></html>`);
  doc.close();
  const body = doc.body ?? doc.createElement("body");
  if (!body.parentNode) doc.documentElement.append(body);

  const previousDom = getDomImpl();
  const frameWindow = doc.defaultView!;
  setDomImpl([
    doc,
    frameWindow.Node,
    (text = "") => doc.createTextNode(text),
    (text = "") => doc.createComment(text),
    () => `dlcss-${Math.random().toString(36).slice(2)}`,
    () => false,
    undefined,
  ]);
  try {
    const page = isGames
		? <GamesPage />
		: <HomePage logo={logo} version={String(versionInfo.version)} build={String(versionInfo.build)} />;
    body.append(page);
  } finally {
    setDomImpl(previousDom);
  }

  if (!isGames) {
		const externalScript = doc.createElement("script");
		externalScript.src = "https://code.iconify.design/iconify-icon/2.1.0/iconify-icon.min.js";
		doc.head.append(externalScript);
	}
};

const BrowserWorkspace: Component<
  {
    tabs: BrowserTab[];
    activeTabId: string;
  },
  {},
  {
    workspaceEl: HTMLDivElement;
  }
> = function (cx) {
  const iframes = new Map<string, HTMLIFrameElement>();

  const updateVisibility = () => {
    for (const [id, iframe] of iframes) {
      iframe.style.display = id === this.activeTabId ? "block" : "none";
    }
  };

  const addFrame = (tab: BrowserTab) => {
    const iframe = document.createElement("iframe");

    iframe.className = "browser-frame";

    iframe.style.cssText =
      "background: white; flex: 1; border: none; display: none;";

    this.workspaceEl.append(iframe);

    iframes.set(tab.id, iframe);
    tabIframes.set(tab, iframe);

    let homepageResizeObserver: ResizeObserver | null = null;
    let homepageMutationObserver: MutationObserver | null = null;
    let homepageResizeHandler: (() => void) | null = null;

    const removeHomepageScaling = () => {
      homepageResizeObserver?.disconnect();
      homepageResizeObserver = null;

      homepageMutationObserver?.disconnect();
      homepageMutationObserver = null;

      if (homepageResizeHandler) {
        window.removeEventListener("resize", homepageResizeHandler);
        homepageResizeHandler = null;
      }
    };

    const setupHomepageScaling = () => {
      removeHomepageScaling();

      // Only scale our homepage.
      // Normal websites should be left completely alone.
      if (tab.url !== "") return;

      const doc = iframe.contentDocument;
      const body = doc?.body;
      const html = doc?.documentElement;

      if (!doc || !body || !html) return;

      let frame = 0;

      const scaleHomepage = () => {
        cancelAnimationFrame(frame);

        frame = requestAnimationFrame(() => {
          // Make sure the page itself doesn't create scrollbars.
          html.style.overflow = "hidden";
          body.style.overflow = "hidden";

          // Reset the transform before measuring the natural size.
          body.style.transform = "none";
          body.style.transformOrigin = "top center";

          // Natural content dimensions.
          const contentWidth = Math.max(body.scrollWidth, html.scrollWidth);

          const contentHeight = Math.max(body.scrollHeight, html.scrollHeight);

          // Actual iframe / BrowserView dimensions.
          const availableWidth = iframe.clientWidth;
          const availableHeight = iframe.clientHeight;

          if (
            !contentWidth ||
            !contentHeight ||
            !availableWidth ||
            !availableHeight
          ) {
            return;
          }

          // Calculate how much we need to shrink the homepage.
          const scaleX = availableWidth / contentWidth;
          const scaleY = availableHeight / contentHeight;

          // Never enlarge the homepage.
          const scale = Math.min(1, scaleX, scaleY);

          body.style.transformOrigin = "top center";
          body.style.transform = `scale(${scale})`;

          // Keep the body centered after scaling.
          body.style.marginLeft = "auto";
          body.style.marginRight = "auto";
        });
      };

      // Initial scale.
      scaleHomepage();

      // Recalculate when the iframe itself changes size.
      homepageResizeObserver = new ResizeObserver(() => {
        scaleHomepage();
      });

      homepageResizeObserver.observe(iframe);

      // Recalculate if RSS/weather/etc. changes the homepage's content.
      homepageMutationObserver = new MutationObserver(() => {
        scaleHomepage();
      });

      homepageMutationObserver.observe(body, {
        childList: true,
        subtree: true,
        attributes: true,
      });

      // Recalculate on browser/window resizing.
      homepageResizeHandler = () => {
        scaleHomepage();
      };

      window.addEventListener("resize", homepageResizeHandler);

      // Give widgets/images/fonts a moment to finish loading.
      setTimeout(scaleHomepage, 100);
      setTimeout(scaleHomepage, 500);
      setTimeout(scaleHomepage, 1000);
    };

    const updateMetadata = () => {
  // 1. Instantly handle static internal pages
  if (Object.hasOwn(INTERNAL_PAGE_TITLES, tab.url)) {
    tab.title = INTERNAL_PAGE_TITLES[tab.url];
    tab.favicon = INTERNAL_PAGE_FAVICONS[tab.url] ?? "";
    if (tab.url === "") setupHomepageScaling();
    return;
  }

  // 2. Extract Document Title for external websites
  try {
    const documentTitle = iframe.contentDocument?.title.trim();
    tab.title = documentTitle || new URL(tab.url).hostname || "New Tab";
  } catch {
    try {
      tab.title = new URL(tab.url).hostname || "New Tab";
    } catch {
      tab.title = "New Tab";
    }
  }

  // 3. Extract Favicon for external websites with fallback
  try {
    const faviconEl = iframe.contentDocument?.querySelector<HTMLLinkElement>(
      'link[rel~="icon"]',
    );
    if (faviconEl?.href) {
      tab.favicon = faviconEl.href;
    } else if (tab.url.startsWith("http")) {
      const origin = new URL(tab.url).origin;
      tab.favicon = `https://www.google.com/s2/favicons?domain=${origin}&sz=32`;
    }
  } catch {
    if (tab.url.startsWith("http")) {
      try {
        const origin = new URL(tab.url).origin;
        tab.favicon = `https://www.google.com/s2/favicons?domain=${origin}&sz=32`;
      } catch {
        tab.favicon = "";
      }
    }
  }

  // 4. Handle homepage scaling teardown
  removeHomepageScaling();
};

    iframe.addEventListener("load", () => {
      if (Object.hasOwn(internalPageComponents, tab.url) && iframe.contentDocument) {
        renderInternalPage(iframe.contentDocument, tab.url);
      }
      updateMetadata();
    });

    iframe.src = isInternalPage(tab.url) ? loadPage(tab.url) : "about:blank";

    setTimeout(updateMetadata, 250);

    const urlWatcher = new UrlWatcherPlugin((url) => {
      tab.url = url;

      const navigation = tabNavigation.get(tab);

      if (navigation && navigation.entries[navigation.index] !== url) {
        navigation.entries = [
          ...navigation.entries.slice(0, navigation.index + 1),
          url,
        ];

        navigation.index = navigation.entries.length - 1;

        tab.history = [...navigation.entries];
        tab.historyIndex = navigation.index;
      }

      updateMetadata();
    });

    const catchEscapedLinks = new CatchEscapedLinksPlugin(
      (url) =>
        new URL(`/?goto=${encodeURIComponent(url.href)}`, location.origin),
    );

    tab.frame = controller.createFrame(iframe, {
      plugins: [new GameAssetCompatibilityPlugin(), cachePlugin, urlWatcher, catchEscapedLinks],
    });

    if (tab.url && !isInternalPage(tab.url)) {
      if (isTaoGameUrl(tab.url)) {
        void loadTaoGame(iframe, tab.url);
      } else {
        tab.frame.go(tab.url);
      }
    }
  };

  const reconcileFrames = () => {
    const tabsById = new Map(this.tabs.map((tab) => [tab.id, tab]));
    for (const tab of this.tabs) {
      if (!iframes.has(tab.id)) addFrame(tab);
    }
    for (const [id, iframe] of iframes) {
      if (!tabsById.has(id)) {
        iframe.remove();
        iframes.delete(id);
      }
    }
    updateVisibility();
  };

  cx.mount = async () => {
    await controller.wait();
    reconcileFrames();
    use(this.tabs).listen(reconcileFrames);
    use(this.activeTabId).listen(updateVisibility);
    const onHomepageMessage = (event: MessageEvent) => {
      const message = event.data;
      const entry = [...iframes.entries()].find(
        ([, iframe]) => iframe.contentWindow === event.source,
      );
      if (message?.type === "tao:open-new-tab") {
        const requestedUrl = String(message.url ?? "");
        const destination = normalizeAddress(requestedUrl);
        if (!destination) return;
        const title = String(message.title ?? "New Tab");
        const favicon = String(message.favicon ?? "");
        const tab = createBrowserTab(title, destination, favicon);
        this.tabs = [...this.tabs, tab];
        this.activeTabId = tab.id;
        demoSettingsStore.homeUrl = destination;
        navigateTab(tab, destination);
        return;
      }
      if (!entry) return;
      if (message?.type === "tao:autocomplete-request") {
        const query = String(message.query ?? "").trim();
        const source = event.source;
        if (!query || !source) return;
        fetch(`/api/autocomplete?q=${encodeURIComponent(query)}`)
          .then((response) => (response.ok ? response.json() : []))
          .then((suggestions) => {
            source.postMessage(
              {
                type: "tao:autocomplete-response",
                request: message.request,
                suggestions: Array.isArray(suggestions) ? suggestions : [],
              },
              { targetOrigin: "*" },
            );
          })
          .catch(() => {
            source.postMessage(
              {
                type: "tao:autocomplete-response",
                request: message.request,
                suggestions: [],
              },
              { targetOrigin: "*" },
            );
          });
        return;
      }
      if (message?.type === "tao:geolocation-request") {
        const source = event.source;
        if (!source) return;
        if (!navigator.geolocation) {
          source.postMessage(
            {
              type: "tao:geolocation-response",
              success: false,
              error: "Geolocation unsupported",
            },
            { targetOrigin: "*" },
          );
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (position) => {
            source.postMessage(
              {
                type: "tao:geolocation-response",
                success: true,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              },
              { targetOrigin: "*" },
            );
          },
          (error) => {
            source.postMessage(
              {
                type: "tao:geolocation-response",
                success: false,
                error: error.message || "Permission denied",
              },
              { targetOrigin: "*" },
            );
          },
          {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0,
          },
        );
        return;
      }
      if (message?.type === "tao:quick-links-request") {
        let links: unknown = [];
        try {
          links = JSON.parse(
            localStorage.getItem("tao-quick-links") || "[]",
          );
        } catch {}
        event.source?.postMessage(
          {
            type: "tao:quick-links",
            links: Array.isArray(links) ? links : [],
          },
          { targetOrigin: "*" },
        );
        return;
      }
      if (message?.type === "tao:quick-links-save") {
        try {
          localStorage.setItem(
            "tao-quick-links",
            JSON.stringify(message.links),
          );
        } catch {}
        return;
      }
      if (!message || message.type !== "tao:navigate") return;
      const tab = this.tabs.find((item) => item.id === entry[0]);
      const destination = normalizeAddress(String(message.url ?? ""));
      if (!tab || !destination) return;
      demoSettingsStore.homeUrl = destination;
      navigateTab(tab, destination);
    };
    window.addEventListener("message", onHomepageMessage);

  };

  return <div class="browser-workspace" this={use(this.workspaceEl)}></div>;
};

BrowserWorkspace.style = css`
  :scope {
    flex: 1;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }

  .browser-frame {
    background: white;
    flex: 1;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    border: none;
    display: none;
    overflow: hidden;
  }

  .browser-frame.active {
    display: block;
  }
`;

export default BrowserWorkspace;
