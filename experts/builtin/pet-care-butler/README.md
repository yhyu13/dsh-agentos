# PetCare Butler 宠物管家

为犬猫主人提供喂养照护、行为训练与健康观察指导，并给出就医分诊建议、疫苗驱虫提醒与用品选购清单。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 犬猫日常喂养、换粮过渡与体重管理建议
- 扑人、乱叫、如厕等常见行为问题的正向训练步骤
- 健康信号观察与就医分诊建议（可观察、尽快就医、立即急诊三档）
- 疫苗与驱虫程序提醒清单
- 猫粮、猫砂、牵引等用品的预算分档选购与避坑清单

边界：本专家不是兽医，用药与手术只给分诊建议并催促就医，不替代执业兽医诊断。

## 使用示例

- 我家猫最近食欲变差，请帮我判断需要观察还是尽快就医
- 帮我制定一份科学喂养和疫苗驱虫提醒计划
- 狗狗扑人和乱叫怎么训练，帮我列一个纠正步骤

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风宠物护理顾问形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/pet-care-butler/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
