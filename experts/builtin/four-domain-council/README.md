# Four-Domain Expert Council 四域专家团

四大领域专家团按复杂度派单协作，覆盖一人公司、职场、娱乐与生活场景，由协调官编排成员并核验成果质量。

## 类型

Team 型（多角色协作团队）

## 功能

- 四域专家团 - 主理人（四域协调官）：识别用户话术所属领域包（OPC 全能、工作、娱乐、生活），按复杂度定级派单
- 成员：opc-growth-expert（一人公司增长顾问，OPC 全能域）、career-work-expert（职场发展顾问，工作域）、entertainment-creator-expert（娱乐创作顾问，娱乐域）、life-companion-expert（生活管家顾问，生活域）、research-analyst（研究分析师，跨域调研）、verifier-critic（核验评审员，反证与合规把关）
- 分级派单：L2 单专家直答、L3 单领域派团、L4 多团会诊编排
- 成果合成与免责声明把关，核验未通过不交付

## 使用示例

- 我同时想做副业和规划生活，帮我判断该派哪个专家团处理
- 帮我把这个复杂问题拆成几域分别处理再合成
- 只有一个简单问题时直接给答案不用开会

## 头像

当前头像均为 1x1 透明 PNG 占位文件（AVATAR_PLACEHOLDER_REQUIRES_IMAGEGEN，含 team.png、主理人及各成员头像共 8 张），需使用 ImageGen 或手动替换为正式头像：统一漫画插画风，512x512，PNG/JPG，单张不超过 500KB。

## 安装

将专家包目录放到专家目录下：

```
C:/Users/User/.workbuddy/plugins/marketplaces/my-experts/plugins/four-domain-council/
```

然后运行注册命令使其可见：

```
python scripts/register_expert.py <expert-dir>
```

## 打包分享

```
python scripts/package_expert.py <expert-dir> <output-dir>
```
