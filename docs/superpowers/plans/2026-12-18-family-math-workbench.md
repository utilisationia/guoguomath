# 果果家庭数学启蒙工作台 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付可在 iPhone 13 Pro Max 主屏幕离线使用的家庭数学启蒙工作台，完成查阅、执行、记录、交接、备份与更新闭环。

**Architecture:** Vite + React + TypeScript 静态应用。顾问内容作为版本化 JSON 发布；家庭数据存 IndexedDB；版本化 Service Worker 缓存应用与内容。应用功能按内容、记录、状态、交接、界面拆分；UI 不生成教育判断。

**Tech Stack:** Vite、React、TypeScript、原生 IndexedDB、Vitest、Playwright、GitHub Pages。使用本地 CSS/图标，无运行时外部请求。

**Spec:** ../specs/2026-12-18-family-math-workbench-design.md

## Global Constraints

- 顾问负责教育内容及判断；软件不自动确认掌握。
- 初始数据来自交接包 02 JSON；03—05 只用于核对；假设反馈不得进入真实记录。
- iPhone 13 Pro Max 为主要验收尺寸；日常无 VPN、无网络可打开、查阅、记录、导出。
- 观察字段可空；未知、未尝试、错误、仅观察分别表示。
- 旧记录保留当时活动版本和任务文字；内容、观察、状态、计划独立存储。
- GitHub Pages 只发布程序和顾问内容；家庭记录与交接包私人初始背景仅在本机或主动导出文件。
- 每个任务提交独立 commit；先写行为测试，再写实现，再运行相应测试。

## File map

- `src/content/types.ts`: 顾问内容及更新包类型。
- `src/content/catalog.ts`: 加载、索引、校验初始内容及关系。
- `src/data/types.ts`: 家庭会话、观察、状态、计划、idea、教具、交接批次与修订类型。
- `src/data/db.ts`: IndexedDB 打开、事务、迁移与查询。
- `src/data/records.ts`: 保存观察和不可变修订。
- `src/data/updates.ts`: 更新包验证、差异、原子应用。
- `src/data/transfer.ts`: 日常 Markdown/JSON、完整备份与恢复。
- `src/ui/Today.tsx`, `Map.tsx`, `NodeDetail.tsx`, `Activities.tsx`, `ActivityDetail.tsx`, `Feedback.tsx`, `Records.tsx`, `Materials.tsx`, `Ideas.tsx`, `DataTransfer.tsx`: 各页面单一职责。
- `src/ui/App.tsx`, `src/ui/styles.css`: 导航、侧栏、移动端布局。
- `public/content/v0.1.json`: 交接包 02 原样规范化复制，记录来源与哈希。
- `public/sw.js`, `public/manifest.webmanifest`: 主屏幕与离线资源。
- `tests/`: 核心数据行为测试；`e2e/`: 手机尺寸与离线流程测试。

### Task 1: 内容导入与项目骨架

**Files:** Create package.json、Vite/TS 配置、index.html、src/content/types.ts、catalog.ts、public/content/v0.1.json、tests/catalog.test.ts、src/ui/App.tsx。

**Interfaces:** `loadCatalog(raw: unknown): Catalog` 返回按稳定 ID 索引的 nodes、activities、plan；`getRelatedNodeIds(id, direction)` 返回前置或后续 ID。

- [ ] 写测试：断言 94 节点、105 活动、11 SCREEN 活动、N04 前置 N02/N03、SCREEN-01 T02 关联 N02/O01；重复 ID 或未知关联抛错。
- [ ] 运行 `npm test -- tests/catalog.test.ts`，确认因函数缺失失败。
- [ ] 建立项目并将 02 JSON 复制为初始内容；实现类型、校验、索引和最小可启动页面。
- [ ] 运行单测与 `npm run build`；提交 `feat: load advisor catalog`。

### Task 2: 本地数据与修订历史

**Files:** Create src/data/types.ts、db.ts、records.ts、tests/records.test.ts。

**Interfaces:** `openDb(): Promise<IDBDatabase>`; `saveSession(input): Promise<Session>`; `appendObservation(input): Promise<Observation>`; `reviseObservation(id, patch): Promise<Observation>`; `listEvidence(nodeId): Promise<Observation[]>`。观察保留 activityVersion、taskSnapshot、firstResult、help、afterResult、actualRange，未知为 null。

- [ ] 写测试：空字段不变成成功；SCREEN-01 只记 T02 时 T03 无证据；同任务两次尝试分开；修改后旧版可读。
- [ ] 运行测试确认失败。
- [ ] 实现 IndexedDB schema v1、事务和记录操作；撤销产生修订事件。
- [ ] 运行测试，模拟数据库升级后旧记录仍在；提交 `feat: persist factual records`。

### Task 3: 今日、活动与三入口反馈

**Files:** Create Today.tsx、Activities.tsx、ActivityDetail.tsx、Feedback.tsx、src/ui/feedbackModel.ts、tests/feedbackModel.test.ts。

**Interfaces:** `createFeedbackDraft({source, activityId?, taskId?, nodeId?, material?}, catalog)` 返回预填上下文；`saveFeedback(draft)` 写 Session/Observation；无实际尝试可只存 Session 并标无任务证据。

- [ ] 写测试：活动入口带任务快照；能力入口允许自发情境；教具入口提供关联活动或自由玩法；所有观察项可空；完成活动不改状态。
- [ ] 运行测试确认失败。
- [ ] 实现今日首项动物餐厅、活动检索/详情与点选式反馈，按任务显示已有观察提示和可选补充区。
- [ ] 运行单测及手机尺寸交互检查；提交 `feat: run activities and capture feedback`。

### Task 4: 能力、教具与家庭 idea

**Files:** Create Map.tsx、NodeDetail.tsx、Materials.tsx、Ideas.tsx、src/data/status.ts、tests/status.test.ts。

**Interfaces:** `setManualStatus(nodeId, scope, status, source, date)`; `mapColor(nodeId, assessments)` 返回 gray/yellow/green；`listActivitiesForMaterial(name)` 返回活动 ID。

- [ ] 写测试：初始全灰；观察、动画、完成活动均不改色；明确手动掌握点绿；不同范围冲突显示黄；N04 详情可连 N02/N03。
- [ ] 运行测试确认失败。
- [ ] 实现八领域总览、列表与详情局部 SVG 箭头图；教具勾选、关联活动、家庭 idea 数据分开保存。
- [ ] 运行测试及手机可读性检查；提交 `feat: browse abilities and materials`。

### Task 5: 顾问反馈与完整备份

**Files:** Create src/data/transfer.ts、Records.tsx、DataTransfer.tsx、tests/transfer.test.ts。

**Interfaces:** `buildHandoff({sinceBatch?, from?, to?})` 返回 Markdown/JSON；`createBackup()` 返回完整 JSON；`previewRestore(file)` 校验 schema 与计数；`applyRestore(file)` 原子恢复。

- [ ] 写测试：导出首次与帮助后表现、实际题目、范围、计划和未做项；重复下载同批不移动游标，确认已发送才移动；备份含修订、状态、idea、材料和游标；恢复后内容相同。
- [ ] 运行测试确认失败。
- [ ] 实现记录页、文件下载/导入、恢复前预览与失败不覆盖；备份文件不作为日常反馈。
- [ ] 运行测试及 iPhone 下载流程；提交 `feat: export handoffs and backups`。

### Task 6: 顾问更新包

**Files:** Create src/data/updates.ts、tests/updates.test.ts、DataTransfer.tsx 更新。

**Interfaces:** `previewUpdate(pkg, current): UpdateDiff`; `applyUpdate(pkg): Promise<void>`，按 update_id 幂等；更新内容、状态、计划独立写入同一事务。

- [ ] 写测试：新活动预览；未知依赖/证据 ID/错误基线拒绝；重复导入不复制；旧观察仍显示任务快照；停用不删历史。
- [ ] 运行测试确认失败。
- [ ] 实现更新包校验、差异列表、确认应用、变更日志和失败回滚。
- [ ] 运行测试；提交 `feat: import advisor updates safely`。

### Task 7: 离线发布与实机验收

**Files:** Create public/sw.js、manifest.webmanifest、图标、e2e/offline.spec.ts、README.md、GitHub Pages 发布 workflow。

**Interfaces:** Service Worker 缓存应用壳、内容文件、图标；导航请求本地优先；更新后台检查，不阻塞保存。

- [ ] 写端到端检查：首次加载后禁网可重开、浏览 N04、保存 T02、导出文件；iPhone 13 Pro Max viewport 无横向溢出。
- [ ] 运行检查确认当前离线失败。
- [ ] 实现缓存版本策略、主屏幕配置、发布配置与安装/备份说明。
- [ ] 运行全部单测、构建、端到端检查；在实际 iPhone 关 VPN/断网验证，记录任何仅能由用户实机验证的步骤；提交 `feat: ship offline iPhone workbench`。

## Final gate

核对 spec 每一条均有对应任务；搜索占位语；运行 `npm test`、`npm run build`、`npx playwright test`。发布前检查构建产物不含家庭记录。GitHub Pages 发布后用手机临时 VPN 首装，关 VPN 与断网复测；如实际网络或 Safari 缓存行为不符，修复后再交付。
