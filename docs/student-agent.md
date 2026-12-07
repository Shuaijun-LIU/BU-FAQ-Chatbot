# Student Personal Agent 展示与维护记录

[展示首页](https://shuaijun-liu.github.io/BU-FAQ-Chatbot/) · [学生助手](https://shuaijun-liu.github.io/BU-FAQ-Chatbot/chat.html) · [近期安排](https://shuaijun-liu.github.io/BU-FAQ-Chatbot/campus.html#agenda)

访客使用一个虚构学生帐号 Alex Morgan。聊天、校园工作区与近期安排读取同一份浏览器数据。展示内容使用英文，与原版 BU FAQ 的语言一致。可在 My account 中修改称呼、专业、年级和演示邮箱，再回到聊天询问 “Show my account”。课程、收件箱、作业及社团活动均为样例。

## 四分钟演示

1. **从原首页进入。** 点击 Open student agent，输入 “Give me my daily briefing.”。回复包含最近的日程、未读邮件数和待审核事项数。点击 Upcoming dates 可进入对应工作区。
2. **走完一笔报销。** 输入 “Start a reimbursement.”，打开 New reimbursement，填写标题、类别、日期、金额、用途及演示票据编号。Save draft 后可以修改。依次点击 Submit in demo、Simulate review、Simulate approval、Simulate payment，得到 Reimbursed。展开 History 查看每一步；回到聊天问 “Show my reimbursements.” 可读到相同金额与状态。
3. **从邮箱回到事务。** 在 School email 打开状态更新，点击 Open related item 回到该笔业务。在模拟帐号中关闭活动通知后，后续操作仍更新业务记录。
4. **对照课业与生活。** 在 Canvas 打开 Database schema draft，查看截止时间和要求。使用 Write a response 写一段演示答复并提交。回到 Upcoming dates，这项作业已移出。加入 Computing Society 并确认 RSVP，Student project night 随即出现在同一份日程中。

## 页面与显示规则

| 页面 | 操作 | 设计依据 |
| --- | --- | --- |
| Home | 进入助手或直接打开校园工作区 | 从原首页保留 BU 标志、英文标语、两段介绍、浅灰和白色分区、Playfair Display 标题、黑色按钮与深色页脚 |
| Student agent | 输入问题、Enter 发送、获取建议、选题、打开具体事项 | 复用原聊天 CSS、左右消息、原头像、发送图标与右侧建议栏；新消息轻微淡入，侧栏沿原方向滑入 |
| My campus | 用一个选择框切换八个区，只展现当前列表、详情或表单 | 沿用原聊天页白色容器、圆角、灰色分隔和 Arial。用正文级字号呈现状态。操作历史按需展开 |

桌面新增内容主要用 16px 正文和 24px 页面标题。手机沿用同一套页面；导航在词组之间换行。键盘可选题、发送、关闭侧栏和操作表单。系统启用减少动态效果时，取消消息和侧栏动画。原版 Logo、头像、发送图标与两份基础 CSS 在构建时直接从 public 复制。首页自托管 Playfair Display 字体并随附 OFL 许可证。

## 帐号与学生事务

| 区域 | 可实际操作 | 状态如何联动 |
| --- | --- | --- |
| My account | 编辑全名、称呼、专业、年级、展示邮箱，切换活动通知，下载 JSON 或确认重置 | 新称呼出现在欢迎语和帐号查询中；新生成的邮件使用当前演示地址。导出包含整个本地演示记录 |
| School applications | 选择课程审批、出行授权或活动登记，填写申请理由和目标日期，保存、编辑、提交、撤回、模拟审核、退修和批准 | 详情保留状态历史；开启通知时每次流转在演示邮箱生成一封指向该申请的邮件 |
| Reimbursements | 填写美元金额、用途、支出日期、费用类型、演示票据编号，走完审批与模拟付款 | 聊天可查询报销金额与状态，简报计入待审核事项。票据使用示例编号，无需上传材料 |
| School email | 收件箱、草稿箱、已发送、归档；阅读、标未读、撰写、保存草稿、回复、模拟发送、归档和移回 | 聊天读取当前未读数与主题。课程通知可以直达作业，流程通知可以打开原单。模拟发送写入 Sent |
| Class schedule | 新增、修改、删除每周循环课程，维护星期、起止时间与地点 | 校验结束时间与同日冲突；聊天可查今天或明天的课；近期安排按星期展开实际日期 |
| Canvas | 浏览两项作业及一个课程重要日期；查看要求、截止时间，标记完成或重新打开，提交和修改演示文本答复 | 完成或提交后移出待办。个人勾选完成可撤销；已经提交文本的作业保留答复，可通过 Revise response 更新 |
| Clubs | 查看社团和活动，加入或退出，报名或取消 RSVP | 加入后可以报名；已报名的活动进入日程，取消或退出时移出。开启活动通知时同步到邮箱 |
| Upcoming dates | 查看本地日期起连续七个日历日的课程、开放作业、课程重要日期及已报名活动 | 按日期、时间排序，View 打开源记录。当天日程包含已过时段，适合回看当天安排 |

### 流程状态

| 当前状态 | 可执行动作 | 结果 |
| --- | --- | --- |
| Draft | 编辑、提交 | 保存修改或进入 Submitted |
| Submitted | 模拟审核、撤回 | In review 或 Draft |
| In review | 模拟批准、退回修改 | Approved 或 Draft |
| Approved | 报销模拟付款 | Reimbursed；普通申请以 Approved 结束 |

每个操作均有明确按钮。聊天负责整理和定位，涉及发送、提交、批准、付款等动作时，由访客在具体页面执行。学校工作人员、财务系统和课程平台不会收到这些演示操作。

## 问答与示例数据

- **校园事务**使用本地意图匹配与少量同义词；界面建议提供可直接使用的英文问法。除简报外，单次问题主要处理一个主题。聊天回到工作区时可直接打开某项作业、邮件或申请表。聊天气泡属于当前页面会话，刷新页面后重新开始。
- **学校 FAQ**使用仓库原有题库。先匹配标准化后的完整问题，再对校园事务作答；其他输入按问题文本关键词给出最多三道候选原题。建议栏可按 8 个主题浏览。原版 42 道题包含 34 个 HTTP(S) 链接，回复只重建文本和合法链接。题库加载失败时支持 Retry FAQ。FAQ 引用沿用原资料，公开政策的时效需由维护者复核。
- **演示日期**以首次使用或明确重置演示数据时的本地日期生成，之后固定保存。两门课程每周重复。长时间间隔后演示时，可在 My account 重置样例，以今天为起点重新生成近期日期。
- **本地数据**使用项目专属的 localStorage 键 bu-faq.student-demo.v1 存储；只在同一浏览器、同一站点来源内可用。无持久存储权限时改用当前页面内存，并显示提示。重置只作用于本项目的演示记录。校园身份、SSO、真实邮件、Canvas 上交、校内审批与银行付款均由本地样例代替。
- **网络资源**均以项目相对路径装载。使用者点击 FAQ 原来源链接时会打开相应外部网页。页面本身无需密钥、远程模型、数据库或学校 API。

## 文件与运行方式

| 文件 | 职责 |
| --- | --- |
| demo/index.html、chat.html、campus.html | 首页、对话、统一事务工作区 |
| demo/student.js | 演示种子、记录读写、通知、循环课表、七天日程 |
| demo/agent.js、chat.js | 校园问法、FAQ 检索和链接渲染、建议侧栏、键盘发送 |
| demo/campus.js、workflows.js | 帐号、教务、社团、申请/报销状态流转、演示邮箱 |
| demo/ui.js、forms.js、demo.css | 表单、导航、列表、样式与动效 |
| data/BU_MET_FAQs.json、public/css、public/images | 原始题库与视觉素材 |
| scripts/build-demo.py、scripts/verify-demo.cjs | 白名单静态构建与 Chromium 端到端回归 |

在仓库根目录执行以下命令，随后访问本机 8000 端口的 /BU-FAQ-Chatbot/。构建目标须为新目录或空目录。

```bash
preview=$(mktemp -d)
python3 scripts/build-demo.py "$preview/BU-FAQ-Chatbot"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

验收脚本会自行开启和关闭临时本地服务器。在装有 Node、Playwright 与对应 Chromium 的环境执行。若 Playwright 位于独立工具环境，PLAYWRIGHT_PATH 可指定已安装包的路径。

```bash
node scripts/verify-demo.cjs "$preview" "$preview/screenshots"
```

自动回归覆盖 42 条答案的正文与来源链接、主题和关键词、表单校验与草稿、审批退修、付款、邮箱归档、通知开关、帐号导出、重复课时、Canvas 提交与修改、RSVP 联动、手机视口、减少动态效果、题库断开与重试。基线计数随题库规模变化时应同步复核。真实移动设备的软键盘和屏幕阅读器仍需单独实机测试。

## GitHub Pages 更新与回退

日常维护在 master 的 demo 目录完成。构建输出的根目录直接包含 index.html、chat.html 和 campus.html；.nojekyll 用于按原样提供静态文件。gh-pages 的根目录是站点发布源，原 Express、MongoDB、上传样例和管理页面留在源码分支。

从干净的源码提交构建发布包，并把当时的提交写入底部 Source 链接。

```bash
release=$(mktemp -d)
python3 scripts/build-demo.py "$release/BU-FAQ-Chatbot" --source-commit "$(git rev-parse HEAD)"
node scripts/verify-demo.cjs "$release" "$release/screenshots"
```

将验证通过的产物同步到干净的 gh-pages 工作树。构建会随包复制 .nojekyll、LICENSE、NOTICE 和字体许可证。提交并推送后，等待 Pages 构建成功，再核对首页、聊天深链接、FAQ 和一项本地业务操作。回退时在 gh-pages 上用 git revert 回退对应发布提交，复测线上版本。源码修正在 master 保存。[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

项目自有代码采用 AGPL-3.0-only。此前已按原许可发布的副本保留原有授权。Playfair Display 继续使用 SIL Open Font License 1.1；BU 标识及来源内容适用各自的权利条款。[许可证](../LICENSE) · [版权与第三方声明](../NOTICE)
