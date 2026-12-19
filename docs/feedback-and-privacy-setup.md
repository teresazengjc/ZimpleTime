# 反馈（Formspree）与隐私政策：上线前要做的设置

扩展的「?」反馈面板里，用户选好板块和类型、写下描述（邮箱选填）后点 **Send feedback / 发送反馈**，
扩展会直接向你的 **Formspree** 表单 POST 一次，用户留在扩展里，看到“已发送”或“发送失败”的提示，不会跳转网页。
隐私政策仍挂在 **Google Sites** 上（仓库是私有的，用不了 GitHub Pages）。

上线需要的两个值（2026-12-19 已填好）：

| 值 | 填在哪里 |
|---|---|
| Formspree 表单地址：`https://formspree.io/f/xyejdrkl` | `extension/popup.js` 顶部的 `FEEDBACK_FORMSPREE_URL` |
| 联系邮箱：`studio@zimpleplus.com` | 隐私政策 Contact 一节（中英文各一处） |
| （Formspree 收件邮箱仍是 zimpleplus.art@gmail.com，只有开发者看得到，不对外显示） | Formspree 账号设置 |

---

## 一、创建 Formspree 表单（约 5 分钟）

1. 打开 <https://formspree.io>，注册并验证邮箱（反馈会转发到这个邮箱）。
2. 点 **New form / + Add new**，名称写 `ZimpleTime Feedback`，接收邮箱选你刚验证的邮箱。
3. 复制表单的 **Endpoint**，形如 `https://formspree.io/f/abcdwxyz`。
4. 把这个地址发给 Claude，或者自己把 `extension/popup.js` 顶部的
   `const FEEDBACK_FORMSPREE_URL = 'REPLACE_WITH_FORMSPREE_ENDPOINT';` 改成它。
   没填之前，点发送会提示“当前版本尚未配置反馈功能”，不会发出任何请求。
5. 不需要在 Formspree 里预先建字段。每条反馈会带这些字段：

   | 字段 | 内容 |
   |---|---|
   | `feature` | 板块（固定用英文，如 `Table view`） |
   | `type` | `Problem` / `Suggestion` / `Other` |
   | `description` | 用户写的描述 |
   | `email` | 用户选填的邮箱；填了的话 Formspree 会把它设为回复地址，直接回邮件即可 |
   | `version` | 扩展版本 |
   | `lang` | 界面语言（`en`、`zh-CN` 或导入的语言包代码） |
   | `_subject` | 邮件标题：`ZimpleTime feedback: <板块> / <类型>` |

6. 建好后装上扩展发一条测试反馈，确认邮箱能收到。如果扩展提示发送失败：
   - 在表单的 **Settings** 里确认 reCAPTCHA / 验证码是关闭的（扩展是直接 POST，没法显示验证码）；
   - 不要开启 “Allowed domains / 限制来源域名”，扩展的来源是 `chrome-extension://…`，不是网站域名。
7. Formspree 免费版每月的提交数有上限，超出后会发送失败；反馈多了再考虑升级。

### 扩展这边做了什么

- `manifest.json` 加了 `"host_permissions": ["https://formspree.io/*"]`，保证弹窗里的请求不受跨域限制。
  安装或更新时 Chrome 会提示“读取和更改您在 formspree.io 上的数据”。
- 同时加了 `content_security_policy`，把 `connect-src` 限定为 `https://formspree.io`，扩展无法向其他任何地址发请求。
- 请求不带 Cookie 和 Referer，15 秒超时。发送成功后本地草稿（含邮箱）删除；失败时保留草稿，可以重试或复制内容。

## 二、用 Google Sites 发布隐私政策

1. 打开 <https://sites.google.com/new>，新建空白网站，网站名 `ZimpleTime`，页面标题 `Privacy Policy`。
2. 在浏览器里打开 [`docs/privacy/google-sites.html`](privacy/google-sites.html)（粘贴专用版，中英双语，表格已改成列表）。
3. 从 **ZimpleTime Privacy Policy** 标题开始，选中到页尾，复制；在 Sites 里点 **插入 → 文本框**，粘贴。
   标题、粗体、列表和链接都会保留。
4. 联系邮箱已经是 `studio@zimpleplus.com`，粘贴后检查一下 `mailto:` 链接还在。
5. 右上角 **发布 (Publish)**，网址例如 `https://sites.google.com/view/zimpletime-privacy`；
   「谁可以查看」选 **公开 (Public)**。用无痕窗口打开确认不用登录也能看到。
6. 把这个网址填到 Chrome 应用商店后台的 **Privacy policy URL**。

> 备选：如果粘贴后格式不满意，可以在 Sites 里用 **插入 → 嵌入 → 嵌入代码**，直接粘贴 [`docs/privacy/privacy-policy.html`](privacy/privacy-policy.html) 的全部源码（记得先替换占位），再把嵌入框拉高。缺点是内容在 iframe 里，搜索引擎和审核人员看到的是嵌入框。

[`docs/privacy/privacy-policy.html`](privacy/privacy-policy.html) 是带样式的完整版本，内容与粘贴版相同，作为源文件保留。

## 三、商店后台要跟着改的地方

扩展现在会把用户主动提交的反馈发到 Formspree，商店后台的填写要和这一点一致：

- **权限说明 (Permission justification) → Host permission**：
  ```
  formspree.io is used only to deliver feedback the user writes and sends from the extension's "Help & feedback" panel. The request is sent only when the user presses "Send feedback". The extension does not read or change any web page.
  ```
- **数据使用 (Data usage)**：勾选 **Personally identifiable information**（选填的邮箱）和 **Personal communications**（反馈内容），其余不勾选；三项承诺照常全部勾选。
- **支持网址 (Support URL)**：改成 Google Sites 隐私政策页的网址（或你的联系页）。不再使用 Google 表单链接。
