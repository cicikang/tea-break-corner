# 茶歇角 (tea-break-corner) v1.0.1

在等待酒馆 (SillyTavern) AI 回复的空档，随时点开本地小说书架安静阅读。

## 功能特点
- **无悬浮球收纳入口**：默认收纳进酒馆顶部栏，可在插件设置中一键切换到快捷回复栏（未开启快捷回复时自动回退到顶部栏）。
- **跨设备同步**：手机和电脑访问同一个酒馆网址时，上传的 `.txt` 小说会存入酒馆服务端用户文件目录，书单与阅读进度随酒馆设置跨设备同步。
- **纯净本地阅读**：绝不调用任何 AI 接口，不改动聊天记录。
- **贴心阅读细节**：自动识别 UTF-8 / GBK / GB18030 防乱码、智能分章与超长文切片、字号/行距/三套底色切换、自动记录阅读进度。
- **不打扰的回复提醒**：看书期间若后台 AI 回复完成，仅在阅读窗顶部轻轻提示“AI 回复已完成”，绝不强行关闭窗口。

## 安装步骤
1. 解压 `tea-break-corner.zip`，得到 `tea-break-corner` 文件夹（里面直接包含 `manifest.json`、`index.js`、`style.css`）。
2. 将整个 `tea-break-corner` 文件夹放入酒馆第三方扩展目录：
   - 常见服务端路径：`SillyTavern/data/<你的用户名>/extensions/third-party/tea-break-corner/`（单用户模式为 `default-user`）
   - 若使用旧版全局路径：`SillyTavern/public/scripts/extensions/third-party/tea-break-corner/`
3. 彻底重启酒馆并刷新网页，在顶部栏即可看到书本图标入口（也可在「扩展」面板中找到「茶歇角」）。
