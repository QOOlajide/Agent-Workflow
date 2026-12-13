export type ATS = "greenhouse" | "lever" | "ashby";
export type Board = { ats: ATS; slug: string; company?: string; priority?: boolean; region?: "eu" };
export type Job = { id: string; source: ATS; slug: string; externalId: string; company: string; title: string; location: string | null; remote: boolean | null; url: string; applyUrl: string | null; description: string | null; postedAt: string | null; updatedAt: string | null; fetchedAt: string; raw: unknown };
const hosts: Record<string, ATS> = {"boards.greenhouse.io":"greenhouse","job-boards.greenhouse.io":"greenhouse","jobs.lever.co":"lever","jobs.eu.lever.co":"lever","jobs.ashbyhq.com":"ashby"};
export function extractBoard(input: string): Board | null {
  try {
    const u = new URL(input); const ats = hosts[u.hostname];
    if (!ats || !["https:","http:"].includes(u.protocol)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    const slug = ats === "greenhouse" && parts[0] === "embed" ? u.searchParams.get("for") : parts[0];
    if (!slug || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(slug) || ["embed","jobs","api","assets","static","favicon.ico"].includes(slug)) return null;
    return {ats,slug,...(u.hostname === "jobs.eu.lever.co" ? {region:"eu" as const}: {})};
  } catch { return null; }
}
export const boardKey = (b: Board) => [b.ats,b.region ?? "us",b.slug].join(":");
export const pollIntervalMs = (b: Board) => (b.priority ? 3 : 15)*60_000;
export function endpoint(b: Board): string {
  const s = encodeURIComponent(b.slug);
  if (b.ats === "greenhouse") return `https://boards-api.greenhouse.io/v1/boards/${s}/jobs`;
  if (b.ats === "lever") return `https://api.${b.region === "eu" ? "eu." : ""}lever.co/v0/postings/${s}?mode=json`;
  return `https://api.ashbyhq.com/posting-api/job-board/${s}`;
}
type Obj = Record<string, unknown>;
function obj(v: unknown): Obj { if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("Expected object"); return v as Obj; }
function str(v: unknown): string | null { return typeof v === "string" && v.trim() ? v.trim() : null; }
function date(v: unknown): string | null { if (typeof v !== "number" && typeof v !== "string") return null; const d = new Date(v); return Number.isFinite(d.getTime()) ? d.toISOString() : null; }
function url(v: unknown): string | null { const s = str(v); if (!s) return null; try { return new URL(s).protocol === "https:" ? s : null; } catch { return null; } }
export function normalize(b: Board, raw: unknown, fetchedAt = new Date().toISOString()): Job[] {
  const rows = b.ats === "lever" ? raw : obj(raw).jobs;
  if (!Array.isArray(rows)) throw new Error("Invalid ATS snapshot");
  return rows.filter(r => b.ats !== "ashby" || obj(r).isListed !== false).map(r => {
    const j = obj(r); const categories = j.categories ? obj(j.categories) : {};
    const externalId = typeof j.id === "number" ? String(j.id) : str(j.id) ?? (b.ats === "ashby" ? url(j.jobUrl) : null);
    const title = str(b.ats === "lever" ? j.text : j.title);
    const link = url(b.ats === "greenhouse" ? j.absolute_url : b.ats === "lever" ? j.hostedUrl : j.jobUrl);
    if (!externalId || !title || !link) throw new Error("Missing required job fields");
    const location = str(b.ats === "greenhouse" ? (j.location ? obj(j.location).name : null) : b.ats === "lever" ? categories.location : j.location);
    const workplace = str(j.workplaceType)?.toLowerCase();
    return {id:boardKey(b)+":"+externalId,source:b.ats,slug:b.slug,externalId,company:str(j.company_name) ?? b.company ?? b.slug,title,location,remote:typeof j.isRemote === "boolean" ? j.isRemote : workplace === "remote" ? true : workplace === "on-site" || workplace === "hybrid" ? false : null,url:link,applyUrl:url(j.applyUrl),description:str(b.ats === "greenhouse" ? j.content : j.descriptionPlain),postedAt:date(b.ats === "greenhouse" ? j.first_published : b.ats === "lever" ? j.createdAt : b.ats === "ashby" ? j.publishedAt : null),updatedAt:date(b.ats === "greenhouse" ? j.updated_at : null),fetchedAt,raw:r};
  });
}
export async function collect(b: Board, request: typeof fetch = fetch): Promise<Job[]> {
  const response = await request(endpoint(b),{signal:AbortSignal.timeout(15_000),redirect:"error",cache:"no-store"});
  if (!response.ok) throw new Error(`ATS HTTP ${response.status}; Retry-After: ${response.headers.get("retry-after") ?? "unknown"}`);
  return normalize(b,await response.json());
}
export async function discover(indexUrl: string, pattern: string, page = 0, request: typeof fetch = fetch): Promise<Board[]> {
  const u = new URL(indexUrl);
  if (u.origin !== "https://index.commoncrawl.org" || !/^\/CC-MAIN-\d{4}-\d{2}-index$/.test(u.pathname)) throw new Error("Invalid crawl index");
  u.searchParams.set("url",pattern); u.searchParams.set("output","json"); u.searchParams.set("page",String(page));
  const response = await request(u,{signal:AbortSignal.timeout(60_000),redirect:"error"});
  if (!response.ok) throw new Error(`CDX HTTP ${response.status}`);
  const boards = new Map<string,Board>();
  for (const line of (await response.text()).split("\n")) {
    if (!line.trim()) continue;
    const row = obj(JSON.parse(line)); const b = extractBoard(String(row.url ?? ""));
    if (b) boards.set(boardKey(b),b);
  }
  return [...boards.values()];
}
