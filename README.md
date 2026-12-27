# 偏旁广告 PIANPANG

在线访问：https://humingyuan24.github.io/pianpang-studio/

独立广告设计工作室宣传站。采用 Next.js、TypeScript、Tailwind CSS、GSAP ScrollTrigger 和 Lenis。桌面端使用滚动叙事，移动端和减少动态效果的系统设置使用原生滚动。服务报价按 5 页、每页 5 类浏览；点击大类卡片进入独立的产品与价格选择页，可切换小类、选中产品并发起对应咨询。标语、图片、视频与 PPT 入口也会跳转到相关类目和报价。

## 本地启动

使用 Node.js 22 或更新版本：

```bash
npm ci
npm run dev
```

打开 http://localhost:3000 。正式构建使用 `npm run build` 和 `npm start`。

## 修改网站

- 所有业务、案例、数据和联系方式集中在 `content/site.ts`。将 `email` 设为实际收件邮箱后，咨询表单会打开访客的邮件应用，访客确认发送后才能收到邮件。网站不会在服务器保存咨询内容。
- 服务价格为已下调的参考估算，不是最终合同报价；发布前请按真实交付范围、制作预算与税费再次核对。
- 案例区与页脚展示的是概念演绎示例，不应当作已完成客户项目或客户背书；上线真实案例前请替换为获准公开的项目材料。
- 示例案例、数字、评价和客户名称须替换为真实且获准展示的内容。示例数据已在页面中标明。
- 图片与展示视频位于 `public/media`。四个精选案例各有一段 15 秒静音纪录片风格概念短片，包含多镜头切换、主题细节插入和片中画中画；可在案例详情中播放或切换浏览器画中画。视频由现有素材剪辑制作，属于概念演绎，并非真实客户或现场纪录。
- 精选案例横向浏览提供上一项/下一项按钮；玉米案例及案例详情也可用左右按钮切换。
- 社交平台账号填入 `socials`，每项包含 `label` 和 `href`。
- 样式与响应式规则位于 `app/globals.css`，滚动动画位于 `components/StudioPage.tsx`。

## 动效参数

| 用途 | 参数 |
| --- | --- |
| Lenis 滚动 | lerp 0.085；触屏使用原生滚动 |
| 标题入场 | expo.out，0.95 秒，逐字间隔 0.035 秒 |
| 滚动叙事 | scrub 0.8–1 秒 |
| 交互色块 | 0.45 秒，expo 风格缓动 |
| 指针跟随 | 每帧插值 0.14 |
| 数字 | power2.out，1.2 秒 |
| 客户名单 | 40 秒 / 46 秒线性循环 |

## GitHub Pages

仓库中的 `.github/workflows/pages.yml` 在推送到 main 后构建静态站点并发布到 GitHub Pages。仓库的 Pages 构建来源需选择 GitHub Actions。可在 Actions 页面查看发布进度。仓库名会自动用作站点路径。

本地生成同样的静态文件：

```bash
npm run build:pages
```

输出目录为 `out`。默认路径为 `/pianpang-studio`；如需其他路径，构建前设置 `NEXT_PUBLIC_BASE_PATH`。也可将项目部署到 Vercel，构建命令使用默认的 `npm run build`。

## 图片来源

示例摄影来自 Unsplash，正式商用前请确认素材许可和相关权利。原图标识：

- corn：photo-1500382017468-9049fed747ef
- live：photo-1506157786151-b8491531f063
- beer：photo-1608270586620-248524c67de9
- books：photo-1507842217343-583bb7270b66
- studio：photo-1497366811353-6870744d04b2
- detail：photo-1455390582262-044cdead277a
