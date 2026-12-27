import { Injectable, effect, inject } from '@angular/core';
import { Store } from './store';
import { Ui } from './ui';
import { Voice } from './voice';
import { channelLabel } from './util';

/** What the Android app (Capacitor, mobile/) injects into the page; absent on the web. */
interface CapacitorBridge {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

function bridge(): CapacitorBridge | null {
  const cap = (window as unknown as { Capacitor?: CapacitorBridge }).Capacitor;
  return cap?.isNativePlatform?.() ? cap : null;
}

/**
 * Glue for the Android app, which opens this same site: the back button closes what's open before
 * leaving, and a call keeps running in the background (Android silences the mic of background apps
 * otherwise). On the web it does nothing.
 */
@Injectable({ providedIn: 'root' })
export class Native {
  private ui = inject(Ui);
  private voice = inject(Voice);
  private store = inject(Store);
  readonly app = bridge();

  init() {
    const cap = this.app;
    if (!cap) return;
    document.documentElement.dataset['native'] = cap.getPlatform?.() ?? 'android';
    cap.Plugins['App']?.addListener('backButton', () => this.back());

    // Ongoing-call notification while in a call; it also keeps the mic alive with the screen off.
    const call = cap.Plugins['ResenhaCall'];
    if (!call) return;
    let running = false;
    effect(() => {
      const id = this.voice.channelId();
      const c = id != null ? this.store.channels()[id] : undefined;
      if (id == null) {
        if (running) void call.stop().catch(() => undefined);
        running = false;
        return;
      }
      const name = channelLabel(c, this.store.users(), this.store.me()?.id);
      const guild = c?.guildId != null ? this.store.guilds()[c.guildId]?.name : null;
      running = true;
      void call.start({ title: `Na call · ${name}`, text: guild ? `${guild} · toque para voltar` : 'Toque para voltar à chamada' }).catch(() => undefined);
    });
  }

  /**
   * Android back, like Discord's app: close the topmost thing on screen; from a chat, show the
   * channel list; from the channel list, minimize (not close, so a call keeps going). It never walks
   * the browser history, which would leave the app's page once it runs out.
   */
  private back() {
    const ui = this.ui;
    if (ui.menu() || ui.profile() || ui.picker() || ui.soundboard()) return ui.closeMenus();
    if (ui.lightbox()) return ui.lightbox.set(null);
    if (ui.modals().length) return ui.close();
    if (ui.panel()) return ui.panel.set(null);
    if (ui.mobileMembers()) return ui.mobileMembers.set(false);
    if (ui.mobile() && !ui.mobileNav()) return ui.mobileNav.set(true);
    void this.app?.Plugins['App']?.minimizeApp();
  }
}
