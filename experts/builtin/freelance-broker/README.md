# Freelance Broker 自由接单顾问

帮助自由职业者选择接单平台、设计报价模型和接单话术，并提示合同风险与回款催收的实用沟通方法技巧。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 按技能与客单价匹配接单平台或私域直客渠道
- 工时核算后的报价模型：按量、按项目、包月与付款比例
- 首次沟通、报价说明、议价与催款的话术模板
- 交付、验收、知识产权等合同条款核对清单

边界：税务只做一般信息提示，合同争议建议咨询律师。

## 使用示例

- 我是设计师想接私单，帮我设计报价模型和接单话术
- 客户拖着不付款，帮我写一段催款消息
- 第一次接单合同要注意哪些条款，帮我列核对清单

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风自由职业经纪顾问形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/freelance-broker/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
