# 2026-12-22 视觉更新

保留当前 Firebase 项目、Firestore 数据库规则及现有管理员账号。原版宣传海报作为品牌视觉，重新制作雾蓝银灰独立杂志风前端。

已经上线的网站只需将 XICHI_Editorial_Update.zip 解压后全部文件上传至现有 Ping-1124/xichi 仓库的 main 根目录，替换 index.html 并添加新的 assets 文件、xichi-poster.png；原有其他 assets 不必删除。不要再次创建项目或修改权限。无需上传完整源码包。更新部署成功后刷新网站。

本次只更新 UI，未更换 Firebase。无 VPN 的投稿连接问题仍需另行解决。生产构建和纯逻辑测试通过，但尚未完成真实浏览器/国内网络联调。

# 栖迟 XICHI · 独立网页版（GitHub Pages + Firebase）

面向汇佳栖迟社团的校园树洞与照片社区。采用原版栖迟的低饱和蓝色、柔光和中英文字体风格，加入原创的双列照片浏览、时间线、最多九图的发帖方式。不是 SnapGram 原项目的复刻或移植；无需 Flutter、ChatGPT 账号、独立服务器或自行购买域名。

## 0. 目前状态

本包是可构建的网页版源代码和 GitHub Pages 自动部署工作流。已经填入你提供的 Firebase Web SDK 配置（项目 liaozeyu），尚未联调真实 Firebase、尚未上线、未迁移旧网站投稿。必须先按下面步骤部署并完成真机测试。

**中国内地网络提醒：** GitHub Pages 的页面、Firebase Authentication 和 Firestore API 均属于海外服务，访问情况因网络、运营商而异。不能保证同学在不开 VPN 的情况下使用。特别是 Firebase API 可能无法访问。先使用两个真实内地网络（校园 Wi-Fi 和移动数据）测试完整流程；若不通，不要收集真实投稿，应改用能在内地稳定访问的后端及托管方案。

## 1. 创建 Firebase 项目（先使用 Spark 免费计划）

1. 打开 https://console.firebase.google.com/ → 添加项目（例如 Qichi Campus）。
2. 可以不启用 Google Analytics。不必开通 Cloud Storage，不必升级 Blaze。此版本把压缩 JPEG 储存在 Firestore，而不是 Cloud Storage。
3. 左侧 Build / 构建 → Firestore Database → 创建数据库 → 选默认数据库 `(default)`，选择适合你的可用地区，采用生产模式。数据库地区创建后通常不能直接更改。初始填写配置前先完成规则步骤。
4. 在 Firestore 的 Rules / 规则页，将本项目的 `firestore.rules` **完整替换**原规则，点击 Publish。禁止使用测试模式或 `allow read, write: if true`。这一步必须完成。
5. Build → Authentication → Get started → Sign-in method，启用 Anonymous（匿名）和 Email/Password（邮箱/密码）。匿名身份仅用于提交和基础限频，访客无需主动注册/输入邮箱。
6. Authentication → Settings → Authorized domains：如尚未存在，添加 `ping-1124.github.io`（你的 GitHub 用户域名，如账号改变则用实际域名）；本地预览需要时只在测试环境加入 localhost。
7. 在项目总览点击 Web 应用图标（</>），注册应用。不要勾选 Hosting（GitHub Pages 会托管页面）。复制 Firebase SDK 配置中的四个字段，填入本项目 `public/firebase-config.json`，保持合法 JSON：
   
   ```json
   {
     "apiKey": "你的实际值",
     "authDomain": "你的项目.firebaseapp.com",
     "projectId": "你的实际项目ID",
     "appId": "你的实际App ID"
   }
   ```
   
   Web SDK 配置本来就会公开在浏览器端；真正控制私密数据访问的是 Firestore Security Rules 和 Firebase Auth。**禁止把管理员密码、服务账号 JSON、私钥或旧树洞密钥写入项目/GitHub。**

Firebase 控制台界面语言和入口名称会随版本改变，以实际显示为准。官方文档：
- https://firebase.google.com/docs/firestore/quickstart
- https://firebase.google.com/docs/auth/web/anonymous-auth
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/firestore/quotas

## 2. 创建独立管理员（建议学校授权的社团邮箱）

1. Firebase Authentication → Users → Add user。
2. 输入你自己的邮箱及全新的强密码（不能使用曾经分享在聊天中的密钥或其他账户的密码）。不要把密码发给我。
3. 从 Users 列表复制刚创建的账号 UID（不是邮箱）。
4. Firestore Database → Data → Start collection，集合 ID 填 `admins`。
5. Document ID 填刚才复制的 UID。新增字段名 `active`，类型选 boolean，值为 true。保存。
6. 网站管理员入口使用该邮箱及密码登录。删除 `admins/{UID}` 文档或把 active 改为 false 可撤销管理权限。

项目内没有默认管理员密码，没有把管理员权限交给普通浏览器。仅 Auth 中的邮箱密码账号且其 UID 在 admins 名单中才有后台访问权。

## 3. 发布到你的 GitHub Pages

快速部署：另一个 XICHI_Editorial_Update.zip 已预构建，无需安装 Node.js。将解压后其中的 index.html、assets 文件夹、firebase-config.json、icon.svg（及 .nojekyll，如可见）上传至 GitHub 仓库根目录，提交到 main 分支，Settings → Pages → Deploy from a branch → main → /(root) → Save。不要上传真实投稿、个人密码或管理员密钥。

如希望保留源代码及自动构建，可用以下 GitHub Desktop（Mac）方式：
- 解压 ZIP，找到包含 package.json、index.html、.github 的项目文件夹。
- 登录你的 GitHub 账号。新建一个 GitHub 仓库，例如 xichi（本项目已经创建，不需要新建），可用 GitHub 网页上传文件，但必须保证 .github/workflows/pages.yml 也被上传；网页容易遗漏隐藏目录，推荐 GitHub Desktop 或终端。
- 将解压出来的项目文件全部放到仓库根目录（不要多套一层文件夹）。提交并推送到 main 分支，务必包含 .github/workflows/pages.yml。
- 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。
- 如果首次推送时 Pages 尚未设置，可去 Actions → Deploy Qichi to GitHub Pages → Run workflow 重新运行。绿色成功后，在 Settings → Pages 看到实际网址。
- 仓库名为 xichi 时，你的示例网站地址为 https://ping-1124.github.io/xichi/ ，后台 https://ping-1124.github.io/xichi/#admin 。（未创建或发布前不能访问。）
- 仓库可以公开源代码，但**不要**将 Firestore 数据导出文件、来信、测试截图、密码、服务账户上传 GitHub。

终端方式（可选，先在自己的 GitHub 创建空的 qichi 仓库，根据真实账号/仓库名调整）：

```sh
cd /path/to/qichi-web
git init
git add .
git commit -m "Initial Qichi web"
git branch -M main
git remote add origin https://github.com/Ping-1124/xichi.git
git push -u origin main
```

GitHub Pages 工作流自动安装依赖、运行测试、构建并上传 dist。不需要将 node_modules 或 dist 提交到仓库。

本地预览（需 Node.js 22 或兼容版本）：

```sh
npm ci
npm run dev
```

浏览器打开终端显示的本地地址。生产构建使用 `npm run build`。运行纯逻辑测试：`npm test`。

## 4. 功能与数据

- 来信：匿名、网名、实名；默认仅社团可见；仅在明确同意并经管理员审阅时可公开。
- Moments：每帖 1–9 张照片，可配文、独立署名；提交后待审核。双列图片卡片/时间线切换；点击查看大图、左右滑动。
- 管理：分文字与照片两个模块，查看新投稿、标记审阅、审核公开、撤回、永久删除文字或照片及其子文档。
- UI 跟随系统浅色/深色，也可手动选择。适配手机和桌面。
- 图片由浏览器将 JPEG/PNG/WebP 转成 JPEG，最长边最多 1280px、每张压缩图最多 180 KiB；缩略图最多 18 KiB、最长边最多 360px。常见 EXIF 等原图元数据不会被写入压缩图。暂不支持 HEIC 原始文件或无损高清存储；iPhone 如无法选择可先导出 JPEG。照片可能因压缩有画质损失。
- Firestore 私有集合：letters、moments、admins、rateLimits；公开合集：publicLetters、publicMoments。未经批准的照片、来信、内部 UID 不在公开集合中。公开后任何能够访问页面的人都可以阅读及保存照片，撤回不能删除别人已保存的副本。匿名署名不等于绝对匿名：Firebase 仍会分配技术 UID，服务可能处理日志/IP 等信息。
- 访客每 20 秒每匿名 UID 最多提交一次，属于基础限频而非完善防刷。不要将其视为大规模开放社交平台或保密的心理咨询系统。
- 管理列表按时间倒序分页，搜索/筛选仅针对已经加载的记录，统计不是全库总数。

## 5. 免费计划与容量

Firestore 的 Spark 免费额度通常包括 1 GiB 存储、每日 50,000 次文档读取、20,000 次写入、20,000 次删除，另有网络传输限制；实际以控制台/官网为准，只有一个默认免费数据库。免费的 Web Auth 用户也有服务限制。每张照片最多约 180 KiB，每帖最多 9 张，缩略图会在公开集合中复制；读取大图按需请求，浏览列表分页。由于文档、索引及访问的额外开销，不能把免费容量除以单张大小当成可用图片的精确上限。定期检查 Usage。Spark 超额可能停止服务，不应擅自升级 Blaze。

## 6. 正式公告前，请务必完成测试

先用虚拟内容，不使用同学真实名字或照片：

- 用两个设备/普通无痕窗口分别提交匿名及网名的测试来信，确认未经授权的信永不公开。
- 上传九张自制测试图片，验证选择第十张被阻止、缩略图正常、大图按序查看。确认另一设备看不到未审核照片。
- 使用普通访客身份尝试直接读取私有投稿（必须被规则拒绝）；确认未授权邮箱账号无法进入后台。
- 管理员登录，审核并公开获授权的来信和照片，另一设备刷新检查；撤回、永久删除，另一设备刷新确认不再显示，并检查 Firestore 是否删除对应图片文档。
- 测试 iPhone 深色系统、浅色系统及手机相册上传；测试网站访问、Auth 和 Firestore 在实际校园网络中的表现。
- 学校批准后再收集真实信息，明确告知同学投稿用途、是否公开、谁能访问、保留与删除方式，并由老师/社团指导人员协助敏感投稿处理。不要发布未成年人可识别照片，除非获得必要授权。
- 本地已运行纯逻辑测试与生产构建，但没有使用你的真实 Firebase 项目联调；权限规则仍需在你自己的 Firebase 环境中验证。上线前还应考虑 App Check、防刷、审计和备份/保留政策。
