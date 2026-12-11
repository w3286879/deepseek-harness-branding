# 智能体品牌 · DSH Agent Brand

基于 DeepSeek Harness 原生客户端扩展入口的第三方轻量插件。将左上角的 DeepSeek HARNESS 图形与文字替换为 **智能体**。

## 功能

- 隐藏原有侧栏 Logo，显示「智能体」。
- 原生 Cordis bundle，支持 DSH 插件管理器安装和移除。
- 无新增运行依赖、后台服务、DOM 监听或定时任务。
- 插件撤载后，DSH 恢复内置品牌。

## 兼容性

| DSH 版本 | 状态 |
| --- | --- |
| 0.2.2-rc.5 | 已核验官方发布包的品牌 slot、客户端模块格式与内置行 ID |
| 其他版本 | 需完成兼容验证后发布适配版本 |

本插件使用官方侧栏单占位 slot `sidebar.brand.mark` 和 `sidebar.brand.name`，并通过 bundle patch 停用内置 `ui-brand-official` 行，避免占位冲突。内置插件还提供首页点击触发的像素鲸鱼装饰，因此启用自定义品牌期间该装饰也会停用。首页其它交互由 DSH 自身提供。

官方将当前 DSH 标为开发者预览并明确提示会有破坏性更新。安装包声明精确的 `engines.dsh` 版本，不应在不受支持的版本上强制启用。运行时检查 slot API，发现占位冲突或注册失败时撤回已注册的组件，使用 DSH 外壳的默认显示。升级后如 DSH 的 bundle 配置装载规则改变，应先在旧版本停用插件，升级并确认兼容性后重新启用。

## 安装

在 DSH 的插件管理页安装 GitHub 仓库 `https://github.com/w3286879/deepseek-harness-branding`，或将 `https://raw.githubusercontent.com/w3286879/deepseek-harness-branding/main/market.json` 添加到 DSH 的插件市场索引中，再从「发现」安装。需启用 DSH 的自定义插件市场功能。公开第三方市场是否自动收录取决于该市场的索引规则。

本地包可通过 DSH 插件管理器支持的本地路径安装。测试完成后解除或移除该 bundle，即可恢复内置侧栏品牌。

## 开发

```sh
npm test
npm run check:compat
npm pack --dry-run
```

`check:compat` 拉取指定 DSH 版本的官方 npm 发布包，并验证命名 slot、渲染入口、客户端模块格式以及内置插件行 ID。可通过 `npm run check:compat -- 版本` 检查新版本。GitHub Actions 每周检查官方 npm 的 latest 标签；通过该检查仍需在目标版本实际安装验证，再调整版本范围或发布新版本。

## 市场发布

先提交并推送版本代码，获取 Git 完整提交 SHA，再运行：

```sh
npm run market -- OWNER/REPO COMMIT_SHA
```

提交并推送生成的 `market.json`。索引中的安装目标固定到代码提交，以便可重复安装和升级回退。将仓库添加 `dsh-plugin` GitHub topic 以便第三方发现。

参考官方源码与包：
- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)
- [官方品牌插件](https://www.npmjs.com/package/@deepseek-ai/dsh-client-ui-brand-official)
- [插件市场索引格式](https://www.npmjs.com/package/@deepseek-ai/dsh-plugin-market-index)

本项目为独立第三方插件。
