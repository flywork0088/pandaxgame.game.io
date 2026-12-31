# MahjongMatch App Store 发布流程补齐清单

> **目录用途**：本目录（`MahjongMatch/`）用于记录和存储 **MahjongMatch** 的 iOS App Store 全流程发布资料、配置档案、审核记录与上线联动项。  
> **当前状态**：`MahjongMatch/` 目录目前为空（0 个文件），所有发布流程文档与物料均待补齐。  
> **关联仓库**：`pandaxgame.game.io`（JVGC Studio 官网及合规页面托管仓库）。

---

## 一、建议的 `MahjongMatch/` 目录归档结构

为避免文件散落、方便多版本迭代追溯，建议按以下结构在本目录内逐步建档与落盘：

```text
MahjongMatch/
├── APPSTORE_RELEASE_CHECKLIST.md        # 本清单文档（总览与进度追踪）
├── 01-account-and-signing/
│   └── app-identity-and-signing.md      # Bundle ID、Apple ID、Team ID、证书/Profile 到期记录（严禁上传 .p12 私钥）
├── 02-metadata/
│   ├── store-listing-en.md              # 英文商店元数据（名称/副标题/关键词/描述/推广文本/更新日志）
│   ├── store-listing-zh.md              # 简体中文（及后续其他地区）商店元数据
│   └── review-notes.md                  # 审核备注、测试指引、非赌博说明
├── 03-visual-assets/
│   ├── icon/                            # 1024×1024 App Icon（无透明通道）+ 512×512 官网展示图标
│   ├── screenshots/                     # 各尺寸 iPhone / iPad 商店截图（按语言分目录）
│   └── preview-video/                   # App Preview 视频（如有）
├── 04-monetization-and-sdk/
│   ├── iap-products.md                  # 内购 SKU 清单、价格档位、审核截图记录
│   ├── sdk-and-ads-inventory.md         # 广告中介/归因/统计 SDK 清单、ATT 文案、SKAdNetwork 核对
│   └── privacy-manifest-audit.md        # PrivacyInfo.xcprivacy 与 Required Reason API 核对记录
├── 05-compliance-and-legal/
│   ├── privacy-nutrition-label.md       # App Store Connect「App 隐私」数据申报对照表
│   ├── age-rating-and-compliance.md     # 年龄分级问卷、加密出口合规、素材版权授权记录
│   └── policy-links.md                  # 线上 Privacy Policy URL / Support URL / app-ads.txt 验证记录
└── 06-builds-and-qa/
    ├── qa-checklist.md                  # 真机冒烟、Sandbox 内购、ATT、广告回调测试记录
    └── submission-log.md                # TestFlight 与各版本提审流水、审核沟通/拒审处理记录
```

---

## 二、主仓库现有资产可复用与待对齐项

检查 `pandaxgame.game.io` 根目录已有文件，以下项可直接参考，但需为 MahjongMatch 单独确认或同步更新：

| 仓库现有文件 | 当前内容摘要 | MahjongMatch 需处理事项 | 状态 |
| --- | --- | --- | --- |
| `app-ads.txt` | 仅含 1 条 Google 记录（`pub-1184860168464753`） | 若接入 AppLovin MAX 或其他广告联盟，需补齐所有变现渠道的 `app-ads.txt` 授权行 | `[!] 待核对补齐` |
| `match3_privacy-policy.html` | ThreeTiles 隐私政策（含 IAP、MAX/AdMob、AppsFlyer、Firebase、ATT，联系邮箱 `jvgcgame@gmail.com`） | 可作模板，需为 MahjongMatch 新建独立隐私政策页并核对实际 SDK 与邮箱 | `[ ] 待新建` |
| `pandatile.html` | Panda Zen Tile Journey 隐私政策（含非真钱赌博声明，但含未替换占位符） | 可复用其中“非赌博声明”条款，注意替换所有 `[...]` 占位符 | `[ ] 待参考` |
| `index.html` / `assets/js/i18n.js` | 联系邮箱为 `jvgcgame@163.com`；写死展示 `7` 款游戏 | 统一对外支持邮箱（`163.com` vs `gmail.com`）；上线后更新作品计数 | `[!] 待上线联动` |
| `assets/js/games.js` | 游戏卡片配置，要求 `512×512` 图标与 `appStoreUrl` | 上线获得 App Store 链接后新增 MahjongMatch 条目 | `[ ] 待上线联动` |

---

## 三、App Store 发布全流程待补齐清单

### 1. 基础标识、账号与工程签名配置（`01-account-and-signing/`）

- [ ] **确定 App 正式名称 & 本地化名称**（核对 App Store 商标/重名风险）
- [ ] **确定 Bundle ID**（如 `com.jsvcgame.mahjongmatch.ios` 或工作室当前统一前缀，需与 Xcode/Unity 工程一致）
- [ ] **记录 Apple Developer & App Store Connect 信息**：
  - Team Name / Team ID
  - App Store Connect App ID（创建 App 后生成的数字 ID）
  - SKU（内部唯一标识）
- [ ] **记录构建与工程参数**：
  - 引擎版本（如 Unity / 原生版本）、Xcode 版本
  - `CFBundleShortVersionString`（如 `1.0.0`）与 `CFBundleVersion`（Build 号）
  - 最低支持系统版本（MinimumOSVersion，如 iOS 13.0+ / 15.0+）
  - 设备支持范围（仅 iPhone 还是 Universal iPhone + iPad：`TARGETED_DEVICE_FAMILY`）
- [ ] **证书与描述文件台账**（只记录证书名称、类型、到期日及团队保管位置，**不要把 `.p12`/私钥提交进 Git 仓库**）：
  - Apple Distribution Certificate 到期日
  - App Store Provisioning Profile 名称与状态
  - 已启用的 Capabilities（如 In-App Purchase、Game Center、Push Notifications 等）

---

### 2. App Store Connect 商店元数据（`02-metadata/`）

- [ ] **主语言与支持语言清单**（如 Primary Language: `English (U.S.)`，额外本地化：`Chinese (Simplified)` 及目标投放地区语言）
- [ ] **App Name（应用名称）**：≤ 30 字符（各语言版本）
- [ ] **Subtitle（副标题）**：≤ 30 字符（各语言版本）
- [ ] **Promotional Text（推广文本）**：≤ 170 字符（无需发版可随时改）
- [ ] **Description（应用描述）**：≤ 4000 字符（清晰描述麻将消除规则、特色玩法、关卡规模，避免堆砌关键词或诱导评分词汇）
- [ ] **Keywords（关键词）**：≤ 100 字符（英文半角逗号 `,` 分隔，不加空格，不重复 App Name 中的词）
- [ ] **应用分类（Category）**：
  - Primary：Games -> Puzzle（或 Board）
  - Secondary：Games -> Board / Casual
- [ ] **URL 与版权信息**：
  - Privacy Policy URL（必须可公网 HTTPS 访问，指向本仓库托管页面）
  - Support URL（技术支持页面或联系说明页）
  - Marketing URL（可选，可填官网 `https://...`）
  - Copyright（例如 `© 2026 JVGC Studio`）
- [ ] **App Review Information（审核信息）**：
  - 审核联系人姓名、电话（含国际区号）、邮箱
  - 登录测试账号（若无账号体系，需明确勾选/备注“无需登录即可体验全部功能”）
  - **审核备注（Review Notes）**：建议明确说明：
    1. 核心玩法为经典麻将牌面配对/三消益智（Mahjong Solitaire / Tile Match）；
    2. 本游戏**不涉及任何真钱赌博、现金奖励或下注机制**；
    3. 激励视频广告入口位置、插屏触发逻辑、内购及“恢复购买（Restore Purchases）”按钮所在页面路径。

---

### 3. 视觉与商店素材（`03-visual-assets/`）

- [ ] **App Icon（应用图标）**：
  - `1024×1024 px` PNG（RGB，无 Alpha 透明通道，直角无圆角），用于 App Store Connect 及 Xcode `Assets.xcassets`
  - `512×512 px` PNG（`assets/games/mahjong-match.png`），用于官网 `games.js` 展示
- [ ] **iPhone 商店截图**（至少准备 3–5 张，最多 10 张，无透明通道 PNG/JPEG）：
  - `6.9"` Display（1320×2868 或 1290×2796，支持当前主审核尺寸要求，横屏则对应宽高互换）
  - 按需补充 `6.5"` / `5.5"` 兼容尺寸或确认 App Store Connect 自动缩放策略
- [ ] **iPad 商店截图**（**关键核查**：只要包体声明支持 iPad，Apple 强制要求上传 `13"` / `12.9"` 2064×2752 或 2048×2732 截图；若仅上线 iPhone，务必在构建设置中关闭 iPad 支持）
- [ ] **截图本地化**：至少补齐主语言（EN）与中文（ZH）截图；若有日/韩/繁中等重点市场，建议同步补齐
- [ ] **App Preview 预览视频**（可选，15–30 秒，MP4/MOV，需展示真实游戏实机画面）

---

### 4. 商业化、IAP 内购与 SDK 合规（`04-monetization-and-sdk/`）

- [ ] **明确商业化模式**：纯 IAA（仅广告） / 混合变现（IAA + IAP）
- [ ] **IAP 内购 SKU 清单与配置**（若含内购，需在 App Store Connect 提前创建并与首个版本一起提交审核）：
  - 每个商品的 Product ID、类型（Consumable 消耗型 / Non-Consumable 非消耗型如“去广告”）、价格等级（Price Tier）
  - 各语言 Display Name & Description
  - 每个内购项对应的 **Review Screenshot（内购审核截图）**（尺寸需符合要求，清楚展示购买入口）
  - **Restore Purchases（恢复购买）** 功能存在性与可用性确认（含非消耗型商品时为 Apple 必查项）
- [ ] **广告与中介 SDK 清单**：
  - 记录所有接入 SDK 及精确版本号（如 AppLovin MAX、AdMob、Unity Ads、AppsFlyer、Firebase Analytics / Crashlytics 等）
  - 补齐并验证仓库根目录 `app-ads.txt` 包含所有在用广告联盟的官方授权行
- [ ] **ATT（App Tracking Transparency）合规**：
  - `Info.plist` 中配置 `NSUserTrackingUsageDescription`（清晰、无诱导性的英文及本地化文案，不得出现“允许追踪可获得奖励”等违规表述）
  - 记录 ATT 弹窗首次触发时机（建议在首屏加载完成、无遮挡时弹出，且确保在用户拒绝后仍可正常游玩、不崩溃、不重复弹窗）
- [ ] **`SKAdNetworkItems` 与权限清单**：
  - 核对 `Info.plist` 中所有广告网络所需的 `SKAdNetworkIdentifier` 已完整导入
  - 清理工程中未实际使用的敏感权限声明（如相机、定位、麦克风、通讯录等，避免被拒）
- [ ] **`PrivacyInfo.xcprivacy`（Apple 隐私清单）核对**：
  - 确认 App 主工程及所有第三方 SDK 均包含合规的 `PrivacyInfo.xcprivacy`
  - 核对 Required Reason APIs（如 `UserDefaults`、`FileTimestamp`、`SystemBootTime`、`DiskSpace`）声明原因与代码实际调用一致

---

### 5. 隐私政策、法律与审核合规（`05-compliance-and-legal/`）

- [ ] **独立隐私政策页面**（建议在仓库根目录新建如 `mahjongmatch_privacy-policy.html`）：
  - 明确 App 名称、Bundle ID、开发主体（JVGC Studio / 对应注册主体名称）与生效日期
  - 统一并确认有效联系邮箱（当前仓库中分别出现过 `jvgcgame@gmail.com` 和 `jvgcgame@163.com`，需确认以哪个为准并保持页面与 App Store Connect 一致）
  - 逐一列出实际使用的第三方 SDK（广告、归因、分析、崩溃收集、内购）及其隐私政策链接
  - 明确说明仅在获得 ATT 授权后访问 IDFA，以及用户关闭追踪/申请删除数据的路径
  - **无未替换的 `[...]` 占位符**
- [ ] **App Store Connect「App 隐私（App Privacy）」营养标签对照表**：
  - 将代码中所有 SDK 采集字段映射到 Apple 隐私问卷条目（如 Identifiers -> Device ID、Usage Data -> Advertising Data / Product Interaction、Purchases -> Purchase History、Diagnostics -> Crash Data / Performance Data），确认“是否关联用户身份（Linked to User）”和“是否用于追踪（Used for Tracking）”与 ATT 实现完全一致
- [ ] **年龄分级（Age Rating）问卷记录**：
  - 重点核对 **Simulated Gambling（模拟赌博）** 选项：麻将题材若仅为传统牌面配对消除（Solitaire / Tile Match）且无赌注/筹码输赢机制，应谨慎评估并配合审核备注说明，避免误判为 17+ 或在某些地区（如韩国等）受限
- [ ] **出口合规（Export Compliance）**：
  - 确认是否仅使用系统标准 HTTPS/TLS 加密，若满足豁免条件记录在 `Info.plist` 中配置 `ITSAppUsesNonExemptEncryption = NO`（或每次提审按问卷如实填写）
- [ ] **第三方资源版权与授权台账**：
  - 记录麻将牌面美术、背景音乐、音效、字体（尤其注意商用字体授权）的来源与授权凭证

---

### 6. 测试验收与提审流水记录（`06-builds-and-qa/`）

- [ ] **提审前真机 QA 验收清单**：
  - [ ] 全新安装冷启动无崩溃、无卡死
  - [ ] 新手引导、核心消除关卡、道具（提示/撤回/洗牌等）闭环正常
  - [ ] ATT 弹窗正常弹出，测试“允许追踪”和“要求 App 不跟踪”两种分支下广告与归因均可正常运作
  - [ ] 激励视频看完正确发放奖励；中途关闭不发奖；无广告填充时有友好提示且不卡死 UI
  - [ ] Sandbox 环境下所有 IAP 商品购买、到账、重复点击防抖、取消购买、**恢复购买**全部通过
  - [ ] 断网 / 弱网 / 切后台恢复后游戏状态与音效正常
  - [ ] 隐私政策链接在 App 内设置页（如有）可正常打开
- [ ] **TestFlight 测试记录**：
  - 记录每个内测 Build 的版本号、上传时间、测试设备/系统、已知问题与修复闭环
- [ ] **App Store 提审日志（`submission-log.md`）**：
  - 记录每次提交的 Version / Build、提交日期、发布方式（手动发布 / 自动发布 / 分阶段发布）
  - 归档 Apple 审核团队来信（如 Guideline 2.1 / 4.3 / 5.1.1 / 5.1.2 等常见条款反馈）及回复话术，沉淀复盘经验

---

### 7. 过审上线后官网与配置联动（发布后收尾）

- [ ] 将 `512×512` 图标放入 `assets/games/mahjong-match.png`
- [ ] 在 `assets/js/games.js` 中新增 MahjongMatch 条目并填入正式 `appStoreUrl`
- [ ] 更新 `index.html` 与 `assets/js/i18n.js` 中关于作品数量的文案（如 `7` → `8`）
- [ ] 线上验证以下 URL 均可正常访问（HTTP 200）：
  - 隐私政策 URL（如 `https://<domain>/mahjongmatch_privacy-policy.html`）
  - 技术支持 URL
  - `https://<domain>/app-ads.txt`

---

## 四、建议立即优先补齐的 Top 5 动作

1. **定下基础档案（`01-account-and-signing/app-identity-and-signing.md`）**：先锁定 App 正式名称、Bundle ID、支持设备范围（是否含 iPad）和统一对外邮箱。
2. **盘清 SDK 与变现方案（`04-monetization-and-sdk/`）**：确认广告中介/归因/内购清单，同步补齐根目录 `app-ads.txt` 并核对 `PrivacyInfo.xcprivacy`。
3. **上线隐私政策页（`mahjongmatch_privacy-policy.html` + `05-compliance-and-legal/`）**：基于实际 SDK 列表生成无占位符的隐私政策并完成「App 隐私」营养标签映射表。
4. **准备元数据与审核备注（`02-metadata/`）**：撰写 EN/ZH 文案与关键词，提前写好针对麻将题材的非赌博澄清说明。
5. **出图与真机冒烟（`03-visual-assets/` + `06-builds-and-qa/`）**：输出 1024×1024 Icon 与各尺寸截图，完成 Sandbox 内购与 ATT 双分支测试后记录首个提审 Build。
