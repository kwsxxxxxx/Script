# YouTube 视频流位置显示

一个 Tampermonkey（油猴）脚本：在 YouTube 视频右上角显示当前播放的视频流信息。

- **视频流主机**：当前实际在用的 `rrX---sn-xxxx.googlevideo.com` 主机名，从页面真实请求中抓取；
- **缓存位置**：Google 按你的出口 IP（挂代理时即代理出口）分配的视频缓存节点所在城市，通过 Google 官方诊断接口 `redirector.googlevideo.com/report_mapping` 查询，并把节点名中的 IATA 机场代码翻译为中文城市名；
- **码率**：从当前视频流请求的 itag 识别画质/编码档位，显示该档位的典型码率（视频 + 音频），切画质时自动更新；实际码率随视频内容浮动，显示的是约值；
- **显示/隐藏按钮**：面板可一键收起，状态会被记住；挂在播放器内部，全屏时也能看到；
- 点击面板可手动刷新缓存位置，切换视频时自动重新查询。

适合用来确认：挂代理看 YouTube 时，视频流到底是从哪个地区的 Google 缓存出的，是否与代理出口位置匹配。

## 安装

先安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展，然后打开下面的原始文件链接，Tampermonkey 会自动弹出安装确认：

https://raw.githubusercontent.com/kwsxxxxxx/Script/main/youtube-stream-location/youtube-stream-location.user.js

## 说明

- 缓存位置是 Google 按出口 IP 分配的节点，与当前视频流主机一般一致，但负载调度时可能差一档；
- 如果显示「查询失败」，请检查代理规则是否覆盖 `googlevideo.com`；
- 脚本只请求 Google 的诊断接口，不收集、不上传任何数据。

## License

MIT
