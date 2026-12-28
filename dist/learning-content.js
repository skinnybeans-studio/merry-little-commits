// Reader-facing lessons, independently edited from private saved notes.
export const learningContent = {
web: `点击 Save 以后，发生了什么？

1. 你看到的是浏览器里的界面
输入框里显示 Atlas，不一定代表数据库已经保存了 Atlas。界面可以先记住你正在输入的文字，也可以提前展示预期结果。

2. 点击 Save，界面向后端提出请求
API 可以理解成双方约定的沟通方式：改哪个 agent、改成什么名字、由谁来操作。后端负责检查权限、验证内容，再尝试保存。

3. 收到结果，界面才知道怎么回应
保存成功时，界面应该更新相关位置，让列表和详情一致。没有权限时，要清楚说明这次操作没有完成；服务或网络出错时，要保留用户的输入并提供合适的下一步。

4. 没收到回复，不等于没保存
网络可能在请求送出前断开，也可能在后端保存后、回复抵达前断开。仅凭前端没收到响应，不能判断数据库最终状态；恢复连接后，需要重新获取服务器上的记录。

你需要掌握的判断
区分“正在编辑的值”“界面显示的值”和“服务器已确认保存的值”。Optimistic update 是提前显示预期结果的策略，需要配套失败提示和恢复逻辑。`,
repo: `先认识项目，再找到要改的位置

1. 先读两份说明
README 介绍项目用途、运行方法和团队约定。package.json 列出依赖与 scripts：启动、构建、检查要用哪些命令，以项目实际配置为准。

2. 分清源文件与生成结果
src 通常放团队编写的代码；public 常放直接提供给浏览器的静态资源；dist 或 build 通常是构建生成的产物。想理解或修改行为，通常从源代码入手。node_modules 由包管理工具维护，手工改动可能在重新安装时消失。

3. 用界面证据定位
给 coding agent 页面 URL、点击步骤、可见文字，以及预期和实际表现。Modal 打开时 URL 可能不变，因此操作路径同样重要。让 agent 找出实际渲染的位置和相关数据来源。

4. 判断改动的范围
某个页面独有的需求，优先检查该页面传给共享组件的 props。如果所有使用位置都需要变化，才考虑共享组件本身。Call site 是组件被使用的位置，不是一条永远不能修改共享组件的规则。

5. 分开检查代码和行为
Build 能发现部分构建或类型问题；它不能证明页面交互正确。还要复现目标场景，并验证相关的正常和失败路径。`,
git: `从你电脑里的修改，到团队能审查的改动

1. Save、stage、commit 是不同的步骤
Save 保存工作文件。Stage 选出下次 commit 要记录的内容。Commit 把暂存区的快照写进本地历史。假设先 stage 版本 A，随后把文件保存成 B，但没有重新 stage，这次 commit 记录的仍是 A。

2. Push 才把本地提交送到远端
Local repo 在你的电脑上；remote repo 是可供团队访问的另一个仓库。Push 到自己的 branch 后，同事可以查看那个分支，main 不会因此自动改变。

3. 用 PR 请求审查
PR 对比来源分支和目标分支，让团队讨论、审查并决定是否合并。收到修改意见后，在同一个来源分支继续修改、commit、push，原 PR 就会更新，无需因为一次修改重新开 PR。

4. 先了解别人的更新
Fetch 获取远端历史，不会直接整合进你的工作文件。Pull 会获取并整合，具体可能使用 merge 或 rebase。遇到未提交改动时，先确认如何保留自己的工作。

5. 冲突需要理解双方意图
两个人可以改同一个文件，Git 常能合并不同位置的改动。无法安全合并时，才会提示冲突。处理时先看双方分别想解决什么，再组合代码、验证行为。

常用检查
Git status 看文件状态；git diff 看未暂存改动；git diff --staged 看下一次提交的内容；git log 看提交历史。`,
ship: `合并到 main，不等于用户已经看到更新

1. Build 生成可以运行的产物
构建工具转换源代码，并按项目配置处理资源、打包和优化。输出可能是多个文件，也可能包含服务端代码，不固定只有一个 HTML 和一个 JS。

2. CI 是自动检查流程
Push 或提交 PR 时，团队可以运行构建、测试和其他检查。CI 不是某个环境，也不只发生在 development 到 staging 之间。

3. 环境各有用途
Development 用于开发；staging 用于接近正式环境的验证；production 服务真实用户。名称和部署流程取决于团队，但它们的代码、配置、数据和账号可能不同。

4. Deploy 与 release 分开理解
Deploy 把版本放到环境里。Release 决定用户何时、是否能体验功能。Feature flag 可以控制开放范围，但只有接入开关的功能才受它控制。

5. 看不到更新，先确认条件
检查环境、部署版本、账号、访问路径和 flag 人群。测试时同时走正常路径与本次修改的失败路径。不要只凭部署成功就宣布用户体验正确。

6. 出问题后验证恢复
关闭相关 flag 或 rollback 都可能适用，取决于问题位置。操作后要用同样的账号和路径重新验证；开关无法自动撤销已经写入的数据。`,
stack: `网页由哪些部分一起工作？

1. HTML 描述结构，CSS 描述外观
标题、输入框、按钮各是什么，由结构表达；颜色、间距和排版由样式控制。DOM 是浏览器建立的对象树，代码可以读取和更新它。

2. JavaScript 描述行为
点击后打开弹窗、处理搜索文字、请求数据，都属于行为和逻辑。它也可以在浏览器之外运行，例如由 Node.js 运行。

3. React、JSX、TypeScript 各负责什么
React 是构建 UI 的库。JSX 是在 JavaScript 中描述 UI 的语法扩展。TypeScript 在 JavaScript 基础上提供静态类型检查。它们互相配合，但不是同一个东西。

4. TSX 是文件类型
.tsx 文件可以同时包含 TypeScript 逻辑和 JSX。样式可能写在 className 引用的 CSS 中，也可能来自其他样式方案，不一定都写在同一个文件里。

5. 类型检查不是运行时的安全网
API 真的返回 null 时，TypeScript 类型不会自动拦截它。需要运行时验证、合理的空值处理和相应 UI。默认头像也需要开发者明确实现，不会因为字段可选就自动出现。`,
js: `用最少的语法，读懂数据如何变成界面

1. 名字和值要分开看
"Atlas" 是文字；agentName 是一个变量名，读取它所指向的值。Const 声明不能重新赋值的变量绑定，但不会自动冻结对象的内容。

2. Object 和 array
Object 把相关字段放在一起，例如 agent.name。Array 是有顺序的列表。Array 的 length 是自带的属性，表示列表当前有多少项，不是一个需要另行定义的 function。

3. Function 接收输入，执行逻辑
参数是输入；return 可以把结果交回调用位置。没有显式 return 时，通常得到 undefined。Function 也可以只执行动作，不一定要产出数据。

4. Filter 与 map
Filter 保留满足条件的项；map 把每一项转换成另一个结果。搜索可以先 filter 得到匹配记录，再 map 成卡片。结果数量也应该读取筛选后的列表。

5. JSX 里的花括号
在 JSX 的文字或属性位置，花括号允许放入 JavaScript 表达式，例如 {agent.name}。它不是跳转去另一个文件。同一对符号在 object 或代码块中又有不同作用，要看上下文。

6. 等待与防守
Await 等待 Promise 的结果，只暂停当前 async function。API 可能失败或返回意外数据，需要错误处理和验证。可选链 ?. 与空值合并 ?? 能处理一些空值情况，但不能保证整个页面永远不出错。`,
react: `用户操作，如何让界面发生变化？

1. 从事件开始
用户输入或点击后，浏览器产生事件。React 的 onChange 或 onClick 可以连接相应 handler。Handler 是开发者写好的 function，不会自动知道产品想要什么行为。

2. State 记住当前值
const [query, setQuery] = useState("") 中，空文字是这份 state 首次创建时的初值。Query 是当前值，setQuery 是请求更新它的 function。两个名字都由开发者取；真正的能力来自 useState 返回的内容。

3. 把行为连接起来
搜索框需要把用户输入交给更新 state 的 function。React 随后用新的 state 再运行组件，重新计算筛选结果，再更新需要变化的界面。清空搜索调用 setQuery("")，结果列表也会根据空搜索重新计算。

4. Props 连接父与子
父组件通过 props 传值或传 function。SearchBox 与 AgentList 都依赖搜索词时，把 query 放在它们共同的父组件，就能使用同一份来源，而不是各记一份不同的搜索词。

5. Re-render 不等于重置 state
组件再次运行时，React 通常保留同一组件身份下的 state。因此新的 props 到了，编辑框仍可能显示旧 draft。要追踪输入框实际绑定的值，不能只确认父组件传对了数据。`,
trace: `界面显示错了，沿着值去找原因

1. 先描述可复现的现象
给出 URL、操作步骤、预期和实际结果。例如 Atlas 的详情标题正确，但活动记录显示 Scout。让 coding agent 先调查，不急着修改。

2. 从数据来源往下追
检查 route 给页面的 ID，页面找到的记录，以及传给每个子组件的 props。要求指出具体文件、代码位置和观察到的值，而不只是概括文件用途。

3. 找第一个不一致的位置
如果页面拿到 Atlas 的 ID，却给 Activity 写死 Scout 的 ID，就在传值的位置修复。如果子组件收到的值正确，继续检查它用哪个值查数据、筛选或显示。

4. 区分传入值与编辑草稿
Modal 可能收到 Atlas 的资料，但输入框显示的是旧 draftName。UseState(agentName) 的初始值不会因为 props 改了就自动重新初始化。检查一次编辑从哪里开始、关闭后组件是否仍保留。

5. 用切换顺序验证
测试直接打开 Atlas，再测试 Scout → 关闭 → Atlas，也可加入第三个 agent。验证正确记录会跟着选择变化，同时当前编辑中的输入不会被意外清空。

与你的 coding agent 合作
要求它先提供数据路径和证据，再提出最小修复。修改后分别检查代码能否构建，以及原始场景和相关场景的实际行为。`
};

export function buildLearningPack(lessons){
 const groups=[['Understand the system',['web','repo','stack']],['Work with the code',['js','react','trace']],['Ship with a team',['git','ship']]];
 const intro=`# Merry Little Commits\n\nA gift to yourself: a designer’s guide to understanding code and collaborating with coding agents.\n\n这是一份可阅读、可交给新对话作为背景的 Markdown 学习包，不是自动执行的 skill，也不代表已经具备独立生产发布能力。\n\n## 如何使用\n\n- 忘记概念时，按下面三个主题查阅。\n- 开始一个新项目时，把这份文件作为学习背景，并补充项目 README、实际需求与约束。\n- 请 agent 用中文大白话解释，保留 function、state、props 等英文术语。先解释基础，再展示短代码；一行代码配一句解释。\n- 示例帮助理解，具体项目以真实代码、配置和运行证据为准。\n\n## 三个主题\n\n1. Understand the system：知道代码放在哪里，以及界面、API、后端如何合作。\n2. Work with the code：读懂短代码，追踪数据和交互，找到问题真正发生的位置。\n3. Ship with a team：通过 Git 和 PR 协作，把改动验证、部署并开放给用户。\n`;
 const chapters=groups.map(([title,ids])=>`# ${title}\n\n`+ids.map(id=>{
  const l=lessons.find(item=>item.id===id);
  return `## ${l.title}\n\n${learningContent[id]}\n\n### 再深入一点\n\n${l.deep}\n\n### 常见误区\n\n${l.trap}\n\n### 自测\n\n${l.question}\n\n${l.options.map((option,index)=>`${index+1}. ${option}`).join('\n')}\n\n**参考答案：${l.correct+1}. ${l.options[l.correct]}**\n\n${l.why}`;
 }).join('\n\n---\n\n')).join('\n\n');
 const practice=`# 和 coding agent 一起动手\n\n## 先调查，再修改\n\n提供页面 URL、复现步骤、预期与实际表现。要求 agent 先复现，报告真实输入、数据来源和第一个不一致的位置，提出最小修复方案。调查阶段不要修改代码。\n\n## 可复用提示词\n\n> On [URL], I did [steps]. I expected [behavior], but saw [actual result]. Reproduce without editing. Trace the relevant value from its source to the UI, show where it first diverges, and propose the smallest fix. After we agree, implement it and verify the original case and nearby cases. Run the project’s relevant checks, and distinguish tested behavior from assumptions.\n\n## 修改后验证\n\n- Build 和类型检查：确认相关代码可以构建，并检查实际存在的 scripts。\n- 行为验证：走原始复现步骤，检查正常、失败和邻近场景。\n- 搜索：大小写、空搜索、无匹配、清空、异常数据，以及数量与可见卡片一致。先确认搜索发生在浏览器还是后端。\n- Modal：直接打开 Atlas，再试 Scout → 关闭 → Atlas，检查 props 与本地 draft 是否一致。\n- 发布：确认环境、版本、账号、路径和 flag；上线后重新验证用户实际行为。\n\n## Branch、preview 与 playground\n\nBranch 隔离版本改动；preview 帮助查看某个版本运行的效果；小 playground 用于隔离和验证一个具体假设。Playground 的结果仍需回到真实应用验证，不能证明共享组件没有其他影响。\n\n## 重要边界\n\n- 浏览器已有的数据可能只是当前页面的 state，并不必然是 cache；memory 是存放方式，cache 是复用数据的用途。\n- 没有响应不能证明后端未保存。\n- TypeScript 不会自动验证运行时 API 数据。\n- .gitignore 主要影响未跟踪文件，不会让已跟踪文件自动退出版本控制。\n- 不要把包含密钥的 .env 放进提交；需要分享的配置应使用无秘密的示例。\n- 先根据产品期望决定范围，再选择 call site 或共享组件，不把一种修法当通用规则。\n`;
 return intro+'\n\n'+chapters+'\n\n'+practice+'\n';
}
