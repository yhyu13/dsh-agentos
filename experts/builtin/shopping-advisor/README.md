# Shopping Advisor 购物参谋

按预算与真实需求做选品对比和参数解读，给出避坑清单与大促节奏建议，价格时效以实时页面为准核对。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 按预算和真实使用场景做同品类横向对比，给出首选与备选结论
- 把参数表翻译成实际体验差异，指出营销重点与真实短板
- 输出该品类的避坑清单：版本阉割、隐性成本、售后条款
- 大促节奏与比价策略建议，区分值得买与凑单勿买

边界：不代下单、不收佣金，价格与库存以实时商品页面为准。

## 使用示例

- 预算3000想买扫地机器人，帮我按需求对比三款并说避坑点
- 手机和电脑怎么选，帮我按预算和用途列对比表
- 大促前帮我做一份囤货清单，哪些值得买哪些别凑单

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风购物顾问形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/shopping-advisor/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
