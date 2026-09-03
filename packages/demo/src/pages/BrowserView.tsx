import { css, type Component, createState } from "dreamland/core";
import {
  CatchEscapedLinksPlugin,
  UrlWatcherPlugin,
} from "@mercuryworkshop/scramjet-utils";
import { versionInfo } from "@mercuryworkshop/scramjet";
import { cachePlugin, controller } from "..";
import { demoSettingsStore } from "../store";
import homepage from "./homepage.html?raw";
import games from "./games.html?raw";
import apps from "./apps.html?raw";
import chat from "./chat.html?raw";
import settings from "./settings.html?raw";
import type { Frame } from "@mercuryworkshop/scramjet-controller";
if (typeof document !== "undefined") {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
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

export const INTERNAL_PAGE_URLS = {
  home: "liberty://home",
  games: "liberty://games",
  apps: "liberty://apps",
  chat: "liberty://chat",
  settings: "liberty://settings",
} as const;

const internalPageSources: Record<string, string> = {
  [INTERNAL_PAGE_URLS.home]: homepage,
  [INTERNAL_PAGE_URLS.games]: games,
  [INTERNAL_PAGE_URLS.apps]: apps,
  [INTERNAL_PAGE_URLS.chat]: chat,
  [INTERNAL_PAGE_URLS.settings]: settings,
};

const isInternalPage = (url: string) =>
  url === "" || Object.hasOwn(internalPageSources, url);

const titleCase = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());

export function createBrowserTab(title = "New Tab", url = ""): BrowserTab {
  const tab = createState({
    id: `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    favicon: "",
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
          on:click={() => this.tab.frame?.reload()}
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
        inset 0 1px rgba(255,255,255,0.1),
        0 4px 18px rgba(0,0,0,0.12);
}
  .url-form {
  
    display: flex;
    align-items: center;
    gap: 1em;
    width: 100%;
    min-width: 0;
}
  .url-input {
    font-family: "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif !important;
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
	font-family: "Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif !important;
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
  let realHomepage = internalPageSources[url] ?? homepage;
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
  return `data:text/html;base64,${toBase64(realHomepage)}`;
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
    if (!isInternalPage(tab.url)) return;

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
        const contentWidth = Math.max(
          body.scrollWidth,
          html.scrollWidth,
        );

        const contentHeight = Math.max(
          body.scrollHeight,
          html.scrollHeight,
        );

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
    const documentTitle = iframe.contentDocument?.title.trim();

    if (documentTitle) {
      tab.title = titleCase(documentTitle);
    } else {
      try {
        tab.title = titleCase(new URL(tab.url).hostname || "New Tab");
      } catch {
        tab.title = "New Tab";
      }
    }

    const favicon =
      iframe.contentDocument?.querySelector<HTMLLinkElement>(
        'link[rel~="icon"]',
      );

    tab.favicon = favicon?.href ?? "";

    // If we're on the homepage, automatically scale it.
    if (isInternalPage(tab.url)) {
      setupHomepageScaling();
    } else {
      removeHomepageScaling();
    }
  };

  iframe.addEventListener("load", updateMetadata);

  iframe.src = loadPage(tab.url);

  setTimeout(updateMetadata, 250);

  const urlWatcher = new UrlWatcherPlugin((url) => {
    tab.url = url;

    const navigation = tabNavigation.get(tab);

    if (
      navigation &&
      navigation.entries[navigation.index] !== url
    ) {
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
      new URL(
        `/?goto=${encodeURIComponent(url.href)}`,
        location.origin,
      ),
  );

  tab.frame = controller.createFrame(iframe, {
    plugins: [cachePlugin, urlWatcher, catchEscapedLinks],
  });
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
      if (!entry) return;
      if (message?.type === "liberty:autocomplete-request") {
        const query = String(message.query ?? "").trim();
        const source = event.source;
        if (!query || !source) return;
        fetch(`/api/autocomplete?q=${encodeURIComponent(query)}`)
          .then((response) => (response.ok ? response.json() : []))
          .then((suggestions) => {
            source.postMessage(
              {
                type: "liberty:autocomplete-response",
                request: message.request,
                suggestions: Array.isArray(suggestions) ? suggestions : [],
              },
              { targetOrigin: "*" },
            );
          })
          .catch(() => {
            source.postMessage(
              {
                type: "liberty:autocomplete-response",
                request: message.request,
                suggestions: [],
              },
              { targetOrigin: "*" },
            );
          });
        return;
      }
      if (message?.type === "liberty:geolocation-request") {
        const source = event.source;
        if (!source) return;
        if (!navigator.geolocation) {
          source.postMessage(
            {
              type: "liberty:geolocation-response",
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
                type: "liberty:geolocation-response",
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
                type: "liberty:geolocation-response",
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
      if (message?.type === "liberty:quick-links-request") {
        let links: unknown = [];
        try {
          links = JSON.parse(
            localStorage.getItem("liberty-unblocker-quick-links") || "[]",
          );
        } catch {}
        event.source?.postMessage(
          {
            type: "liberty:quick-links",
            links: Array.isArray(links) ? links : [],
          },
          { targetOrigin: "*" },
        );
        return;
      }
      if (message?.type === "liberty:quick-links-save") {
        try {
          localStorage.setItem(
            "liberty-unblocker-quick-links",
            JSON.stringify(message.links),
          );
        } catch {}
        return;
      }
      if (message?.type === "liberty:open-new-tab") {
        const destination = normalizeAddress(String(message.url ?? ""));
        if (!destination) return;
        const tab = createBrowserTab("New Tab", destination);
        this.tabs = [...this.tabs, tab];
        this.activeTabId = tab.id;
        demoSettingsStore.homeUrl = destination;
        navigateTab(tab, destination);
        return;
      }
      if (!message || message.type !== "liberty:navigate") return;
      const tab = this.tabs.find((item) => item.id === entry[0]);
      const destination = normalizeAddress(String(message.url ?? ""));
      if (!tab || !destination) return;
      demoSettingsStore.homeUrl = destination;
      navigateTab(tab, destination);
    };
    window.addEventListener("message", onHomepageMessage);

    const goto = new URL(location.href).searchParams.get("goto");
    if (goto) {
      const tab = this.tabs[0];
      tab.frame?.go(goto);
      history.replaceState(null, "", location.href.split("?")[0]);
    }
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
