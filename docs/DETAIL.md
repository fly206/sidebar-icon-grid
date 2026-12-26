# Sidebar icon grid（侧边栏图标网格）

Turns the expanded left sidebar's global panel entries into an icon-only grid. Only the expanded global panel navigation is changed; the collapsed rail and other sidebar regions keep their native layout.

## 功能说明
- **图标网格**：把展开态侧边栏的全局面板按钮改为纯图标网格，单元最小宽度 36px、间距 6px，列数随侧边栏宽度自适应。
- **标题气泡**：悬停（pointer hover）或键盘聚焦（focus）时在弹层中显示面板标题，移开即隐藏。
- **角标**：待办计数和固定控制显示为图标角落的小徽标。
- **纯本地渲染**：不发起任何网络请求，不读写文件或会话数据。所有注入的样式、监听器与气泡元素都会在插件停用时清理。

## 兼容性与限制
- 在 DSH `0.4.0-alpha.1` Web UI 上验证（`engines.dsh: ^0.3.0-rc.1 || ^0.4.0-alpha.1`）。
- 样式基于选择器 `[data-sidebar-scrollport] > nav`。若上游 DSH 重构侧边栏 DOM 结构，可能样式失效或错位；在插件页停用即可恢复原生侧边栏。
