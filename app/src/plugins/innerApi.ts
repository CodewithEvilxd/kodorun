// Inner API for app-level imperative updates
// This allows components to refresh without reactive subscriptions

type RefreshCallback = () => void;
type ShowPluginCallback = (pluginId: string) => void;
type OpenBrowserUrlCallback = (url: string) => void;

class InnerApi {
  private bottomBarRefresh: RefreshCallback | null = null;
  private showPlugin: ShowPluginCallback | null = null;
  private openBrowserUrlHandler: OpenBrowserUrlCallback | null = null;
  private pendingBrowserUrl: string | null = null;

  // Register the bottom bar's refresh function
  registerBottomBar(refresh: RefreshCallback) {
    this.bottomBarRefresh = refresh;
  }

  // Unregister when component unmounts
  unregisterBottomBar() {
    this.bottomBarRefresh = null;
  }

  // Call this to refresh the bottom bar
  refreshBottomBar() {
    this.bottomBarRefresh?.();
  }

  registerPluginNavigation(showPlugin: ShowPluginCallback) {
    this.showPlugin = showPlugin;
  }

  unregisterPluginNavigation() {
    this.showPlugin = null;
  }

  registerBrowserOpenUrl(handler: OpenBrowserUrlCallback) {
    this.openBrowserUrlHandler = handler;
  }

  unregisterBrowserOpenUrl() {
    this.openBrowserUrlHandler = null;
  }

  openBrowserUrl(url: string) {
    const trimmed = url.trim();
    if (!trimmed) return;
    this.showPlugin?.("browser");
    if (this.openBrowserUrlHandler) {
      this.openBrowserUrlHandler(trimmed);
      return;
    }
    this.pendingBrowserUrl = trimmed;
  }

  consumePendingBrowserUrl(): string | null {
    const pending = this.pendingBrowserUrl;
    this.pendingBrowserUrl = null;
    return pending;
  }

  showBrainrot() {
    this.showPlugin?.("brainrot");
  }

  showAIChat() {
    this.showPlugin?.("ai");
  }
}

// Singleton instance
export const innerApi = new InnerApi();

// Global access for convenience
if (typeof global !== 'undefined') {
  (global as any).app = (global as any).app || {};
  (global as any).app.innerApi = innerApi;
  (global as any).app.showBrainrot = () => innerApi.showBrainrot();
  (global as any).app.showAIChat = () => innerApi.showAIChat();
}
