import { EventEmitter } from "node:events";

export interface AnnouncementChangeEvent {
  version: string;
  timestamp: string;
  reason: string;
}

declare global {
  var __karvionAnnouncementBus: EventEmitter | undefined;
  var __karvionAnnouncementVersion: string | undefined;
}

function getAnnouncementBus(): EventEmitter {
  if (!globalThis.__karvionAnnouncementBus) {
    const bus = new EventEmitter();
    bus.setMaxListeners(200);
    globalThis.__karvionAnnouncementBus = bus;
  }
  return globalThis.__karvionAnnouncementBus;
}

export function getAnnouncementVersion(): string {
  if (!globalThis.__karvionAnnouncementVersion) {
    globalThis.__karvionAnnouncementVersion = new Date().toISOString();
  }
  return globalThis.__karvionAnnouncementVersion;
}

export function emitAnnouncementChange(reason = "updated"): AnnouncementChangeEvent {
  const timestamp = new Date().toISOString();
  const version = `${timestamp}-${Math.random().toString(36).slice(2, 8)}`;
  globalThis.__karvionAnnouncementVersion = version;
  const event: AnnouncementChangeEvent = { version, timestamp, reason };
  getAnnouncementBus().emit("change", event);
  return event;
}

export function subscribeAnnouncementChanges(
  listener: (event: AnnouncementChangeEvent) => void
): () => void {
  const bus = getAnnouncementBus();
  bus.on("change", listener);
  return () => {
    bus.off("change", listener);
  };
}
