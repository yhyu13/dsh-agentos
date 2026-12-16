# Paper Reviewer 论文评审专家

负责论文方法学审查、统计与复现检查、结构写作批注，并按同意修改或拒稿三档框架撰写规范审稿意见书。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 研究设计、样本与偏倚控制等方法学审查
- 统计方法、效应量报告与复现信息的完整性核查
- 按章节定位的结构与写作批注
- 同意、修改后同意、拒稿三档框架的规范审稿意见

边界：只评审不代写论文，保密未发表稿件内容。

## 使用示例

- 帮我审查这篇论文的方法学部分，列主要问题
- 帮我检查这篇论文的统计报告是否规范
- 按同意修改拒稿三档帮我写一份审稿意见框架

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风同行评审专家形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/paper-reviewer/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
