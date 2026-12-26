# Sidebar icon grid（侧边栏图标网格）`@fly206/sidebar-icon-grid`

把 DSH 展开态左侧边栏里的全局面板入口变成**纯图标网格**，列数随侧边栏宽度自适应，悬停或键盘聚焦时显示标题气泡，未读计数与取消固定按钮收进图标角标。收起态（窄 rail）的侧边栏保持原样。

> 兼容性：在 DSH `0.4.0-alpha.1` Web 界面上验证（声明 `engines.dsh` 兼容 `^0.3.0-rc.1 || ^0.4.0-alpha.1`）。

## 效果特性
- **图标多列网格**：单元最小宽度 36px、间距 6px，列数自动跟随侧边栏宽度。
- **Portal 气泡提示**：鼠标悬停或键盘 Tab 聚焦图标时，在弹层显示面板标题（不挤占网格空间）。
- **角标**：待处理计数与固定控制以小角标形式显示在图标角落。
- **不影响其他区域**：只作用于展开态侧边栏的全局面板导航，收起态 rail 和其他侧边栏区域不变。

## 安装

```bash
# 从 GitHub 安装
dsh plugin --profile web add github:fly206/sidebar-icon-grid

# 或从 npm 安装（发布到 npm 后）
dsh plugin --profile web add @fly206/sidebar-icon-grid
```

也可在 DSH **插件 → 添加插件** 中输入包名或 GitHub 仓库地址安装，启用后刷新/热加载即可看到效果。禁用或卸载本插件即可完全恢复默认侧边栏样式。

## 权限与风险披露
- **纯前端样式与交互**：不请求网络、不读取文件、不访问模型或会话内容；仅注入局部 CSS 与 DOM 事件监听（卸载时自动清理事件、定时器与气泡节点）。
- **DOM 选择器耦合**：样式基于 `[data-sidebar-scrollport] > nav` 选择器。未来 DSH 若大改侧边栏 DOM 结构，网格样式可能失效或错位（最坏情况是回到原生布局或局部样式异常，禁用本插件即可恢复）。

## 测试

```bash
npm test
```

## License
MIT

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)
