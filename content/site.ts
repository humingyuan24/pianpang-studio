export const site = {
  name: "偏旁广告",
  email: "942167921@qq.com",
  socials: [] as { label: string; href: string }[],
  nav: [
    { label: "能力", id: "capabilities" },
    { label: "案例", id: "works" },
    { label: "态度", id: "statement" },
    { label: "联系", id: "contact" },
  ],
  capabilities: [
    { title: "品牌策略", text: "一句话说清你是谁、对谁说、凭什么。", image: "studio" },
    { title: "视觉识别", text: "Logo、字体、色、图形，长成一套能打的东西。", image: "corn" },
    { title: "广告片与内容", text: "15 秒到 3 分钟，TVC 到社媒短片。", image: "live" },
    { title: "社媒与投放", text: "内容日历、素材、账号陪跑。", image: "beer" },
    { title: "线下体验", text: "快闪、空间导视、包装与物料。", image: "books" },
  ],
  works: [
    { name: "北纬47° 鲜食玉米", title: "把一根玉米讲成一个产地", tags: ["品牌焕新", "包装系统", "电商视觉"], image: "corn", alt: "开阔的农田与地平线，案例摄影示意" },
    { name: "回响 LIVE", title: "让每场演出都值得拍照", tags: ["年度主视觉", "海报系统", "现场内容"], image: "live", alt: "舞台与演出现场，案例摄影示意" },
    { name: "山外山 精酿", title: "苦一点，才像大人", tags: ["新品上市", "TVC", "快闪"], image: "beer", alt: "精酿啤酒摄影，案例摄影示意" },
    { name: "拾贝 儿童书店", title: "让孩子自己挑一本", tags: ["空间导视", "会员体系", "插画系统"], image: "books", alt: "书架与阅读空间，案例摄影示意" },
  ],
  process: [
    { title: "诊断", text: "看市场、看竞品、看你自己。", detail: "找到品牌现在的位置，也找到还没被占据的位置。" },
    { title: "策略", text: "一句话：你是谁、对谁说、凭什么。", detail: "把复杂信息收成一个清楚的判断。" },
    { title: "创意", text: "一个大 Idea，加三个执行方向。", detail: "先找到那个关键偏旁，再让它长出不同形态。" },
    { title: "制作", text: "片、图、字、物料，自己下场做。", detail: "从第一张草图到最终交付，保持每个细节一致。" },
    { title: "复盘", text: "数据回看，下一轮更准。", detail: "用真实反馈校准下一次创作。" },
  ],
  clients: ["北纬47°", "山外山", "回响 LIVE", "拾贝书店", "慢慢咖啡", "青屿民宿", "既白", "三号线", "松果剧场", "南风制菓"],
};

export const asset = (path: string) => (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
