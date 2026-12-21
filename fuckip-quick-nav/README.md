# 独角鲸云快捷导航

一个 Tampermonkey（油猴）脚本：为独角鲸云（dash.fuckip.me）的部署页与实例管理页添加右侧快捷导航。

- **部署页**：地区 / 母鸡 / 实例 / 配置 / 订单，一键跳到对应区块；
- **实例页**：概览 / 详情 / 端口 / 操作 / 流量；
- **滚动高亮**：当前所在区块自动高亮；
- **收起记忆**：导航可收起，状态会被记住，下次打开保持；
- **自动适配**：站内单页跳转、异步加载后自动重新对位；深色模式自动跟随；
- 隐藏原站的置顶/置底按钮，避免和导航重叠。

## 安装

先安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展，然后打开下面的原始文件链接，Tampermonkey 会自动弹出安装确认：

https://raw.githubusercontent.com/kwsxxxxxx/Script/main/fuckip-quick-nav/fuckip-quick-nav.user.js

## 说明

- 区块按页面标题文字定位（中英文界面都认）；某个区块还没出现时，对应按钮会置灰；
- 如果站点改版导致按钮失效，欢迎到仓库提 issue。

## License

MIT
