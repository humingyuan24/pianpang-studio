export type Product = { name: string; desc: string; price: string; cycle: string };
export type Category = { id: string; title: string; en: string; tagline: string; color: string; gradient: string; products: Product[] };

export const site = {
  name: "偏旁广告",
  email: "942167921@qq.com",
  socials: [] as { label: string; href: string }[],
  nav: [
    { label: "服务", id: "categories" },
    { label: "案例", id: "works" },
    { label: "态度", id: "statement" },
    { label: "联系", id: "contact" },
  ],
  categories: [
    {
      id: "brand", title: "品牌全案", en: "BRAND", tagline: "从 0 到 1，把品牌造出来",
      color: "#7c8cff", gradient: "linear-gradient(135deg,#1e38ff 0%,#7c8cff 60%,#d8ff3e 135%)",
      products: [
        { name: "品牌诊断", desc: "市场、竞品、用户三维扫描，输出一份能直接用的定位建议书。", price: "¥3,800", cycle: "1–2 周" },
        { name: "品牌策略全案", desc: "定位、命名、口号、品牌故事，一条线打透。", price: "¥12,800 起", cycle: "3–4 周" },
        { name: "品牌焕新计划", desc: "老品牌年轻化改造，从视觉到话术，含落地陪跑。", price: "¥28,000 起", cycle: "6–8 周" },
      ],
    },
    {
      id: "visual", title: "视觉识别", en: "VISUAL", tagline: "让识别有记忆点",
      color: "#ff7a3e", gradient: "linear-gradient(135deg,#ff4d00 0%,#ff7a3e 60%,#ffc46e 130%)",
      products: [
        { name: "Logo 设计", desc: "3 个创意方向、多轮微调，交付全套源文件与规范。", price: "¥6,800 起", cycle: "2 周" },
        { name: "VI 视觉系统", desc: "从标志规范到办公物料、门店应用的一整套手册。", price: "¥16,000 起", cycle: "4–5 周" },
        { name: "包装设计", desc: "货架思维做设计，让产品在货架上自己会说话。", price: "¥9,800 起", cycle: "3 周" },
      ],
    },
    {
      id: "film", title: "广告片与短视频", en: "FILM", tagline: "15 秒也能讲一个好故事",
      color: "#ff4fa0", gradient: "linear-gradient(135deg,#e6007f 0%,#ff4fa0 55%,#ff9cc8 130%)",
      products: [
        { name: "社媒短片", desc: "15–30 秒竖屏短片，脚本、拍摄、剪辑一条龙。", price: "¥8,000 起", cycle: "2 周" },
        { name: "品牌形象片", desc: "60–180 秒品牌大片，从概念到成片全程主理。", price: "¥35,000 起", cycle: "5–6 周" },
        { name: "TVC 监制", desc: "代理比稿、导演推荐、现场监制，替你把关。", price: "¥面议", cycle: "按项目" },
      ],
    },
    {
      id: "social", title: "社媒与增长", en: "SOCIAL", tagline: "把内容送到对的眼前",
      color: "#3ee6ff", gradient: "linear-gradient(135deg,#00b3d8 0%,#3ee6ff 55%,#d8ff3e 135%)",
      products: [
        { name: "内容月度陪跑", desc: "内容日历 + 图文短视频素材，按月稳定供给。", price: "¥6,000/月 起", cycle: "按月" },
        { name: "账号代运营", desc: "全托管运营，周报数据复盘，增长看得见。", price: "¥12,000/月 起", cycle: "按月" },
        { name: "投放素材包", desc: "信息流、开屏素材批量设计与 A/B 测试。", price: "¥4,800 起", cycle: "1–2 周" },
      ],
    },
    {
      id: "offline", title: "线下与空间", en: "SPACE", tagline: "走进真实空间里",
      color: "#a06bff", gradient: "linear-gradient(135deg,#6a2bff 0%,#a06bff 55%,#e0c3ff 130%)",
      products: [
        { name: "快闪店设计", desc: "主题、动线、物料一体化的短期空间方案。", price: "¥20,000 起", cycle: "4–6 周" },
        { name: "展览导视系统", desc: "展馆动线规划与导视设计，观众不迷路。", price: "¥10,000 起", cycle: "3 周" },
        { name: "物料全套", desc: "名片、画册、易拉宝等日常物料一次配齐。", price: "¥5,600 起", cycle: "1–2 周" },
      ],
    },
  ] as Category[],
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
