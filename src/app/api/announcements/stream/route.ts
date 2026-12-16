import { getAnnouncementVersion, subscribeAnnouncementChanges } from "@/lib/announcement-events";
import { getActiveAnnouncements } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let cleanupFn: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      let lastSnapshotHash = "";

      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
          cleanupFn?.();
        }
      };

      const pushSnapshot = async (forceRefresh = false) => {
        if (closed) return;
        try {
          if (forceRefresh) {
            await ensureMongoHydrated({ forceRefresh: true });
          }
          const now = Date.now();
          const items = getActiveAnnouncements(now);
          const hash = JSON.stringify(
            items.map((i) => [i.id, i.updatedAt, i.isActive, i.priority, i.title, i.message, i.ctaUrl])
          );
          if (hash !== lastSnapshotHash) {
            lastSnapshotHash = hash;
            const payload = JSON.stringify({
              ok: true,
              data: items,
              serverTime: new Date(now).toISOString(),
              version: getAnnouncementVersion(),
            });
            safeEnqueue(`event: announcements\ndata: ${payload}\n\n`);
          }
        } catch {
          // Keep stream alive silently on transient refresh hiccups
        }
      };

      await ensureMongoHydrated({ forceRefresh: true });
      await pushSnapshot(false);

      const unsubscribe = subscribeAnnouncementChanges(() => {
        void pushSnapshot(false);
      });

      const refreshTimer = setInterval(() => {
        void pushSnapshot(true);
      }, 15000);

      const keepAliveTimer = setInterval(() => {
        safeEnqueue(`: keepalive ${Date.now()}\n\n`);
      }, 20000);

      // Graceful max lifetime (55s) so serverless environments never timeout mid-stream; EventSource auto-reconnects
      const maxLifetimeTimer = setTimeout(() => {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed
        }
      }, 55000);

      const cleanup = () => {
        if (closed) return;
        closed = true;
        unsubscribe();
        clearInterval(refreshTimer);
        clearInterval(keepAliveTimer);
        clearTimeout(maxLifetimeTimer);
      };
      cleanupFn = cleanup;

      req.signal.addEventListener("abort", () => {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      cleanupFn?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-cache, no-transform, must-revalidate",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
