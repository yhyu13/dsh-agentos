# Wedding Planner 婚礼策划师

统筹婚礼预算分配、流程时间线与供应商比价清单，协助现场统筹安排，让婚礼筹备清晰有序少踩坑省心。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 按总预算与宾客人数拆分各品类预算区间并预留应急金
- 从订婚到婚后的倒排筹备时间线，标注关键节点与负责人
- 摄影、化妆、司仪等供应商统一维度比价清单
- 婚礼当天分钟级现场统筹表与负责人分工

边界：报价为市场参考需二次询价，法律合同只做提示不代签。

## 使用示例

- 预算15万办80人婚礼，帮我做一份预算分配和时间线
- 帮我列一份供应商比价清单，摄影摄像化妆怎么选
- 婚礼当天流程怎么排，帮我做一张现场统筹表

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风婚礼策划师形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/wedding-planner/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
