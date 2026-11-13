import { css, createState, type Component } from "dreamland/core";
import {
  INTERNAL_PAGE_URLS,
  navigateTab,
  type BrowserTab,
} from "./BrowserView";

type DockProps = {
  tab: BrowserTab;
};

const dockState = createState({ collapsed: false });

const items = [
  { label: "Home", icon: "home", url: INTERNAL_PAGE_URLS.home },
  { label: "Games", icon: "sports_esports", url: INTERNAL_PAGE_URLS.games },
  { label: "Apps", icon: "apps", url: INTERNAL_PAGE_URLS.apps },
  { label: "Chat", icon: "chat_bubble", url: INTERNAL_PAGE_URLS.chat },
  { label: "Settings", icon: "settings", url: INTERNAL_PAGE_URLS.settings },
] as const;

export const Dock: Component<DockProps> = function () {
  const isActive = (url: string) =>
    url === INTERNAL_PAGE_URLS.home
      ? this.tab.url === "" || this.tab.url === url
      : this.tab.url === url;

  return (
    <div class="dock-root">
      {use(dockState.collapsed).map((collapsed) =>
        collapsed ? (
          <button
            type="button"
            class="dock-reveal"
            aria-label="Show navigation dock"
            title="Show navigation dock"
            on:click={() => (dockState.collapsed = false)}
          >
            <span class="material-symbols-outlined">chevron_right</span>
          </button>
        ) : (
          <nav class="app-dock" aria-label="Liberty navigation">
            {items.map((item) => (
              <button
                type="button"
                class={use(this.tab.url).map(
                  () => `dock-item ${isActive(item.url) ? "active" : ""}`,
                )}
                aria-label={item.label}
                title={item.label}
                on:click={() => navigateTab(this.tab, item.url)}
              >
                <span class="material-symbols-outlined">{item.icon}</span>
                <span class="dock-label">{item.label}</span>
              </button>
            ))}
            <button
              type="button"
              class="dock-item dock-hide"
              aria-label="Hide navigation dock"
              title="Hide navigation dock"
              on:click={() => (dockState.collapsed = true)}
            >
              <span class="material-symbols-outlined">chevron_left</span>
              <span class="dock-label">Hide</span>
            </button>
          </nav>
        ),
      )}
    </div>
  );
};

Dock.style = css`
  :scope {
    position: absolute;
    top: 50%;
    left: 18px;
    z-index: 5;
    transform: translateY(-50%);
  }
  .app-dock {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 8px;
    border: 1px solid rgba(202, 231, 255, 0.24);
    border-radius: 18px;
    background: linear-gradient(145deg, rgba(15, 34, 58, 0.9), rgba(5, 15, 29, 0.84));
    box-shadow:
      0 18px 42px rgba(0, 0, 0, 0.32),
      inset 0 1px rgba(255, 255, 255, 0.22),
      inset 1px 0 rgba(255, 255, 255, 0.08),
      0 0 24px rgba(70, 150, 255, 0.14);
    backdrop-filter: blur(28px) saturate(165%);
    -webkit-backdrop-filter: blur(28px) saturate(165%);
  }
  .dock-reveal {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 5;
    display: inline-flex;
    width: 24px;
    height: 58px;
    align-items: center;
    justify-content: center;
    padding: 0;
    transform: none;
    border: 1px solid rgba(202, 231, 255, 0.24);
    border-left: 0;
    border-radius: 0 12px 12px 0;
    color: rgba(235, 247, 255, 0.82);
    background: rgba(9, 24, 44, 0.9);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28), inset 0 1px rgba(255, 255, 255, 0.16);
    backdrop-filter: blur(20px) saturate(155%);
    -webkit-backdrop-filter: blur(20px) saturate(155%);
    cursor: pointer;
    transition: width 0.2s ease, color 0.2s ease, background 0.2s ease;
  }
  .dock-reveal:hover {
    width: 30px;
    color: #76e0c0;
    background: rgba(27, 62, 91, 0.96);
  }
  .dock-item {
    display: flex;
    width: 64px;
    min-height: 54px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 7px 4px;
    border: 0;
    border-radius: 12px;
    color: rgba(235, 247, 255, 0.88);
    background: rgba(123, 178, 235, 0.1);
    text-shadow: 0 1px 5px rgba(0, 0, 0, 0.8);
    cursor: pointer;
    transition: color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  }
  .dock-item:hover,
  .dock-item.active {
    color: #f3fbff;
    background: rgba(126, 182, 255, 0.28);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.16), 0 0 16px rgba(75, 155, 255, 0.12);
  }
  .dock-item:hover {
    transform: translateX(2px);
  }
  .dock-hide {
    margin-top: 2px;
    
    border-radius: 10px;
    color: rgba(218, 241, 255, 0.56);
    background: transparent;
  }
  .dock-item .material-symbols-outlined {
    font-size: 21px;
  }
  .dock-label {
    font-family: "Plus Jakarta Sans", sans-serif;
    font-size: 0.62rem;
    line-height: 1;
  }
  @media (max-width: 620px) {
    :scope {
      top: auto;
      left: 50%;
      bottom: 12px;
      flex-direction: row;
      transform: translateX(-50%);
    }
    .app-dock {
      flex-direction: row;
    }
    .dock-item:hover {
      transform: translateY(-2px);
    }
    .dock-reveal {
      top: auto;
      bottom: 0;
      left: 0;
      transform: none;
      width: 42px;
      height: 28px;
      border-left: 1px solid rgba(202, 231, 255, 0.24);
      border-radius: 0 12px 12px 0;
    }
  }
`;
