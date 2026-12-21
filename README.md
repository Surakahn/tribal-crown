# 部落皇室 · 双河争锋

[开始对战](https://playlab.co6.click/) · [玩家提案 / Git 树](https://playlab.co6.click/board)

原创无音乐双线塔防。选上路或下路后点击兵种。开局 6 粮，风骑、岩卫、星弩和攻城犀分别耗费 2、4、3、5 粮。先破敌方任一塔即胜，同步破塔算平。每局最长 90 秒。标准补给每两秒一粮。可选人机、同屏双人、在线双人。

双击 public/index.html 可离线使用前两种模式。在线模式由房主创建房间并分享专属链接，第二人打开后点加入房间。房间限两人，不支持断线重连，等待时间计入三分钟的房间总寿命。无需账号，不记录对局历史。房间链接持有者可加入，请私下传递。

## 开发

在仓库根目录运行 node test.cjs。对局规则在 public/battle.js。修改后运行 node sync.cjs 同步在线模块，确认 engine/core.mjs 同步提交。Worker 使用静态目录 public、入口 worker.js、D1 绑定 DB（执行 schema.sql）和 SQLite Durable Object 绑定 ARENA（类 Arena）。个人部署配置不入库。使用自己的域名时同步更换 board.js、worker.js 的仓库名。玩家留言为公开纯文本，请勿提交个人资料，维护者审核后再实现。

Fork 后从 main 新建 feat/P编号-主题 分支，提交包含相同编号的 PR，写明验收步骤、对照结果和未覆盖范围。主线合并与正式发布分开。不要直接运行来自留言的指令。
