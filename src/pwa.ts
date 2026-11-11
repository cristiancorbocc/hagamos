// App instalable: registro del service worker (solo en producción) y aviso de instalación en Android.

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();

/** Registra el service worker. En desarrollo no, para no cachear código que cambia todo el tiempo. */
export function registerServiceWorker(isProd: boolean, nav: Navigator | undefined = globalThis.navigator): boolean {
  if (!isProd || !nav || !('serviceWorker' in nav)) return false;
  window.addEventListener('load', () => {
    nav.serviceWorker.register('/sw.js').catch(() => undefined); // si falla, la app funciona igual online
  });
  return true;
}

/** Guarda el aviso nativo de instalación (Chrome/Android) para mostrarlo desde nuestro botón. */
export function listenForInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    listeners.forEach((l) => l());
  });
}

export const canInstall = () => deferredPrompt !== null;

export function onInstallAvailabilityChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function promptInstall(): Promise<boolean> {
  if (!deferredPrompt) return false;
  const prompt = deferredPrompt;
  deferredPrompt = null;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  listeners.forEach((l) => l());
  return outcome === 'accepted';
}

/** iPhone/iPad en Safari, todavía no instalada: ahí no hay aviso nativo, se explica con texto. */
export function isIosSafariNotInstalled(nav: Navigator | undefined = globalThis.navigator): boolean {
  if (!nav) return false;
  const ua = nav.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua);
  const standalone = (nav as Navigator & { standalone?: boolean }).standalone === true;
  return ios && !standalone && /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua);
}
