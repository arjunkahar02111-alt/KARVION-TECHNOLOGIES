"use client";

import React, { useState } from "react";
import { Check, Copy, Download } from "lucide-react";

const TEMPLATES = [
  {
    id: "nginx-hardened",
    title: "Hardened Nginx Reverse Proxy Config",
    category: "Cloud & DevOps",
    license: "MIT License",
    filename: "nginx-karvion.conf",
    code: `server_tokens off;\nserver {\n    listen 443 ssl http2;\n    server_name example.com;\n    client_max_body_size 10m;\n    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;\n    add_header X-Content-Type-Options "nosniff" always;\n    add_header X-Frame-Options "DENY" always;\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}`,
  },
  {
    id: "docker-compose-pg-redis",
    title: "Docker Compose (Node App + Private Postgres + Redis)",
    category: "Containers",
    license: "MIT License",
    filename: "docker-compose.yml",
    code: `services:\n  app:\n    build: .\n    ports: ["127.0.0.1:3000:3000"]\n    depends_on: [postgres, redis]\n    networks: [internal]\n  postgres:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_DB: app_db\n      POSTGRES_USER: app_user\n      POSTGRES_PASSWORD: \${DB_PASSWORD}\n    networks: [internal]\n  redis:\n    image: redis:7-alpine\n    networks: [internal]\nnetworks:\n  internal:\n    driver: bridge`,
  },
  {
    id: "zod-api-route",
    title: "Next.js App Router Zod-Validated POST Endpoint",
    category: "Next.js / TypeScript",
    license: "MIT License",
    filename: "route.ts",
    code: `import { NextResponse } from "next/server";\nimport { z } from "zod";\n\nconst Schema = z.object({ email: z.string().email(), message: z.string().min(10).max(2000) });\n\nexport async function POST(req: Request) {\n  const parsed = Schema.safeParse(await req.json().catch(() => null));\n  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message }, { status: 400 });\n  return NextResponse.json({ ok: true });\n}`,
  },
  {
    id: "linux-checklist",
    title: "Ubuntu VPS Baseline Hardening Checklist",
    category: "Linux & Security",
    license: "CC BY 4.0",
    filename: "linux-hardening-checklist.md",
    code: `# Ubuntu VPS Hardening Checklist\n- [ ] Create non-root sudo user\n- [ ] Disable SSH PasswordAuthentication & PermitRootLogin\n- [ ] Enable UFW (allow 22, 80, 443 only)\n- [ ] Install & enable fail2ban\n- [ ] Enable unattended-upgrades\n- [ ] Bind PostgreSQL/Redis to 127.0.0.1 or private Docker bridge\n- [ ] Schedule daily encrypted pg_dump backups`,
  },
];

export function ResourcesClient() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const download = (filename: string, code: string) => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase text-[#89AACC]">
                <span>{t.category}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                  {t.license}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-white">{t.title}</h2>
              <pre className="p-4 rounded-2xl bg-black/60 border border-white/10 text-[11px] font-mono-tech text-neutral-200 overflow-x-auto max-h-56">
                {t.code}
              </pre>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => copy(t.id, t.code)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full liquid-glass text-xs text-white cursor-pointer"
              >
                {copiedId === t.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#89AACC]" />}
                {copiedId === t.id ? "Copied" : "Copy Snippet"}
              </button>
              <button
                type="button"
                onClick={() => download(t.filename, t.code)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download {t.filename}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
