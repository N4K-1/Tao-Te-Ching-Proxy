import { css, type Component } from "dreamland/core";
import {
  INTERNAL_PAGE_URLS,
  navigateTab,
  type BrowserTab,
} from "./BrowserView";

type DockProps = {
  tab: BrowserTab;
};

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
    </nav>
  );
};

Dock.style = css`
  :scope {
    position: absolute;
    top: 50%;
    left: 18px;
    z-index: 5;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 8px;
    transform: translateY(-50%);
    border: 1px solid rgba(202, 231, 255, 0.24);
    border-radius: 18px;
    background: linear-gradient(145deg, rgba(217, 239, 255, 0.16), rgba(100, 157, 211, 0.06));
    box-shadow:
      0 18px 42px rgba(0, 0, 0, 0.32),
      inset 0 1px rgba(255, 255, 255, 0.22),
      inset 1px 0 rgba(255, 255, 255, 0.08),
      0 0 24px rgba(70, 150, 255, 0.08);
    backdrop-filter: blur(28px) saturate(165%);
    -webkit-backdrop-filter: blur(28px) saturate(165%);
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
    color: rgba(218, 241, 255, 0.68);
    background: rgba(202, 232, 255, 0.025);
    cursor: pointer;
    transition: color 0.2s ease, background 0.2s ease, transform 0.2s ease;
  }
  .dock-item:hover,
  .dock-item.active {
    color: #f3fbff;
    background: rgba(126, 182, 255, 0.2);
    box-shadow: inset 0 1px rgba(255, 255, 255, 0.16), 0 0 16px rgba(75, 155, 255, 0.12);
  }
  .dock-item:hover {
    transform: translateX(2px);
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
    .dock-item:hover {
      transform: translateY(-2px);
    }
  }
`;
