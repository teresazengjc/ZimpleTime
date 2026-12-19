# 反馈表单与隐私政策：上线前要做的设置

扩展的「?」反馈按钮会在新标签页打开一个 **Google 表单**，并通过网址预填内容。
扩展本身不发送任何数据，也不需要任何权限。隐私政策挂在 **Google Sites** 上（仓库是私有的，用不了 GitHub Pages）。

下面两件事需要在你自己的 Google 账号里完成，大约 15 分钟。

---

## 一、创建 Google 表单

1. 打开 <https://forms.new>（会用当前登录的 Google 账号新建表单）。
2. 表单标题：`ZimpleTime Feedback`；说明可写：`Thanks for helping improve ZimpleTime! / 感谢你的反馈！`
3. 按顺序添加下面 6 个问题。**选项文字必须和下表完全一致**（英文、大小写、空格、斜杠），否则预填不上。

| # | 问题标题 | 题型 | 选项 / 说明 | 必填 |
|---|---|---|---|---|
| 1 | Feature / 板块 | 单选 (Multiple choice) | `Current times`、`Adding / removing cities`、`Table view`、`Timeline view`、`Recommended times`、`Custom time slots`、`Language`、`Other` | 是 |
| 2 | Type / 类型 | 单选 | `Problem`、`Suggestion`、`Other` | 是 |
| 3 | Description / 描述 | 段落 (Paragraph) | | 是 |
| 4 | Email (optional) / 邮箱（选填） | 简答 (Short answer) | 希望收到回复再填。可在「回答验证」里选「文字 → 电子邮件地址」 | **否** |
| 5 | Version / 版本 | 简答 | 自动填写，用户不用改 | 否 |
| 6 | Language / 界面语言 | 简答 | 自动填写，用户不用改 | 否 |

4. 打开 **设置 (Settings) → 回复 (Responses)**，确认：
   - 「收集电子邮件地址」= **不收集 (Do not collect)**
   - 「限制为每人只能回复 1 次」= **关闭**（开着会强制用户登录 Google）
   这两项和隐私政策里的承诺对应，请不要打开。
5. 右上角点 **发送 (Send)** 旁的「⋮」→ **获取预填链接 (Get pre-filled link)**。
   在每一题随便填一个值（单选随便选一个，文字题写 `x`），点 **获取链接 → 复制链接**。
   得到的链接形如：
   ```
   https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.111=Table+view&entry.222=Problem&entry.333=x&entry.444=x&entry.555=x&entry.666=x
   ```
6. 把这个链接发给 Claude，或者自己改 `extension/popup.js` 顶部：
   - `FEEDBACK_FORM_URL` = `?` 前面那段（`https://docs.google.com/forms/d/e/1FAIpQL.../viewform`）
   - `FORM_ENTRIES` 里依次填 `entry.111`（板块）、`entry.222`（类型）、`entry.333`（描述）、版本、语言对应的 `entry.数字`。
     邮箱那题不用填进代码，用户自己选填。
7. （可选）在表单的「回复」标签里点 **关联到表格 (Link to Sheets)**，反馈会自动进一张 Google 表格。

## 二、用 Google Sites 发布隐私政策

1. 打开 <https://sites.google.com/new>，新建空白网站，网站名 `ZimpleTime`，页面标题 `Privacy Policy`。
2. 在浏览器里打开 [`docs/privacy/google-sites.html`](privacy/google-sites.html)（粘贴专用版，中英双语，表格已改成列表）。
3. 从 **ZimpleTime Privacy Policy** 标题开始，选中到页尾，复制；在 Sites 里点 **插入 → 文本框**，粘贴。
   标题、粗体、列表和链接都会保留。
4. 在 Sites 里把两处占位替换掉：
   - 「ZimpleTime feedback form / 反馈表单」链接 → 第一步得到的 `viewform` 网址
   - `CONTACT_EMAIL` → 你的联系邮箱（文字和 `mailto:` 链接都要改）
5. 右上角 **发布 (Publish)**，网址例如 `https://sites.google.com/view/zimpletime-privacy`；
   「谁可以查看」选 **公开 (Public)**。用无痕窗口打开确认不用登录也能看到。
6. 把这个网址填到 Chrome 应用商店后台的 **Privacy policy URL**。

> 备选：如果粘贴后格式不满意，可以在 Sites 里用 **插入 → 嵌入 → 嵌入代码**，直接粘贴 [`docs/privacy/privacy-policy.html`](privacy/privacy-policy.html) 的全部源码（记得先替换占位），再把嵌入框拉高。缺点是内容在 iframe 里，搜索引擎和审核人员看到的是嵌入框。

[`docs/privacy/privacy-policy.html`](privacy/privacy-policy.html) 是带样式的完整版本，内容与粘贴版相同，作为源文件保留。

## 三、商店后台顺带要改的地方

- **支持网址 Support URL**：之前填的是 Tally 链接，改成 Google 表单的 `viewform` 网址，或者 Google Sites 网址。
