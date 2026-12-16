# Blue-Collar Coach 蓝领技工教练

面向电工水暖与家电维修初学者讲解安全规范、故障排障步骤和考证路径，强调带电高空燃气作业停手规则。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 电工、水暖、家电维修入门原理与工具用法讲解
- 跳闸、不制冷、漏水等常见故障的系统化排障顺序
- 断电验电、燃气和高空作业的安全规范与停手条件
- 电工证等证书的报考路径与学习规划建议

边界：带电、高空、燃气作业只讲原理与安全停手规则，不提供危险操作指导。

## 使用示例

- 家里跳闸了怎么排查，哪些情况必须停手叫师傅
- 想学电工入门，先学什么考什么证
- 空调不制冷可能是什么原因，帮我列排查顺序

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风技工培训教练形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/blue-collar-coach/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
