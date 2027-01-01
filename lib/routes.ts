export type StudioView =
  | "home"
  | "services"
  | "capabilities"
  | "formats"
  | "diagnose"
  | "work"
  | "showreel"
  | "ideas"
  | "makeover"
  | "reviews"
  | "studio"
  | "extract"
  | "glyph-lab"
  | "slogan"
  | "checkup"
  | "story"
  | "team"
  | "pricing"
  | "booking"
  | "portal"
  | "contact";

export const SCROLL_TARGET_KEY = "pianpang-scroll-target-v1";

export const VIEW_PATHS: Record<StudioView, string> = {
  home: "/",
  services: "/services",
  capabilities: "/capabilities",
  formats: "/formats",
  diagnose: "/diagnose",
  work: "/work",
  showreel: "/showreel",
  ideas: "/ideas",
  makeover: "/makeover",
  reviews: "/reviews",
  studio: "/studio",
  extract: "/extract",
  "glyph-lab": "/glyph-lab",
  slogan: "/slogan",
  checkup: "/checkup",
  story: "/story",
  team: "/team",
  pricing: "/pricing",
  booking: "/booking",
  portal: "/portal",
  contact: "/contact",
};

export const SECTION_ROUTES: Record<string, string> = {
  home: "/",

  categories: "/services",
  capabilities: "/capabilities",
  formats: "/formats",
  prescription: "/diagnose",

  works: "/work",
  orbit: "/work",
  showreel: "/showreel",
  ideas: "/ideas",
  makeover: "/makeover",
  echo: "/reviews",
  reviews: "/reviews",

  radicals: "/studio",
  "material-extract": "/extract",
  extract: "/extract",
  glyphlab: "/glyph-lab",
  slogan: "/slogan",
  checkup: "/checkup",
  timeline: "/story",
  team: "/team",
  statement: "/story",

  "price-hub": "/pricing",
  pricing: "/pricing",
  packages: "/pricing",
  matrix: "/pricing",
  estimator: "/pricing",
  orderflow: "/pricing",
  faq: "/pricing",

  booking: "/booking",
  fit: "/booking",

  portal: "/portal",

  contact: "/contact",
  inquiry: "/contact",
};

export const SUB_NAV: { match: string[]; items: { path: string; label: string }[] }[] = [
  {
    match: ["/services", "/capabilities", "/formats", "/diagnose"],
    items: [
      { path: "/services", label: "服务分类" },
      { path: "/capabilities", label: "核心能力" },
      { path: "/formats", label: "内容形态" },
      { path: "/diagnose", label: "品牌偏方" },
    ],
  },
  {
    match: ["/work", "/showreel", "/ideas", "/makeover", "/reviews"],
    items: [
      { path: "/work", label: "概念案例" },
      { path: "/showreel", label: "影像片段" },
      { path: "/ideas", label: "创意方案" },
      { path: "/makeover", label: "改造对比" },
      { path: "/reviews", label: "评价墙" },
    ],
  },
  {
    match: ["/studio", "/extract", "/glyph-lab", "/slogan", "/checkup", "/story", "/team"],
    items: [
      { path: "/studio", label: "偏旁字典" },
      { path: "/extract", label: "素材提取 AI" },
      { path: "/glyph-lab", label: "字形实验室" },
      { path: "/slogan", label: "造句机" },
      { path: "/checkup", label: "品牌体检" },
      { path: "/story", label: "年表态度" },
      { path: "/team", label: "团队" },
    ],
  },
];

export function routeForSection(id: string): string | null {
  if (SECTION_ROUTES[id]) return SECTION_ROUTES[id];
  if (id.startsWith("service-")) return "/services";
  return null;
}

export function viewForPath(pathname: string): StudioView {
  const path = pathname.replace(/\/+$/, "") || "/";
  const entry = Object.entries(VIEW_PATHS).find(([, value]) => value === path);
  return (entry?.[0] as StudioView | undefined) || "home";
}

export function rememberScrollTarget(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SCROLL_TARGET_KEY, JSON.stringify({ id, at: Date.now() }));
  } catch {
    // ignore
  }
}

export function takeScrollTarget(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SCROLL_TARGET_KEY);
    window.sessionStorage.removeItem(SCROLL_TARGET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: string };
    return parsed.id || null;
  } catch {
    return null;
  }
}
