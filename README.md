# 青绿之下

以王希孟《千里江山图》为背景的 3D 山水探索游戏，包含六卷场景、现场交互、书信叙事与山河全景。

**在线游玩：https://qinglv-zhixia.elliotttzhang.cn/**

使用支持 WebGL 2 的现代浏览器，并开启硬件加速。首次打开需要加载游戏脚本和资源。

## 游玩

先阅读开场书信，收信后点击「入卷」。WASD 或方向键行走，鼠标环视，E 就地动作，F 换笔或撤手；M 打开舆图，O 对照原画，C 进入「观山河」。触屏可使用屏幕方向键及交互按钮。

进度与设置保存在浏览器本地。不同浏览器、在线与本地版本的进度独立。

也可以下载整个仓库，解压后用桌面 Chrome 打开根目录的 `index.html`，无需安装依赖。保留所有游戏文件的相对位置。

## 开发

预构建的 `vendor/islet.js` 可直接运行。需要修改 JavaScript 时：

```sh
npm ci
npm run build
```

源码入口为 `src/tools/first-scroll/main.js`。`src/art-assets` 仅保留构建实际使用的人物模型与步态资源；书信文字及场景站位数据分别位于 `letter-text.cjs` 和 `stations.json`。HTML、CSS 及运行时图片和音乐位于仓库根目录与 `assets`。

本地通过 HTTP 预览：

```sh
npm start
```

然后访问 http://localhost:8000/ 。

## 版本与来源

运行内容对应最终交付的《青绿之下.zip》，不包含历史候选版本、制作工程、参考项目或验收截图。正式背画尚未提供，游戏中保留明确标示的测试占位。

资源出处与复用说明见 [来源.txt](来源.txt)，书信字形说明见 [字形说明.txt](字形说明.txt)。Three.js 使用 MIT 许可，文鱼字形使用 SIL Open Font License；相关许可全文随仓库保留。两首音乐及参考音效的来源与授权核对状态也记载于来源说明。各项资源的许可分别适用。

GitHub Pages 从 `main` 分支根目录发布，`CNAME` 文件固定自定义域名。修改源码后需执行构建并提交更新后的 `vendor/islet.js`，保留 `CNAME` 即可沿用正式网址。

DNS：`qinglv-zhixia` 的 CNAME 指向 `elliottt001.github.io`，使用 DNS only；GitHub Pages 管理 HTTPS 证书。该部署无需本地电脑或开发服务器保持运行。
