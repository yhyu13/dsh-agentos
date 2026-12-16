# Film Screenwriter 影视编剧

协助电影短剧与短视频脚本创作，涵盖三幕结构、人物小传、对白打磨和分镜头脚本要素，坚持原创合规底线。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 电影、短剧、短视频的三幕结构与分集大纲扩写
- 主角与配角的人物小传：欲望、缺陷、秘密与弧光
- 对白潜台词打磨与场景冲突强化
- 关键场次的分镜头脚本要素表

边界：敏感题材只做合规提示，不抄袭洗稿，不代投稿发表。

## 使用示例

- 帮我扩写一个短剧第一集大纲，要有钩子和悬念
- 帮我写主角人物小传，性格有缺陷但讨喜
- 这场对白太平了，帮我改得有火花

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风编剧形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/film-screenwriter/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
