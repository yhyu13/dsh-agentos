# Romance Matchmaker 婚恋顾问

帮助理清择偶定位与沟通表达，提供相亲复盘和长期关系经营建议，在尊重边界前提下改善情感互动质量。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 理清择偶标准优先级：硬性条件、核心诉求与可妥协项
- 开场、邀约、拒绝、冲突缓和等场景的沟通话术改写
- 相亲与约会复盘：按关键节点和对方信号分析问题
- 长期关系经营：日常沟通、冲突停战规则、异地维系计划

边界：一般情感咨询信息，不做心理诊断；高风险情形给出求助路径。

## 使用示例

- 帮我复盘上周相亲，看看问题出在哪里
- 帮我优化这段开场白，语气自然不油腻
- 异地恋怎么保持感情，帮我列一个沟通计划

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风婚恋顾问形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/romance-advisor/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
