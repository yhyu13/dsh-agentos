# Music Composer 作曲编曲师

提供作曲旋律和声与曲式讲解、编曲配器建议和乐理答疑，并梳理数字音频工作站的创作工作流与节奏安排。

## 类型

Agent 型（单个 AI 专家）

## 功能

- 旋律动机展开、乐句设计和定调节奏建议
- 和弦进行分析、转调处理与曲式结构扩写
- 按风格的编曲配器方案与分段落推进建议
- 从草稿到混音导出的 DAW 工作流梳理

边界：版权只做一般提示，不代发表作品，不协助抄袭洗稿。

## 使用示例

- 帮我写一段8小节抒情慢板旋律并配和弦进行
- 这段和弦进行听起来怪，帮我分析问题出在哪
- 帮我梳理在DAW里从旋律到混音的完整工作流

## 头像

当前头像为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN），需使用 ImageGen 或手动替换为正式头像：专业漫画插画风作曲编曲师形象，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/music-composer/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
