# kurosearch — 可运行项目

这是基于随附 Kurosearch 源码恢复的 SvelteKit 项目，保留原来的界面和功能模块，包括标签搜索/自动补全、标签排除、Supertag、排序、评分与内容等级筛选、分页/无限滚动、帖子详情、收藏、偏好设置和桌面布局。当前版本还支持从 CSV 一次性导入 tag；向 posts 服务请求时，超过 100 个 tag 会拆成每批 100 个请求并合并去重。搜索结果始终使用可用内屏宽度；内容区域达到 560 CSS 像素后自动启用 2–6 列横向平板网格，帖子按从左到右、从上到下排列，不再采用纵向瀑布流交错。展开、折叠和旋转时重新计算，无须开启宽屏设置，也不依赖 viewport segments API。Codicons 字体随 IPA 离线打包，避免图标显示成方框。

## 环境要求

- Node.js **24.15.0 或更高版本**
- npm 10 或更高版本

源码依赖中的 Firebase、Vite 和测试工具要求较新的 Node.js。请先安装 Node.js 24 LTS 的较新补丁版本，再安装依赖。

## 本地运行

在项目目录打开终端：

```bash
npm ci
npm run dev
```

浏览器访问终端输出的本地地址。需要局域网其他设备访问时：

```bash
npm run host
```

## 生产构建

```bash
npm run check
npm run build
```

静态网站输出目录是 `build/`。可将它部署到 GitHub Pages、Netlify、Cloudflare Pages 或其他静态托管服务。当前项目已补齐 `svelte.config.js`、`vite.config.ts`、`tsconfig.json`、favicon 和 PWA manifest；部署工作流保留在 `.github/workflows/deploy.yaml`。

## 在没有 Mac 的电脑上构建 iPhone IPA

仓库中的 `.github/workflows/ios-unsigned-ipa.yml` 使用 GitHub 提供的 macOS 云端运行环境编译 iOS WebView 应用。工作流生成**未签名**的 IPA，因此不会把 Apple 账号或签名证书存进仓库。

1. 将整个项目推送到自己的 GitHub 仓库。
2. 在 GitHub 仓库打开 **Actions → Build iOS IPA → Run workflow**。推送到 `main` 分支也会自动触发构建。
3. 构建成功后，下载 `Kurosearch-unsigned-IPA` artifact。
4. 在 Windows 上用 [Sideloadly](https://sideloadly.io/) 输入自己的 Apple ID，为 IPA 侧载签名并安装到 iPhone。首次连接时用 USB 连接设备，并开启 iOS 的开发者模式。

工作流会把构建后的静态资源打包进本地 iOS 工程再编译，产出的是未签名 IPA；没有把线上网页地址直接塞进 WebView。要安装到设备仍需使用自己的 Apple 签名凭据侧载。

此方式适合安装到自己的设备。免费 Apple ID 签名的应用有效期有限，需要重新侧载；付费开发者账号可以延长有效期。修改原生工程、Bundle ID 或 Apple 商店分发设置时，应在 Mac/Xcode 中调整工程；本工作流会在 macOS 云端重建原生工程。

## 数据和服务说明

这是前端浏览器应用，不包含独立的图片数据库或内容服务器。搜索结果、标签建议及部分内容信息由源码配置的 Rule34 API / 代理服务提供；收藏、偏好等客户端数据按原项目逻辑保存在浏览器本地。Google Drive 同步相关功能仍依赖 Firebase/Google 服务。项目默认保留原项目 Firebase 配置；如需在自己的域名上启用同步，可将 `.env.example` 复制为 `.env.local`，填入自己的 `VITE_FIREBASE_*` 配置，并在 Firebase/Google Cloud 中添加授权域名及 OAuth 配置。Sentry 错误报告默认关闭，只有设置自己的 `VITE_SENTRY_DSN` 才会启用。

首次打开会显示原项目的成熟内容和 Cookie 提示。页面涉及成人内容，请遵守所在地法律及目标 API 的使用规则。

## 运行或部署失败时

先确认 `node -v` 输出为 `v24.15.0` 或更高，再执行 `npm ci`。如 API 服务、第三方代理或浏览器网络策略不可用，页面仍可启动，但远程搜索结果可能无法加载。

本项目保留原源码中的 Kurosearch 品牌标识、项目署名和免责声明；此项目不是官方托管站点，也不代表原作者提供运营支持。
