# 验证入口

仓库根目录运行 `pnpm run typecheck`、`pnpm vitest run`、`pnpm run build`。根级契约用例保留在此目录，模块用例保留在各包。工作台组件模拟可单跑 `pnpm vitest run packages/client-workbench/tests/app.spec.tsx`。

## 工作台导航实机测试

组件模拟无法验证 DSH 面板切换及图标实际位置。[浏览器用例](tests/navigation.live.cjs) 在今日市场和自选搜索贵州茅台，检查 K 线返回、最右侧关闭及原生入口恢复。

需 Node、Playwright 和本机 Edge。可在本目录执行 `npm install --workspaces=false` 或通过 NODE_PATH 使用已安装的 Playwright。先构建并启动链接本仓库的隔离 Web Profile，证券名录须含 600519。将其本机启动链接通过临时环境变量 HANAI_TEST_URL 提供给测试进程，勿记录或提交登录信息。在仓库根执行 `node --test tests/tests/navigation.live.cjs`。不调用模型、不编辑自选，宿主可能自动刷新行情和缓存。结束自动关闭浏览器，服务由启动方管理。

前后端共享输出放在 `tests/artifacts/`，按运行分目录，可在不再需要证据后删除。认证状态放在忽略的 `tests/.auth/`。实机用例不进入默认 Vitest 集合。
