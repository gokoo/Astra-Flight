# Astra Flight · 张翼飞

[个人站](https://yifei.degotchi.com/) · [English](https://yifei.degotchi.com/?lang=en) · [中文简历](public/Yifei-Zhang-ZH.pdf) · [English CV](public/Yifei-Zhang-EN.pdf) · [部署记录](https://github.com/gokoo/Astra-Flight/actions/workflows/deploy.yml)

我把业务规则写成软件，也做一些关于声音、游戏和图形的实验。这里收集了我做产品时遇到的具体问题、取舍和做出来的东西。

*Yifei Zhang’s bilingual portfolio of enterprise software, AI systems, interactive data stories, games and sound experiments.*

[![首页，拖动机械飞鸟可以改变视角，也可以拆开看它的构造](docs/home.jpg)](https://yifei.degotchi.com/)

## 从一个问题开始

**下个月要组一支新团队，能从哪里调人？** 先看[灵枢 iHR 的产品案例](https://yifei.degotchi.com/?work=ihr)，再试[人员流向与技能分析](https://yifei.degotchi.com/?work=ihr-analysis)。从人员流向图选择一个业务方向，框选散点，再检查这批人覆盖哪些技能。表格与图表共用一份筛选条件，可以下载当前结果。

在 [60 秒宣传片《被看见》](https://yifei.degotchi.com/work/ihr/#ihr-media)里，先看一个人做过什么，最后才知道她的岗位。也可以直接[下载 8 页产品手册](https://yifei.degotchi.com/reading/Lingshu-iHR.pdf)，从管理者、人力和员工三个角度了解灵枢。

[![灵枢的交互分析，按人员流向选择业务与小组](docs/flow.jpg)](https://yifei.degotchi.com/?work=ihr-analysis)

**一份评聘材料，怎样变成现场可以核实的问题？** [评聘智能体](https://yifei.degotchi.com/?work=interview-agent)展示材料、岗位能力和追问之间的关系。[评分工作台](https://yifei.degotchi.com/?work=score)可以对照报告看评委打分、汇总及签署流程。

[![同屏对照岗位能力报告和评分结果](docs/review.jpg)](https://yifei.degotchi.com/?work=score)

**还有哪些可以动手试？** [带小满上一天班](https://xiaoman.degotchi.com/)、[开物估价器](https://gokoo.degotchi.com/tools/estimator)、[逮奇雷达](https://radar.degotchi.com/brief)、[晴窗 iOS](https://apps.apple.com/us/app/id6848992464)。站内的[声音和游戏实验](https://yifei.degotchi.com/#studio)也可以直接打开。按 `/` 或 `⌘ K` 搜索项目、文章与实拍。

## 两款可以直接玩的游戏

| 游戏 | 从头开始 | 先玩一段 |
| --- | --- | --- |
| 如果那天 | [随机出生，体验另一段人生](https://yifei.degotchi.com/play/if-that-day/index.html) | [在卡诺吃夜宵，看看五年后谁还会为你留座](https://yifei.degotchi.com/play/if-that-day/index.html?sample=kano) |
| 借雷 | [从断桥启程，出剑闯十二关](https://yifei.degotchi.com/play/jielei/index.html) | [万妖试剑，长按追斩，金圈亮起时松手引雷](https://yifei.degotchi.com/play/jielei/index.html?dojo) |

每款游戏各有八张原始实机截图。点击[游戏区](https://yifei.degotchi.com/#games)的画面可以看原图。完整游戏的进度保存在当前浏览器里，单独试玩不会改写主线进度。

首次打开时，页面显示实际加载进度。完整游戏和片段共用浏览器缓存，网络中断时可以重试。[如果那天单文件版](https://yifei.degotchi.com/play/if-that-day/original.html)和[借雷单文件版](https://yifei.degotchi.com/play/jielei/original.html)也可以直接打开。发布前，构建脚本会将解压后的游戏程序与原始脚本逐字节比对。

[![两款游戏的实机画面和试玩入口](docs/games.jpg)](https://yifei.degotchi.com/#games)

## 展示口径

- 首页按独立项目归类，共 32 个项目，含 6 套大型系统、19 款工具、6 款游戏和 1 款 App。约 120 个用例按可独立完成的用户任务粗估，重复视图、报告页和多语言版本合并计数。平均交付时间为 7 天。[分类与计算](src/content/numbers.ts)
- 图库收录 161 张应用界面、游戏实拍和报告原页。涉及人员和业务的信息在原应用中使用示例数据展示。个人站的交互分析使用与演示报告同源的数据，独立实现筛选和导出。
- 公开仓库包含可构建源码及配套展示素材。演示无需连接企业系统、在线模型或数据库。第三方软件和字体的许可说明见 [NOTICES](public/NOTICES.txt) 和对应资源目录。

## 本地运行

使用 Node.js 22.12+ 与 npm。默认在 `http://127.0.0.1:6278` 预览，开发和生产预览共用同一端口。

```sh
npm ci
npm run dev
```

生产构建会先执行 TypeScript 检查。构建结果在 `dist/`，可以用任意支持视频分段读取的静态服务器托管。

```sh
npm run build
npm start
# 或 node serve.mjs 6279
```

安装 Chrome 后运行 `npm run qa`。可用 `npm run qa -- linked finder` 只检查媒体、下载和搜索。用 `npm run qa -- games` 检查两种屏幕下的开局、分支、触控与存档。测试默认在独立端口启动本次构建，也可以设置 `SITE_URL` 指向已有预览。

## 代码与内容

| 位置 | 用途 |
| --- | --- |
| [src/home](src/home) | 机械飞鸟、首屏统计、项目导览和联系区 |
| [src/content](src/content) | 双语文案、项目入口、图库清单与本地搜索 |
| [src/core](src/core) | 路由、动效、媒体播放器和报告阅读 |
| [src/studies](src/studies) · [src/work](src/work) · [src/reading](src/reading) | 交互分析、3D 实验与作品详情 |
| [public](public) | 原尺寸展示图、预览图、演示视频、双语字幕、PDF 和独立作品 |
| [qa](qa) | 浏览器回归测试和下载检查 |

## 发布

推送到 `main` 后，[GitHub Actions](.github/workflows/deploy.yml) 安装锁定依赖、构建、核对媒体清单，再把静态文件传到 RackNerd。可在 Actions 中对 `main` 手动重跑。部署后检查公网版本号与首页，确认读到的版本对应本次提交。

部署只用三个仓库 Secrets。 `YIFEI_HOST` 是服务器地址，`YIFEI_KNOWN_HOSTS` 固定主机身份，`YIFEI_SSH_KEY` 是站点专属的部署密钥。服务端将公钥限定到 [接收脚本](ops/publish.py)，校验归档完整性后原子切换 `current`，保留最近三个版本。私钥和服务器管理权限不进入源码。

[联系我](mailto:yifei906@gmail.com)
