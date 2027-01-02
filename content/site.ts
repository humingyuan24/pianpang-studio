export type Product = { name: string; desc: string; price: string; cycle: string };
export type Subcategory = { name: string; desc: string; products: Product[] };
export type Category = { id: string; title: string; en: string; tagline: string; color: string; gradient: string; subcategories: Subcategory[] };
export type ContentFormat = {
  id: "slogan" | "image" | "video" | "deck";
  label: string;
  en: string;
  title: string;
  note: string;
  image: string;
  alt: string;
  categoryId: string;
  subcategory: string;
  product: string;
};
export type DocumentaryFilm = { source: string; poster: string; duration: number };
export type CaseStudy = {
  name: string; title: string; tags: string[]; image: string; alt: string; challenge: string; idea: string;
  deliverables: string[]; categoryId: string; subcategory: string; film?: DocumentaryFilm;
  imageExtension?: "webp" | "png" | "jpg"; visualTreatment?: "campaign-poster";
};
/* 偏旁字典：把汉字的偏旁对应到品牌的基本功，每个偏旁落在一项具体服务上 */
export type RadicalEntry = {
  glyph: string; name: string; add: string; char: string; en: string;
  line: string; desc: string; categoryId: string;
};
/* 品牌偏方：三个问题配一剂“药”，推荐全部从公开标价的服务里取 */
export type RxGoal = { id: string; label: string; en: string; line: string; categories: string[] };
export type RxStage = { id: string; label: string; desc: string; deep: boolean };
export type RxBudget = { id: string; label: string; desc: string; count: number };

export const site = {
  name: "偏旁广告",
  email: "942167921@qq.com",
  wechat: "18382693016",
  socials: [] as { label: string; href: string }[],
  nav: [
    { label: "百宝典籍", id: "categories" },
    { label: "AI 影像厅", id: "showreel" },
    { label: "素材提取", id: "extract" },
    { label: "精选作品", id: "works" },
    { label: "透明报价", id: "pricing" },
    { label: "联系合作", id: "contact" },
  ],
  categories: [
    { id:"brand", title:"品牌全案", en:"BRAND", tagline:"从定位到落地，把品牌做完整", color:"#7c8cff", gradient:"linear-gradient(135deg,#1e38ff,#7c8cff 60%,#d8ff3e)",
      subcategories:[
        { name:"品牌诊断", desc:"找准问题和机会", products:[{name:"基础诊断",desc:"市场、竞品、受众快速诊断。",price:"¥369",cycle:"1—2 周"},{name:"深度诊断",desc:"完整访谈、调研与战略建议。",price:"¥569 起",cycle:"2—3 周"}]},
        { name:"品牌策略", desc:"建立清晰的品牌判断", products:[{name:"定位策略",desc:"定位、角色、受众与核心差异。",price:"¥629 起",cycle:"3—4 周"},{name:"完整全案",desc:"定位、命名、口号、故事与落地原则。",price:"¥799 起",cycle:"6—8 周"}]},
        { name:"品牌焕新", desc:"让成熟品牌重新生长", products:[{name:"视觉焕新",desc:"识别、符号与表达系统升级。",price:"¥699 起",cycle:"4—6 周"},{name:"品牌陪跑",desc:"阶段性落地指导与执行复盘。",price:"¥499/月 起",cycle:"按月"}]},
      ]},
    { id:"visual", title:"视觉识别", en:"VISUAL", tagline:"让品牌拥有记忆点", color:"#ff7a3e", gradient:"linear-gradient(135deg,#ff4d00,#ff7a3e 60%,#ffc46e)",
      subcategories:[
        { name:"Logo 设计", desc:"标志与核心符号", products:[{name:"基础 Logo",desc:"两个创意方向、规范交付。",price:"¥499 起",cycle:"2 周"},{name:"品牌组合标识",desc:"主标、中标、副标与应用字形。",price:"¥629 起",cycle:"3 周"}]},
        { name:"VI 视觉系统", desc:"从标志到全套应用", products:[{name:"基础 VI",desc:"标志规范、色彩、字体与基础物料。",price:"¥669 起",cycle:"4—5 周"},{name:"完整 VI",desc:"含办公、包装、门店、展陈应用。",price:"¥799 起",cycle:"6—8 周"}]},
        { name:"包装设计", desc:"让产品在货架上发声", products:[{name:"单品包装",desc:"结构、视觉、印刷与落地规范。",price:"¥569 起",cycle:"3 周"},{name:"系列包装",desc:"系列化母版与多规格延展。",price:"¥699 起",cycle:"4—5 周"}]},
      ]},
    { id:"film", title:"广告片与短视频", en:"FILM", tagline:"15 秒也能讲好故事", color:"#ff4fa0", gradient:"linear-gradient(135deg,#e6007f,#ff4fa0 55%,#ff9cc8)",
      subcategories:[
        { name:"社媒短片", desc:"竖屏与短平快内容", products:[{name:"单条短片",desc:"策划、拍摄、剪辑与字幕。",price:"¥529 起",cycle:"2 周"},{name:"月度短片",desc:"按月供给，含脚本与选题。",price:"¥769/月 起",cycle:"按月"}]},
        { name:"品牌形象片", desc:"讲清楚品牌为什么存在", products:[{name:"标准形象片",desc:"60—120 秒，包含脚本与成片。",price:"¥829 起",cycle:"5—6 周"},{name:"大型品牌片",desc:"导演、演员、场景与完整制作。",price:"¥999 起",cycle:"8—12 周"}]},
        { name:"创意监制", desc:"替客户把住创意与现场", products:[{name:"代理比稿",desc:"方案评审、导演比稿与预算把关。",price:"¥499 起",cycle:"1—2 周"},{name:"全程监制",desc:"前期到后期全部现场监督。",price:"¥面议",cycle:"按项目"}]},
      ]},
    { id:"social", title:"社媒与增长", en:"SOCIAL", tagline:"把内容送到对的眼前", color:"#3ee6ff", gradient:"linear-gradient(135deg,#00b3d8,#3ee6ff 55%,#d8ff3e)",
      subcategories:[
        { name:"内容规划", desc:"选题、日历与内容体系", products:[{name:"内容策略",desc:"账号定位、栏目与年度节奏。",price:"¥499 起",cycle:"2—3 周"},{name:"月度日历",desc:"可执行选题、脚本与素材清单。",price:"¥369/月 起",cycle:"按月"}]},
        { name:"账号运营", desc:"稳定产出与持续互动", products:[{name:"半托管运营",desc:"文案、设计、排期与复盘。",price:"¥529/月 起",cycle:"按月"},{name:"全托管运营",desc:"内容、互动、投放与增长复盘。",price:"¥629/月 起",cycle:"按月"}]},
        { name:"投放素材", desc:"为信息流制作多个战场", products:[{name:"素材基础包",desc:"主图、短视频与落地页素材。",price:"¥429 起",cycle:"1—2 周"},{name:"A/B 测试包",desc:"多角度、多尺寸批量版本。",price:"¥569 起",cycle:"2—3 周"}]},
      ]},
    { id:"offline", title:"线下与空间", en:"SPACE", tagline:"让品牌走进真实场景", color:"#a06bff", gradient:"linear-gradient(135deg,#6a2bff,#a06bff 55%,#e0c3ff)",
      subcategories:[
        { name:"快闪与活动", desc:"短期场景的完整方案", products:[{name:"主题方案",desc:"活动概念、动线、陈列与物料。",price:"¥729 起",cycle:"4—6 周"},{name:"执行落地",desc:"供应商协调、搭建与现场管理。",price:"¥面议",cycle:"按项目"}]},
        { name:"展览导视", desc:"让观众自然找到方向", products:[{name:"导视系统",desc:"动线、标识、图形与应用规范。",price:"¥569 起",cycle:"3—4 周"},{name:"展陈全案",desc:"展陈逻辑、空间、道具与物料。",price:"¥799 起",cycle:"6—8 周"}]},
        { name:"印刷与物料", desc:"日常传播统一配齐", products:[{name:"基础物料",desc:"名片、册子、易拉宝与席卡。",price:"¥459 起",cycle:"1—2 周"},{name:"物料整合包",desc:"标准库、定制模板与印刷文件。",price:"¥629 起",cycle:"3—4 周"}]},
      ]},
    { id:"digital", title:"数字与交互", en:"DIGITAL", tagline:"让浏览成为品牌体验", color:"#00c7b1", gradient:"linear-gradient(135deg,#087c70,#00c7b1 58%,#d8ff3e)",
      subcategories:[
        { name:"官网设计", desc:"信息、视觉与转化协同", products:[{name:"品牌官网",desc:"响应式设计、交互与动效。",price:"¥699 起",cycle:"4—6 周"},{name:"活动页面",desc:"专题、发布会或线上活动页。",price:"¥569 起",cycle:"2—3 周"}]},
        { name:"小程序与 H5", desc:"移动端完整体验", products:[{name:"H5 传播页",desc:"创意互动、分享与数据埋点。",price:"¥569 起",cycle:"2—3 周"},{name:"轻量小程序",desc:"展示、预约与表单功能。",price:"¥769 起",cycle:"5—8 周"}]},
        { name:"交互演示", desc:"让方案被看懂", products:[{name:"品牌交互稿",desc:"高保真原型与使用演示。",price:"¥499 起",cycle:"1—2 周"},{name:"数字展厅",desc:"沉浸式在线展览与可视化。",price:"¥799 起",cycle:"4—8 周"}]},
      ]},
    { id:"content", title:"文案与内容", en:"COPY", tagline:"用对的语言建立关系", color:"#ffc46e", gradient:"linear-gradient(135deg,#d78a00,#ffc46e 60%,#fff0bd)",
      subcategories:[
        { name:"品牌文案", desc:"核心表达与语调", products:[{name:"命名与口号",desc:"品牌命名、短句与宣传语。",price:"¥429 起",cycle:"1—2 周"},{name:"品牌故事",desc:"创始故事、使命愿景与介绍。",price:"¥569 起",cycle:"2—3 周"}]},
        { name:"传播文案", desc:"让传播更容易被记住", products:[{name:"宣传文案",desc:"画册、官网与媒体稿件。",price:"¥369 起",cycle:"1 周"},{name:"活动文案",desc:"海报、主持稿与传播脚本。",price:"¥499 起",cycle:"1—2 周"}]},
        { name:"脚本创作", desc:"从叙事到镜头可执行", products:[{name:"短视频脚本",desc:"15—60 秒分镜与台词。",price:"¥329 起",cycle:"3—5 天"},{name:"广告片脚本",desc:"完整故事、分镜与拍摄提示。",price:"¥629 起",cycle:"2—3 周"}]},
      ]},
    { id:"campaign", title:"整合传播", en:"CAMPAIGN", tagline:"把一个创意传得更远", color:"#e6b8ff", gradient:"linear-gradient(135deg,#8d55bb,#c98ae8 58%,#e6b8ff)",
      subcategories:[
        { name:"传播策划", desc:"战略、渠道与节奏", products:[{name:"传播策略",desc:"目标、主题、渠道与执行节奏。",price:"¥629 起",cycle:"2—3 周"},{name:"年度传播",desc:"主题日历、内容与活动联动。",price:"¥869 起",cycle:"4—6 周"}]},
        { name:"新媒体传播", desc:"在线放大品牌声量", products:[{name:"专题传播",desc:"平台组合、素材与活动设计。",price:"¥569 起",cycle:"2—3 周"},{name:"开屏与声量",desc:"跨平台视觉与传播排期。",price:"¥面议",cycle:"按项目"}]},
        { name:"活动传播", desc:"线上线下统一发声", products:[{name:"发布会传播",desc:"主题、视频、现场与媒体内容。",price:"¥799 起",cycle:"4—8 周"},{name:"节日营销",desc:"营销主题与整套传播资产。",price:"¥629 起",cycle:"2—4 周"}]},
      ]},
    { id:"culture", title:"IP 与文创", en:"IP", tagline:"让品牌拥有角色与世界观", color:"#82b26d", gradient:"linear-gradient(135deg,#3d7438,#82b26d 58%,#d8ff3e)",
      subcategories:[
        { name:"IP 形象", desc:"角色、表情与世界观", products:[{name:"单个角色",desc:"造型、表情与基础应用。",price:"¥569 起",cycle:"3—4 周"},{name:"IP 完整包",desc:"角色体系、世界观与应用规范。",price:"¥799 起",cycle:"6—8 周"}]},
        { name:"文创产品", desc:"把品牌做成能带走的东西", products:[{name:"文创套装",desc:"选品、视觉、包装与制作。",price:"¥699 起",cycle:"4—6 周"},{name:"盲盒与周边",desc:"角色衍生、包装与发售方案。",price:"¥面议",cycle:"按项目"}]},
        { name:"IP 空间应用", desc:"角色进入真实场景", products:[{name:"IP 展陈",desc:"角色展示、互动与指引。",price:"¥729 起",cycle:"4—6 周"},{name:"商业美陈",desc:"橱窗、主题节点与节日装置。",price:"¥799 起",cycle:"6—8 周"}]},
      ]},
    { id:"photo", title:"摄影与美术指导", en:"PHOTO", tagline:"构图、光线和画面都要准确", color:"#9f9fa5", gradient:"linear-gradient(135deg,#4f5055,#9f9fa5 58%,#f2efe8)",
      subcategories:[
        { name:"产品摄影", desc:"让商品有说服力", products:[{name:"白底与电商",desc:"主图、细节与使用场景。",price:"¥429 起",cycle:"3—5 天"},{name:"场景与生活方式",desc:"品牌感场景拍摄与后期。",price:"¥629 起",cycle:"1—2 周"}]},
        { name:"人物与空间", desc:"记录品牌真实状态", products:[{name:"人物形象",desc:"企业、团队或代言人形象。",price:"¥569 起",cycle:"1—2 天"},{name:"空间摄影",desc:"门店、展厅与办公空间。",price:"¥499 起",cycle:"1—2 天"}]},
        { name:"美术指导", desc:"统一镜头表达", products:[{name:"单次拍摄指导",desc:"场景、美术、道具与执行把关。",price:"¥499 起",cycle:"按档期"},{name:"系列拍摄指导",desc:"视觉母本与多场景规范。",price:"¥699 起",cycle:"按项目"}]},
      ]},
    { id:"artwork", title:"插画与平面", en:"ART", tagline:"用独特画面建立视觉记忆", color:"#ffb36b", gradient:"linear-gradient(135deg,#c66a26,#ffb36b 58%,#fff0bd)",
      subcategories:[
        { name:"商业插画", desc:"为品牌制作专属插画", products:[{name:"基础插画",desc:"单幅人物、场景或主题插画。",price:"¥329 起",cycle:"3—5 天"},{name:"插画系列",desc:"统一风格的多幅组合。",price:"¥629 起",cycle:"2—3 周"}]},
        { name:"海报设计", desc:"一眼抓住注意力", products:[{name:"活动海报",desc:"主题、版式与数字交付。",price:"¥229 起",cycle:"3—5 天"},{name:"系列海报",desc:"主视觉与多规格延展。",price:"¥569 起",cycle:"1—2 周"}]},
        { name:"画册与刊物", desc:"把内容组织成可读故事", products:[{name:"基础画册",desc:"版式、排版与印刷准备。",price:"¥569 起",cycle:"2—3 周"},{name:"高端画册",desc:"策划、文案、设计与制版。",price:"¥799 起",cycle:"4—6 周"}]},
      ]},
    { id:"government", title:"政企与事业单位", en:"PUBLIC", tagline:"严肃、清晰、可落地", color:"#5878a8", gradient:"linear-gradient(135deg,#2f4f76,#5878a8 58%,#b8c8df)",
      subcategories:[
        { name:"政务宣传", desc:"政策和成果清楚传达", products:[{name:"宣传单页",desc:"政策、活动或成果说明。",price:"¥369 起",cycle:"1—2 周"},{name:"宣传片案",desc:"策划、脚本、拍摄与成片。",price:"¥799 起",cycle:"4—6 周"}]},
        { name:"品牌形象", desc:"建立可信而完整的形象", products:[{name:"形象设计",desc:"标志、色彩、版式与规范。",price:"¥699 起",cycle:"4—6 周"},{name:"展陈全案",desc:"展厅、展板、导览与物料。",price:"¥面议",cycle:"按项目"}]},
        { name:"活动执行", desc:"会议、发布与公共活动", products:[{name:"视觉执行",desc:"主视觉、现场、物料与数字。",price:"¥629 起",cycle:"2—4 周"},{name:"全案执行",desc:"策划、设计、供应与现场统筹。",price:"¥面议",cycle:"按项目"}]},
      ]},
    { id:"education", title:"教育与培训", en:"EDU", tagline:"让知识更容易被理解", color:"#5681ff", gradient:"linear-gradient(135deg,#2949bd,#5681ff 58%,#b7c5ff)",
      subcategories:[
        { name:"课程视觉", desc:"课程封面与体系", products:[{name:"课程包装",desc:"封面、模板、讲义与预告。",price:"¥569 起",cycle:"2—3 周"},{name:"课程体系",desc:"品牌、课程体系与传播物料。",price:"¥729 起",cycle:"4—6 周"}]},
        { name:"教学课件", desc:"复杂内容清晰呈现", products:[{name:"基础课件",desc:"PPT 模板与重点页面美化。",price:"¥369 起",cycle:"1—2 周"},{name:"动画课件",desc:"可播放的教学演示与动画。",price:"¥629 起",cycle:"2—4 周"}]},
        { name:"招生传播", desc:"让目标学员看懂价值", products:[{name:"宣传页",desc:"课程介绍、报名页与海报。",price:"¥499 起",cycle:"1—2 周"},{name:"招生视频",desc:"脚本、拍摄、剪辑与分发。",price:"¥699 起",cycle:"3—5 周"}]},
      ]},
    { id:"industry", title:"产业与制造", en:"INDUSTRY", tagline:"把技术讲成商业价值", color:"#4e9c88", gradient:"linear-gradient(135deg,#286b5b,#4e9c88 58%,#a9d8ca)",
      subcategories:[
        { name:"企业形象", desc:"让制造业具备品牌温度", products:[{name:"企业手册",desc:"画册、官网与基础介绍。",price:"¥629 起",cycle:"3—4 周"},{name:"品牌全案",desc:"定位、识别、传播与落地。",price:"¥869 起",cycle:"8—12 周"}]},
        { name:"产品传播", desc:"技术、参数与优势可见", products:[{name:"产品画册",desc:"结构、应用与技术卖点。",price:"¥569 起",cycle:"2—3 周"},{name:"产品演示片",desc:"产品、工艺与应用场景动画。",price:"¥799 起",cycle:"4—6 周"}]},
        { name:"展会营销", desc:"展位、样品与现场成交", products:[{name:"展位视觉",desc:"展板、数字、导览与物料。",price:"¥699 起",cycle:"3—5 周"},{name:"展会整案",desc:"主题、展位、视频与现场执行。",price:"¥面议",cycle:"按项目"}]},
      ]},
    { id:"fmcg", title:"快消与零售", en:"FMCG", tagline:"货架之外也要有记忆", color:"#ff5c4d", gradient:"linear-gradient(135deg,#d72f22,#ff5c4d 58%,#ffc46e)",
      subcategories:[
        { name:"上市传播", desc:"让新品快速进入市场", products:[{name:"上市视觉",desc:"主视觉、海报与包装延展。",price:"¥629 起",cycle:"3—4 周"},{name:"上市整案",desc:"策略、视觉、短片与渠道。",price:"¥869 起",cycle:"6—8 周"}]},
        { name:"促销设计", desc:"短期销售更有效", products:[{name:"促销视觉",desc:"海报、地堆、陈列与社媒。",price:"¥499 起",cycle:"1—2 周"},{name:"促销整套",desc:"主视觉、物料、短片与素材。",price:"¥699 起",cycle:"3—4 周"}]},
        { name:"渠道物料", desc:"终端统一且好识别", products:[{name:"基础物料包",desc:"陈列、吊旗、台卡与易拉宝。",price:"¥459 起",cycle:"1—2 周"},{name:"渠道定制包",desc:"门店、商超和卖场标准应用。",price:"¥699 起",cycle:"3—4 周"}]},
      ]},
    { id:"culture-media", title:"文化与文旅", en:"CULTURE", tagline:"让地方与故事可被看见", color:"#b88b5a", gradient:"linear-gradient(135deg,#80552f,#b88b5a 58%,#e8d3b2)",
      subcategories:[
        { name:"文旅策划", desc:"把资源转成体验", products:[{name:"主题策划",desc:"品牌主题、空间与活动构想。",price:"¥699 起",cycle:"4—6 周"},{name:"文旅全案",desc:"定位、内容、视觉与运营规划。",price:"¥面议",cycle:"按项目"}]},
        { name:"城市与景区", desc:"让场所具有辨识度", products:[{name:"品牌识别",desc:"标志、导视、宣传与应用。",price:"¥799 起",cycle:"6—8 周"},{name:"数字导览",desc:"H5、小程序与互动展板。",price:"¥699 起",cycle:"4—6 周"}]},
        { name:"活动与展演", desc:"把文化内容演活", products:[{name:"节庆视觉",desc:"主视觉、物料与数字传播。",price:"¥629 起",cycle:"3—4 周"},{name:"展演整案",desc:"创意、舞美、视频与现场执行。",price:"¥面议",cycle:"按项目"}]},
      ]},
    { id:"medical", title:"医疗与健康", en:"HEALTH", tagline:"专业表达需要克制与可信", color:"#5da99a", gradient:"linear-gradient(135deg,#2d7467,#5da99a 58%,#b8ddd5)",
      subcategories:[
        { name:"医疗品牌", desc:"专业、温度和信任并存", products:[{name:"品牌设计",desc:"诊疗、康养或健康品牌识别。",price:"¥699 起",cycle:"4—6 周"},{name:"品牌全案",desc:"定位、识别、内容与传播。",price:"¥869 起",cycle:"8—12 周"}]},
        { name:"科普与传播", desc:"把专业内容说得清楚", products:[{name:"科普视觉",desc:"海报、图解与社媒内容。",price:"¥499 起",cycle:"1—2 周"},{name:"科普视频",desc:"脚本、动画、拍摄与剪辑。",price:"¥699 起",cycle:"3—5 周"}]},
        { name:"院内与服务", desc:"改善就医体验", products:[{name:"导视与物料",desc:"院内导视、说明与服务物料。",price:"¥699 起",cycle:"4—6 周"},{name:"服务体验",desc:"流程、触点与数字体验优化。",price:"¥面议",cycle:"按项目"}]},
      ]},
    { id:"automotive", title:"汽车与出行", en:"MOBILITY", tagline:"让出行品牌更有速度感", color:"#447db5", gradient:"linear-gradient(135deg,#1e4e7e,#447db5 58%,#a4c9e7)",
      subcategories:[
        { name:"车型传播", desc:"产品、功能与生活方式", products:[{name:"车型宣传",desc:"主视觉、海报与社媒素材。",price:"¥629 起",cycle:"3—4 周"},{name:"上市传播",desc:"策略、视觉、视频与渠道。",price:"¥869 起",cycle:"6—8 周"}]},
        { name:"试驾与活动", desc:"让用户亲身体验", products:[{name:"活动视觉",desc:"主视觉、现场物料与数字。",price:"¥629 起",cycle:"2—4 周"},{name:"试驾整案",desc:"主题、动线、现场与内容。",price:"¥面议",cycle:"按项目"}]},
        { name:"渠道物料", desc:"经销商统一且好执行", products:[{name:"门店物料",desc:"展架、吊旗、橱窗与导览。",price:"¥569 起",cycle:"1—2 周"},{name:"渠道整包",desc:"多门店模板与标准化交付。",price:"¥699 起",cycle:"3—4 周"}]},
      ]},
    { id:"tech", title:"科技与互联网", en:"TECH", tagline:"把复杂产品讲得简单", color:"#6a63ff", gradient:"linear-gradient(135deg,#3e36c8,#6a63ff 58%,#b9b6ff)",
      subcategories:[
        { name:"SaaS 与产品", desc:"让功能变成价值", products:[{name:"产品介绍页",desc:"卖点、场景与转化结构。",price:"¥629 起",cycle:"2—3 周"},{name:"品牌与产品全案",desc:"定位、视觉、官网与宣传。",price:"¥869 起",cycle:"6—10 周"}]},
        { name:"数据可视化", desc:"复杂数据清晰呈现", products:[{name:"可视化报告",desc:"年度、白皮书与投融资报告。",price:"¥569 起",cycle:"2—3 周"},{name:"数据演示系统",desc:"PPT、网页或可交互大屏。",price:"¥799 起",cycle:"4—8 周"}]},
        { name:"融资与路演", desc:"让故事对投资人有力", products:[{name:"路演 PPT",desc:"结构、叙事、设计与演示稿。",price:"¥629 起",cycle:"1—3 周"},{name:"融资整包",desc:"BP、PPT、视频与演讲口径。",price:"¥869 起",cycle:"4—6 周"}]},
      ]},
    { id:"food", title:"餐饮与酒店", en:"HOSPITALITY", tagline:"先闻味道，再看品牌", color:"#d07a49", gradient:"linear-gradient(135deg,#9a4b27,#d07a49 58%,#ecc39f)",
      subcategories:[
        { name:"餐饮品牌", desc:"定位、识别与菜单体系", products:[{name:"品牌基础包",desc:"标志、菜单、物料与外卖视觉。",price:"¥699 起",cycle:"4—6 周"},{name:"品牌全案",desc:"定位、空间、视觉与传播。",price:"¥869 起",cycle:"8—12 周"}]},
        { name:"菜单与产品", desc:"让菜品更好被选择", products:[{name:"菜单设计",desc:"版式、拍摄与印刷规范。",price:"¥499 起",cycle:"1—2 周"},{name:"新品包装",desc:"名称、视觉、拍摄与上市。",price:"¥629 起",cycle:"2—4 周"}]},
        { name:"酒店与民宿", desc:"把住的体验品牌化", products:[{name:"品牌视觉",desc:"标志、官网、导览与物料。",price:"¥799 起",cycle:"6—8 周"},{name:"社媒内容",desc:"场景拍摄、短片与月度运营。",price:"¥629/月 起",cycle:"按月"}]},
      ]},
    { id:"motion", title:"动态设计与 3D", en:"MOTION", tagline:"让视觉自己开口说话", color:"#ff5d73", gradient:"linear-gradient(135deg,#bd2444,#ff5d73 58%,#ffb879)",
      subcategories:[
        { name:"动态图形", desc:"让品牌识别动起来", products:[{name:"动态标志",desc:"标志动效、片头与多尺寸交付。",price:"¥499 起",cycle:"1—2 周"},{name:"动态图形套件",desc:"可复用的品牌动效与转场系统。",price:"¥699 起",cycle:"3—4 周"}]},
        { name:"3D 产品视觉", desc:"产品渲染与场景搭建", products:[{name:"单品 3D 主视觉",desc:"产品建模、材质、灯光与主画面。",price:"¥569 起",cycle:"2—3 周"},{name:"系列场景渲染",desc:"多产品、多视角与电商尺寸延展。",price:"¥729 起",cycle:"4—6 周"}]},
        { name:"片头与包装", desc:"让视频开场更有辨识度", products:[{name:"视频片头",desc:"片头、片尾、字幕条与基础包装。",price:"¥459 起",cycle:"1—2 周"},{name:"栏目视觉包装",desc:"频道识别、转场、字幕与片尾模板。",price:"¥629 起",cycle:"2—3 周"}]},
      ]},
    { id:"media", title:"媒介策划与投放", en:"MEDIA", tagline:"把预算放到对的位置", color:"#38b7a4", gradient:"linear-gradient(135deg,#147969,#38b7a4 58%,#b4ecb8)",
      subcategories:[
        { name:"媒介策略", desc:"选渠道，也选正确时机", products:[{name:"媒介诊断",desc:"渠道盘点、受众匹配与预算建议。",price:"¥499 起",cycle:"1—2 周"},{name:"整合媒介策略",desc:"年度目标、渠道组合、节奏与预算模型。",price:"¥699 起",cycle:"3—4 周"}]},
        { name:"广告投放", desc:"从素材到转化持续优化", products:[{name:"投放启动包",desc:"账户规划、首轮素材与数据看板。",price:"¥569 起",cycle:"2 周"},{name:"月度投放管理",desc:"日常优化、创意迭代与月度复盘。",price:"¥629/月 起",cycle:"按月"}]},
        { name:"效果复盘", desc:"让每一轮投放留下结论", products:[{name:"单次效果复盘",desc:"关键指标拆解、创意表现与改进建议。",price:"¥429 起",cycle:"1 周"},{name:"季度增长复盘",desc:"跨渠道归因、素材趋势与下一季计划。",price:"¥629 起",cycle:"2—3 周"}]},
      ]},
    { id:"events", title:"发布会与活动", en:"EVENTS", tagline:"让重要时刻成为品牌现场", color:"#ed9b35", gradient:"linear-gradient(135deg,#aa4b13,#ed9b35 58%,#ffe39a)",
      subcategories:[
        { name:"发布会创意", desc:"主题、叙事与视觉主张", products:[{name:"发布会主题提案",desc:"活动主题、舞台概念与传播口号。",price:"¥629 起",cycle:"2—3 周"},{name:"发布会视觉全案",desc:"主视觉、舞台屏幕、邀请函与社媒延展。",price:"¥799 起",cycle:"4—6 周"}]},
        { name:"活动视觉", desc:"线上线下统一的一套表达", products:[{name:"活动主视觉",desc:"主题图形、海报与多尺寸数字物料。",price:"¥569 起",cycle:"2—3 周"},{name:"现场体验设计",desc:"导视、互动点位、签到与空间图形。",price:"¥729 起",cycle:"4—6 周"}]},
        { name:"活动内容制作", desc:"现场之外也持续传播", products:[{name:"活动快剪",desc:"现场拍摄、当日剪辑与社交平台版本。",price:"¥529 起",cycle:"按场次"},{name:"活动内容包",desc:"预热短片、现场记录、回顾片与图文。",price:"¥769 起",cycle:"3—5 周"}]},
      ]},
    { id:"audio", title:"声音与播客", en:"AUDIO", tagline:"让品牌被听见，也被认出", color:"#8a74df", gradient:"linear-gradient(135deg,#4935a0,#8a74df 58%,#d1c8ff)",
      subcategories:[
        { name:"品牌声音", desc:"为品牌建立专属听觉识别", products:[{name:"声音标识",desc:"声音 Logo 与基础听觉规范。",price:"¥569 起",cycle:"2—3 周"},{name:"品牌声音系统",desc:"声音标识、音乐方向与多场景应用。",price:"¥729 起",cycle:"4—6 周"}]},
        { name:"配音与音频", desc:"清楚、准确、有情绪的表达", products:[{name:"商业配音",desc:"旁白录制、基础剪辑与授权说明。",price:"¥329 起",cycle:"3—5 天"},{name:"广告声音制作",desc:"配音、音效、混音与多版本交付。",price:"¥569 起",cycle:"1—2 周"}]},
        { name:"播客制作", desc:"把一次表达变成长期栏目", products:[{name:"播客单集",desc:"选题协助、录音剪辑与片头片尾。",price:"¥369 起",cycle:"1—2 周"},{name:"播客栏目启动",desc:"栏目定位、视觉与声音包装、前三集制作。",price:"¥699 起",cycle:"4—6 周"}]},
      ]},
    { id:"commerce", title:"电商与转化", en:"COMMERCE", tagline:"让好产品更容易被选择", color:"#d9567d", gradient:"linear-gradient(135deg,#a72e55,#d9567d 58%,#ffbb9b)",
      subcategories:[
        { name:"电商页面", desc:"从第一屏到下单路径", products:[{name:"商品详情页",desc:"卖点梳理、视觉设计与长图交付。",price:"¥499 起",cycle:"1—2 周"},{name:"品牌旗舰店",desc:"首页、分类、详情与活动页面系统。",price:"¥729 起",cycle:"4—6 周"}]},
        { name:"电商内容", desc:"主图、短片与平台内容", products:[{name:"商品视觉套组",desc:"主图、场景图、卖点图与平台适配。",price:"¥569 起",cycle:"2—3 周"},{name:"商品短视频",desc:"脚本、拍摄或动效剪辑，多比例输出。",price:"¥629 起",cycle:"2—4 周"}]},
        { name:"转化优化", desc:"让页面与创意更有效", products:[{name:"页面转化诊断",desc:"浏览路径、内容顺序与信任信息评估。",price:"¥429 起",cycle:"1 周"},{name:"创意测试迭代",desc:"多版本广告素材与阶段性效果复盘。",price:"¥569 起",cycle:"2—3 周"}]},
      ]},
  ] as Category[],
  formats: [
    { id:"slogan", label:"标语", en:"WORDS", title:"先用一句话，站稳一个位置。", note:"品牌命名、口号与传播主张；从说清楚到让人记住。", image:"detail", alt:"桌面上的手写创作过程", categoryId:"content", subcategory:"品牌文案", product:"命名与口号" },
    { id:"image", label:"图片", en:"STILLS", title:"让画面，替产品先开口。", note:"活动海报与视觉延展；一张主图，长出完整的传播套件。", image:"books", alt:"阅读空间中的书籍与陈列", categoryId:"artwork", subcategory:"海报设计", product:"活动海报" },
    { id:"video", label:"视频", en:"MOTION", title:"15 秒，也能讲完整个故事。", note:"社媒短片从创意、脚本到剪辑；让每一秒都服务于表达。", image:"live", alt:"舞台演出现场的灯光与观众，视频内容形态示意", categoryId:"film", subcategory:"社媒短片", product:"单条短片" },
    { id:"deck", label:"PPT", en:"DECKS", title:"把复杂的事，讲得一眼就懂。", note:"教学课件与演示视觉；从信息结构到每一页的节奏。", image:"studio", alt:"桌面与工作空间的编辑式构图", categoryId:"education", subcategory:"教学课件", product:"基础课件" },
  ] as ContentFormat[],
  works: [
    { name: "偏旁 · 渊深流金大片", title: "入渊深，执偏见光。", tags: ["AI 品牌形象片", "60s 宣传大片", "全链路自研"], image: "brand-hero-bg", imageExtension: "jpg", alt: "偏旁广告 60 秒 AI 品牌形象大片主画面：渊黑流金与东方金石光影", challenge: "如何用 60 秒讲清一家广告工作室的高定审美与透明方法论，让客户开屏三秒记住？", idea: "以「亻·目·耳·匕」四象偏旁为视觉骨架，通过 AI 电影级微距材质、丁达尔体积光与定制交响古琴声景，一镜入魂建立品牌辨识。", deliverables: ["60 秒 16:9 品牌形象大片", "AI 视觉母本与关键帧", "定制立体声配乐与音效"], categoryId: "film", subcategory: "品牌形象片", film: { source: "studio-showreel.mp4", poster: "brand-hero-bg", duration: 60 } },
    { name: "朱砂契 · 典当三秒钟", title: "只收活人的三秒钟。", tags: ["AI 悬疑短剧", "9:16 竖屏成片", "LibTV+配音"], image: "ai-poster-zhushaq", imageExtension: "jpg", visualTreatment: "campaign-poster", alt: "新东方 AI 悬疑短剧《朱砂契》第 01 集：女掌柜沈墨轻推发光朱砂琉璃契", challenge: "如何用极低成本跑通红果/抖音级竖屏 AI 品牌短剧，既保证角色一致性又有强反转钩子？", idea: "锁定男女主与核心古契资产，以 Wan 2.6 真动态拍桌溅水 0.42 秒硬切冷开场，融合中文情绪配音、雨夜雷鸣与 13 镜高密悬疑剪辑。", deliverables: ["52 秒竖屏 AI 短剧成片", "角色/道具/场景一致性资产库", "完整配音与 -15 LUFS 电影混音"], categoryId: "film", subcategory: "社媒短片", film: { source: "ai-drama-zhushaq-ep01.mp4", poster: "ai-poster-zhushaq", duration: 52 } },
    { name: "丝路双契 · 跨文明高定", title: "当哥特玫瑰窗遇见宋明金石。", tags: ["AI 商业广告", "东西合璧", "跨文明视觉"], image: "medieval-oriental-arch", imageExtension: "jpg", alt: "哥特尖拱彩绘玫瑰花窗与宋代红木冰裂窗棂交汇，案头并置浑天仪与星盘", challenge: "高端文化、茶酒与礼盒品牌如何在千篇一律的国风里做出国际奢侈品级辨识？", idea: "以中世纪欧洲教堂彩窗、火漆封缄与宋明朱丝栏、青铜浑天仪形成双文明美学碰撞，用 15 秒 AI 商业短片立住传世仪式感。", deliverables: ["15 秒跨文明 AI 商业广告片", "东西双契纹章与礼盒主视觉", "高清宣发海报套件"], categoryId: "visual", subcategory: "包装设计", film: { source: "ai-promo-silk-codex-15s.mp4", poster: "medieval-oriental-arch", duration: 15 } },
    { name: "朱砂流金 · 奢品微距 TVC", title: "一点朱砂，定下货架记忆。", tags: ["AI 产品 TVC", "微距质感", "电商主视频"], image: "brand-cinnabar", imageExtension: "jpg", alt: "暗黑老木与炽热朱砂红墨流金微距商业静物视觉", challenge: "消费品与文创礼盒在信息流里划过只需 1 秒，如何用极强材质质感瞬间锁住目光？", idea: "聚焦狼毫蘸朱砂、琉璃折射与流金微尘三重微距冲击，以 15 秒高对比 AI 静物广告片把产品质感拉满。", deliverables: ["15 秒 AI 产品微距 TVC", "电商详情页动态头图", "9:16 信息流投放版"], categoryId: "motion", subcategory: "3D 产品视觉", film: { source: "ai-promo-cinnabar-craft-15s.mp4", poster: "brand-cinnabar", duration: 15 } },
    { name: "入渊寻光 · 东方空间概念", title: "一盏暖灯，装下整座品牌世界观。", tags: ["AI 空间短片", "视觉焕新", "氛围叙事"], image: "brand-tyndall", imageExtension: "jpg", alt: "深渊暗蓝空间中丁达尔暖金光柱倾泻而下，浮现东方极简建筑轮廓", challenge: "线下门店、快闪与展厅动工前，怎样低成本先让团队和投资方看见震撼的空间氛围？", idea: "通过 AI 丁达尔体积光、暗木典当阁楼与微尘光柱合成 15 秒概念预演片，所见即所得提前锁定空间基调。", deliverables: ["15 秒 AI 空间氛围概念片", "展陈灯光色彩母本", "招商路演视频包"], categoryId: "offline", subcategory: "快闪与活动", film: { source: "ai-promo-tyndall-brand-15s.mp4", poster: "brand-tyndall", duration: 15 } },
  ] as CaseStudy[],
  faq: [
    { question: "预算有限，也可以开始吗？", answer: "可以先从一个明确的小目标开始，例如一张主视觉、一条短片或一次品牌诊断；先确认范围，再决定是否扩展。" },
    { question: "页面上的价格包含拍摄、印刷或媒体投放吗？", answer: "页面展示的是设计与创意服务的参考起步价。拍摄制作、印刷、场地、演员和媒体预算会按实际需求单独列明。" },
    { question: "开始合作前需要准备什么？", answer: "准备品牌现状、希望解决的问题、预期时间和预算区间即可；资料不齐也可以先从一次需求沟通开始。" },
    { question: "可以只做标语、图片、视频或 PPT 中的一项吗？", answer: "可以。先选最需要的内容形态与交付范围，确认报价后再开始，不要求一次购买完整品牌项目。" },
  ],
  process: [
    { title: "诊断", text: "看市场、看竞品、看你自己。", detail: "找到品牌现在的位置，也找到还没被占据的位置。" },
    { title: "策略", text: "一句话：你是谁、对谁说、凭什么。", detail: "把复杂信息收成一个清楚的判断。" },
    { title: "创意", text: "一个大 Idea，加三个执行方向。", detail: "先找到那个关键偏旁，再让它长出不同形态。" },
    { title: "制作", text: "片、图、字、物料，自己下场做。", detail: "从第一张草图到最终交付，保持每个细节一致。" },
    { title: "复盘", text: "数据回看，下一轮更准。", detail: "用真实反馈校准下一次创作。" },
  ],
  clients: ["北纬47°", "山外山", "回响 LIVE", "拾贝书店", "慢慢咖啡", "青屿民宿", "既白", "三号线", "松果剧场", "南风制菓"],
  radicals: [
    { glyph: "亻", name: "单人旁", add: "尔", char: "你", en: "PERSON", line: "先从一个人说起。", desc: "品牌先有一个人称，才有人味。人物广告、创始人故事、品牌形象片，让人先记住一张脸、一双手。", categoryId: "film" },
    { glyph: "讠", name: "言字旁", add: "吾", char: "语", en: "WORDS", line: "把话说对，才会被记住。", desc: "命名、口号、主张，和一整套说话方式——短到能被转述，准到能被引用。", categoryId: "content" },
    { glyph: "目", name: "目字旁", add: "青", char: "睛", en: "EYES", line: "先被看见，才能被记住。", desc: "标志、字体、色彩与包装：一整套视觉识别，让品牌在货架上先站出来。", categoryId: "visual" },
    { glyph: "心", name: "心字底", add: "相", char: "想", en: "MIND", line: "想清楚，再动手。", desc: "定位、角色与取舍。一句能说清的话，抵得上一百页方案。", categoryId: "brand" },
    { glyph: "扌", name: "提手旁", add: "支", char: "技", en: "CRAFT", line: "亲手做出来，才算数。", desc: "动态图形、三维与每一帧画面，用手艺把想法磨成看得见的成品。", categoryId: "motion" },
    { glyph: "耳", name: "耳字旁", add: "门", char: "闻", en: "EARS", line: "听过，才会记住。", desc: "播客、声音标识与听觉记忆：让品牌不只好看，还好听。", categoryId: "audio" },
    { glyph: "足", name: "足字旁", add: "各", char: "路", en: "ROAD", line: "走到线下，才算到达。", desc: "快闪、导视、空间与活动，把品牌放进可以走进去、拍下来的真实场景。", categoryId: "offline" },
    { glyph: "囗", name: "国字框", add: "口", char: "回", en: "RETURN", line: "让人回来，才叫生意。", desc: "详情页、内容货架与转化动线：把看见变成选择，把选择变成复购。", categoryId: "commerce" },
  ] as RadicalEntry[],
  prescription: {
    goals: [
      { id: "seen", label: "先被看见", en: "BE SEEN", line: "让还不知道你的人，先停下来。", categories: ["visual", "film", "social"] },
      { id: "remembered", label: "被记住", en: "BE REMEMBERED", line: "看过之后，还能被复述。", categories: ["content", "brand", "artwork"] },
      { id: "trusted", label: "被相信", en: "BE TRUSTED", line: "把专业和诚意，讲得可信。", categories: ["brand", "content", "photo"] },
      { id: "chosen", label: "被选择", en: "BE CHOSEN", line: "把心动变成下单。", categories: ["commerce", "visual", "media"] },
    ] as RxGoal[],
    stages: [
      { id: "start", label: "刚起步", desc: "从 0 到 1，先把基本盘搭好。", deep: false },
      { id: "grow", label: "在增长", desc: "有产品，缺一个记忆点。", deep: false },
      { id: "renew", label: "要焕新", desc: "老品牌，想重新被看见。", deep: true },
      { id: "launch", label: "推新品", desc: "要打一场漂亮的首发。", deep: true },
    ] as RxStage[],
    budgets: [
      { id: "light", label: "轻量试水", desc: "先开一味，做扎实。", count: 1 },
      { id: "standard", label: "标准投入", desc: "两味配齐，互相带劲。", count: 2 },
      { id: "full", label: "年度全案", desc: "一主两辅，整套起效。", count: 3 },
    ] as RxBudget[],
  },
};

export const asset = (path: string) => (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
export const caseImage = (work: CaseStudy) => asset(`/media/${work.image}.${work.imageExtension || "webp"}`);
/* 根据品牌色亮度选择其上的字色，保证大字号展示时的对比度 */
export const contrastOn = (hex: string) => {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map(c => c + c).join("") : raw;
  const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.5 ? "#0c0c0d" : "#f4f1e9";
};
