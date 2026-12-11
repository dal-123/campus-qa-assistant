/* ============================================================
 * 校园小智 · 面向大一新生的校园事务智能问答助手
 * 核心逻辑：知识库检索问答（本地模式） + 大模型 API 问答（API 模式）
 * ============================================================ */

/* ---------- 1. 校园事务知识库（本地模式的数据基础） ---------- */
const KB = [
  {
    cat: "选课与教务",
    q: "选课什么时候开始？",
    kws: ["选课", "选课时间", "什么时候选课", " beginning", "教务"],
    a: "每学期选课一般安排在开学前 1—2 周，具体时间以教务系统（jwxt.学校域名）发布的《选课通知》为准。选课分预选、正选、补退选三个阶段，务必在补退选结束前确认课表，逾期无法改选。建议提前在教务系统查看培养方案，排好优先级。"
  },
  {
    cat: "选课与教务",
    q: "选课冲突了怎么办？",
    kws: ["冲突", "选课冲突", "时间冲突", "重课"],
    a: "选课时间冲突时，优先保证专业必修课，再选通识选修课。可尝试：① 换同一门课的其他班次；② 用教务系统的「退选」后再选；③ 若确属培养方案排课冲突，携带课表到学院教务办公室申请人工协调。不要 simultaneously 选两门时间重叠的课程，否则成绩无效。"
  },
  {
    cat: "选课与教务",
    q: "如何查询成绩和学分？",
    kws: ["成绩", "查成绩", "学分", "绩点", "gpa"],
    a: "登录教务系统 →「信息查询」→「成绩查询」即可查看各学期成绩、学分与绩点。如对成绩有异议，请在成绩公布后一周内向开课学院提出复核申请。毕业所需学分请对照本专业培养方案逐项核对。"
  },
  {
    cat: "宿舍生活",
    q: "宿舍用电有什么规定？",
    kws: ["宿舍", "用电", "电费", "违规电器", "断电", "热水"],
    a: "宿舍实行智能限电管理：禁止使用电煮锅、电饭煲、电吹风（大功率）、电热毯等违规电器，违者没收并通报。电费通过「校园一卡通」App 或宿舍楼下自助机充值。每晚按学校作息时间断电（一般为 23:00—次日 6:00），考试周会适当延长。"
  },
  {
    cat: "宿舍生活",
    q: "宿舍漏水/设施坏了怎么报修？",
    kws: ["报修", "漏水", "维修", "空调坏了", "门锁", "设施"],
    a: "可通过学校「后勤服务」微信公众号或校园 App 的「报修」模块提交，填写楼栋、房间号、问题类型并上传照片。紧急水电故障可拨打后勤 24 小时服务电话。一般报修 1—2 个工作日内处理，紧急故障 30 分钟内响应。"
  },
  {
    cat: "宿舍生活",
    q: "可以调换宿舍吗？",
    kws: ["调宿", "换宿舍", "调换宿舍", "搬宿舍"],
    a: "因特殊原因（如身体、专业调整）确需调换宿舍的，需本人提交书面申请，经辅导员和所在学院签署意见后，到宿管中心审批。原则上开学两周内集中办理，中途一般不受理，空床位优先调剂。"
  },
  {
    cat: "食堂与一卡通",
    q: "校园一卡通怎么充值？",
    kws: ["一卡通", "充值", "饭卡", "校园卡", "圈存"],
    a: "校园卡可通过三种方式充值：①「校园一卡通」App/微信公众号在线充值（推荐，支持微信、支付宝）；② 食堂门口自助圈存机用银行卡转账；③ 一卡通服务中心现金充值。在线充值后需在圈存机或消费机上「领款」才能到账。"
  },
  {
    cat: "食堂与一卡通",
    q: "一卡通丢失了怎么办？",
    kws: ["丢卡", "挂失", "补办", "一卡通丢失", "饭卡丢了"],
    a: "发现丢失后立即通过「校园一卡通」App 或微信公众号挂失（也可在圈存机挂失），防止余额被冒用。挂失后可到一卡通服务中心补办，需携带学生证并缴纳工本费，一般立等可取，原卡余额自动转入新卡。"
  },
  {
    cat: "图书馆",
    q: "图书馆怎么借书？借期多久？",
    kws: ["图书馆", "借书", "借阅", "借期", "还书", "续借"],
    a: "凭校园卡在图书馆借阅台或自助借还机借书。本科生一般可借 10 册，借期 30 天，可续借 1 次（15 天）。逾期按每天每册 0.1 元收取滞纳金，且暂停借书权限。教材参考书多为「馆内阅览」，不外借。"
  },
  {
    cat: "图书馆",
    q: "如何进入图书馆电子资源？",
    kws: ["电子资源", "知网", "数据库", "论文", "文献", "校外访问"],
    a: "在校内直接访问图书馆官网「电子资源」栏目即可使用知网、万方、维普等数据库。校外可通过学校 VPN 或「机构账号」登录访问。新生建议参加图书馆组织的「信息素养」培训，学会检索与下载文献。"
  },
  {
    cat: "奖助学金",
    q: "助学金怎么申请？需要什么材料？",
    kws: ["助学金", "申请", "困难认定", "材料", "资助", "贫困"],
    a: "家庭经济困难学生资助流程：① 开学后在学工系统提交《家庭经济困难学生认定申请表》；② 学院认定小组审核并确定困难等级；③ 按等级评定国家助学金（一般为每学年 2000—4000 元，分两学期发放）。通常需要如实填写家庭情况，无需开具证明，但需签署诚信承诺。"
  },
  {
    cat: "奖助学金",
    q: "奖学金有哪些？评选标准是什么？",
    kws: ["奖学金", "评选", "国家奖学金", "励志", "标准"],
    a: "主要有国家奖学金（8000 元/年）、国家励志奖学金（5000 元/年）、校级奖学金及单项奖学金。评选综合学业成绩、综合素质测评和品行表现，通常要求成绩排名在前一定比例且无挂科。具体名额与条件以当年《学生手册》和学院通知为准。"
  },
  {
    cat: "校园服务",
    q: "怎么请假？请假流程是什么？",
    kws: ["请假", "事假", "病假", "销假", "考勤"],
    a: "请假 3 天以内由辅导员审批，3 天以上需学院审批，超过一周报学工部备案。在学工系统或「今日校园」App 提交请假申请，写明事由、起止时间并附证明（病假需医院证明）。返校后及时销假，未销假按旷课处理。"
  },
  {
    cat: "校园服务",
    q: "快递点在哪里？怎么寄件？",
    kws: ["快递", "寄件", "取件", "菜鸟", "驿站", "邮局"],
    a: "校园快递集中在生活区「菜鸟驿站」和各区快递柜，凭取件码取件。寄件可在驿站窗口下单，或使用小程序预约上门取件。大件行李建议用京东/顺丰，注意填写准确宿舍楼栋和手机号。"
  },
  {
    cat: "校园服务",
    q: "校医院怎么看病？需要转诊吗？",
    kws: ["校医院", "看病", "转诊", "医保", "报销", "生病"],
    a: "常见小病可到校医院就诊，持校园卡挂号，费用按学生医保政策报销。校医院无法处理的重症会开具转诊单，凭转诊单到指定医院就医方可报销。紧急情况请直接拨打 120 并通知辅导员。医保报销材料交至校医院医保办。"
  },
  {
    cat: "校园服务",
    q: "校园网怎么连接？",
    kws: ["校园网", "wifi", "上网", "网络", "宽带"],
    a: "在校内搜索校园 WiFi（如「School-WiFi」），用学号和统一身份认证密码登录即可。部分区域需先在网络中心开通账号。宿舍宽带可到网络中心或官网申请办理。遇到无法认证可清除浏览器缓存或联系网络中心。"
  }
];

const CATEGORIES = [
  { name: "全部问题", emoji: "📚", key: "all" },
  { name: "选课与教务", emoji: "📝", key: "选课与教务" },
  { name: "宿舍生活", emoji: "🛏️", key: "宿舍生活" },
  { name: "食堂与一卡通", emoji: "🍚", key: "食堂与一卡通" },
  { name: "图书馆", emoji: "📖", key: "图书馆" },
  { name: "奖助学金", emoji: "🎓", key: "奖助学金" },
  { name: "校园服务", emoji: "🏫", key: "校园服务" }
];

const HOT_QUESTIONS = [
  "选课什么时候开始？",
  "一卡通丢失了怎么办？",
  "助学金怎么申请？需要什么材料？",
  "宿舍用电有什么规定？",
  "怎么请假？请假流程是什么？"
];

/* ---------- 2. 大模型系统提示词（第一版，见 docs/prompts.md） ---------- */
const SYSTEM_PROMPT = `你是"校园小智"，一所大学面向大一新生的校园事务智能问答助手。
你的职责是帮助新生解决选课、宿舍、食堂、图书馆、奖助学金、请假、校园卡等校园事务问题。

回答规则：
1. 优先依据下方提供的【校园知识库】内容作答；知识库没有的信息，明确说明"建议咨询辅导员或相应部门"，不要编造具体时间、金额、电话。
2. 回答简洁清晰，分点说明，语气亲切，像耐心的学长学姐。
3. 涉及办理流程时，给出可操作的步骤。
4. 结尾提醒：具体规定以学校当年官方通知为准。
5. 不要回答与校园事务无关的问题，礼貌引导回校园主题。

【校园知识库】
{{KNOWLEDGE}}`;

/* ---------- 3. 状态 ---------- */
const state = {
  mode: "local",          // local | api
  activeCat: "all",
  settings: {
    apiBase: "https://api.deepseek.com/v1/chat/completions",
    apiKey: "",
    apiModel: "deepseek-chat",
    sendContext: true
  }
};

/* ---------- 4. DOM ---------- */
const $ = (id) => document.getElementById(id);
const chatMessages = $("chatMessages");

/* ---------- 5. 初始化渲染 ---------- */
function renderCategories() {
  $("categoryList").innerHTML = CATEGORIES.map(c => {
    const count = c.key === "all" ? KB.length : KB.filter(i => i.cat === c.key).length;
    return `<button class="category-item ${c.key === state.activeCat ? 'active' : ''}" data-cat="${c.key}">
      <span class="emoji">${c.emoji}</span><span>${c.name}</span><span class="count">${count}</span>
    </button>`;
  }).join("");
  document.querySelectorAll(".category-item").forEach(el => {
    el.addEventListener("click", () => {
      state.activeCat = el.dataset.cat;
      renderCategories();
      filterByCategory();
    });
  });
}

function renderHot() {
  $("hotList").innerHTML = HOT_QUESTIONS.map((q, i) =>
    `<div class="hot-item" data-q="${q}"><span class="num">${i + 1}</span><span>${q}</span></div>`
  ).join("");
  document.querySelectorAll(".hot-item").forEach(el => {
    el.addEventListener("click", () => sendQuestion(el.dataset.q));
  });
}

function renderTips() {
  $("welcomeTips").innerHTML = HOT_QUESTIONS.slice(0, 4).map(q =>
    `<button class="tip-chip" data-q="${q}">${q}</button>`
  ).join("");
  document.querySelectorAll(".tip-chip").forEach(el => {
    el.addEventListener("click", () => sendQuestion(el.dataset.q));
  });
}

function filterByCategory() {
  const welcome = $("welcome");
  // 对话开始后欢迎页已隐藏，此时点击分类不强制把它显示回来
  const hasConversation = chatMessages.querySelector(".msg") !== null;
  const tipsBox = $("welcomeTips");
  if (state.activeCat === "all") {
    tipsBox.innerHTML = HOT_QUESTIONS.slice(0, 4).map(q =>
      `<button class="tip-chip" data-q="${q}">${q}</button>`
    ).join("");
  } else {
    const items = KB.filter(i => i.cat === state.activeCat);
    tipsBox.innerHTML = items.map(i =>
      `<button class="tip-chip" data-q="${i.q}">${i.q}</button>`
    ).join("");
  }
  tipsBox.querySelectorAll(".tip-chip").forEach(el => {
    el.addEventListener("click", () => sendQuestion(el.dataset.q));
  });
  if (!hasConversation) welcome.style.display = "block";
}

/* ---------- 6. 本地知识库检索匹配 ---------- */
function normalizeText(s) {
  return s.toLowerCase().replace(/[？?。，,！!、\s]/g, "");
}
function bigrams(s) {
  const out = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}
function localSearch(question) {
  const q = normalizeText(question);
  const qBigrams = bigrams(q);
  const qChars = [...new Set(q)];
  let best = null, bestScore = 0;
  KB.forEach(item => {
    let score = 0;
    // 关键词命中：长词权重更高，避免通用短词主导
    item.kws.forEach(kw => {
      const k = normalizeText(kw);
      if (k && q.includes(k)) score += k.length >= 3 ? 3.6 : 2.4;
    });
    // 标准问法的字符重合度（去重后按字计）
    const std = normalizeText(item.q);
    qChars.forEach(ch => { if (std.includes(ch)) score += 1.2; });
    // 二元组相似度：对"丢了/丢失""调/调换"等表述差异更敏感
    const stdBigrams = bigrams(std);
    qBigrams.forEach(bg => { if (stdBigrams.includes(bg)) score += 2; });
    if (score > bestScore) { bestScore = score; best = item; }
  });
  // 阈值 8：过滤仅靠"怎么/什么"等通用词凑分的误匹配
  return bestScore >= 8 ? best : null;
}

function recommendQuestions(item) {
  const same = KB.filter(i => i.cat === item.cat && i.q !== item.q).slice(0, 2);
  return same.map(i => i.q);
}

/* ---------- 7. 消息渲染 ---------- */
function addMessage(role, text, extra = {}) {
  const welcome = $("welcome");
  if (welcome) welcome.style.display = "none";
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  const name = role === "user" ? "我" : "校园小智";
  const avatar = role === "user" ? "我" : "智";
  let html = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-body">
      <div class="msg-name">${name}</div>
      <div class="bubble">${escapeHtml(text)}`;
  if (extra.srcTag) html += `<br><span class="src-tag">${extra.srcTag}</span>`;
  if (extra.recs && extra.recs.length) {
    html += `<div style="margin-top:12px;font-size:12px;color:#6b7280">你还可以问：</div>`;
    extra.recs.forEach(r => { html += `<button class="tip-chip" style="margin:6px 6px 0 0" data-q="${r}">${r}</button>`; });
  }
  html += `</div>`;
  if (role === "bot" && extra.id) {
    html += `<div class="msg-actions">
      <button class="act-btn" data-vote="up" data-id="${extra.id}">👍 有帮助</button>
      <button class="act-btn" data-vote="down" data-id="${extra.id}">👎 没帮助</button>
      <button class="act-btn" data-copy="1">📋 复制</button>
    </div>`;
  }
  html += `</div>`;
  div.innerHTML = html;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  // 绑定推荐问题点击
  div.querySelectorAll(".tip-chip").forEach(el => {
    el.addEventListener("click", () => sendQuestion(el.dataset.q));
  });
  // 绑定反馈
  div.querySelectorAll(".act-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.copy) {
        navigator.clipboard?.writeText(text);
        btn.textContent = "✅ 已复制";
        return;
      }
      div.querySelectorAll(".act-btn[data-vote]").forEach(b => b.classList.remove("voted"));
      btn.classList.add("voted");
      logFeedback(btn.dataset.id, btn.dataset.vote, text);
    });
  });
  return div;
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* ---------- 8. 发送与回答 ---------- */
async function sendQuestion(question) {
  question = (question || "").trim();
  if (!question) return;
  const input = $("questionInput");
  input.value = "";
  autoResize();
  addMessage("user", question);

  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.innerHTML = `<div class="msg-avatar">智</div><div class="msg-body"><div class="msg-name">校园小智</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>`;
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    let answer, srcTag = "", recs = [];
    if (state.mode === "local") {
      await new Promise(r => setTimeout(r, 450)); // 模拟思考，体验更自然
      const item = localSearch(question);
      if (item) {
        answer = item.a;
        srcTag = `本地知识库 · ${item.cat}`;
        recs = recommendQuestions(item);
      } else {
        answer = "这个问题我暂时没找到对应的校园事务信息。你可以换个说法，或者直接咨询辅导员、学院教务办公室，他们会给你准确答复。\n\n比如你可以问我：选课时间、宿舍报修、一卡通充值、助学金申请、请假流程等。";
        srcTag = "未匹配到知识库条目";
      }
    } else {
      answer = await callLLM(question);
      srcTag = `大模型 API · ${state.settings.apiModel}`;
    }
    typing.remove();
    const id = "a" + Date.now();
    addMessage("bot", answer, { srcTag, recs, id });
  } catch (err) {
    typing.remove();
    addMessage("bot", "调用大模型时出现错误：" + err.message + "\n\n请检查 API 地址、密钥和模型名称是否正确，或切换回「本地知识库」模式。", { srcTag: "API 错误" });
  }
}

async function callLLM(question) {
  const s = state.settings;
  if (!s.apiKey) throw new Error("尚未填写 API Key，请点击右上角设置");
  let sys = SYSTEM_PROMPT;
  if (s.sendContext) {
    const knowledge = KB.map((i, idx) => `${idx + 1}. 【${i.cat}】问：${i.q} 答：${i.a}`).join("\n");
    sys = sys.replace("{{KNOWLEDGE}}", knowledge);
  } else {
    sys = sys.replace("{{KNOWLEDGE}}", "（本次未提供知识库，请根据通用校园常识谨慎回答，不确定处引导咨询辅导员。）");
  }
  const resp = await fetch(s.apiBase, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.apiKey },
    body: JSON.stringify({
      model: s.apiModel,
      messages: [
        { role: "system", content: sys },
        { role: "user", content: question }
      ],
      temperature: 0.3,
      stream: false
    })
  });
  if (!resp.ok) throw new Error("HTTP " + resp.status + " " + (await resp.text()).slice(0, 120));
  const data = await resp.json();
  return data.choices?.[0]?.message?.content || "（模型未返回内容）";
}

/* ---------- 9. 反馈记录（持久化到本地，供测试评估统计） ---------- */
function logFeedback(id, vote, text) {
  try {
    const logs = JSON.parse(localStorage.getItem("campusqa_feedback") || "[]");
    logs.push({ id, vote, time: Date.now(), text: text.slice(0, 60) });
    localStorage.setItem("campusqa_feedback", JSON.stringify(logs));
  } catch (e) {}
}

/* ---------- 10. 事件绑定 ---------- */
function autoResize() {
  const ta = $("questionInput");
  ta.style.height = "auto";
  ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
}

$("questionInput").addEventListener("input", autoResize);
$("questionInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendQuestion($("questionInput").value); }
});
$("sendBtn").addEventListener("click", () => sendQuestion($("questionInput").value));

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.mode = btn.dataset.mode;
    const dot = $("statusDot");
    if (state.mode === "api") {
      dot.classList.add("api");
      $("statusText").textContent = state.settings.apiKey ? "大模型 API · 已配置" : "大模型 API · 待配置密钥";
    } else {
      dot.classList.remove("api");
      $("statusText").textContent = "本地知识库 · 已就绪";
    }
  });
});

$("settingsBtn").addEventListener("click", () => {
  $("apiBase").value = state.settings.apiBase;
  $("apiKey").value = state.settings.apiKey;
  $("apiModel").value = state.settings.apiModel;
  $("sendContext").checked = state.settings.sendContext;
  $("settingsModal").hidden = false;
});
$("closeSettings").addEventListener("click", () => $("settingsModal").hidden = true);
$("cancelSettings").addEventListener("click", () => $("settingsModal").hidden = true);
$("saveSettings").addEventListener("click", () => {
  state.settings.apiBase = $("apiBase").value.trim();
  state.settings.apiKey = $("apiKey").value.trim();
  state.settings.apiModel = $("apiModel").value.trim();
  state.settings.sendContext = $("sendContext").checked;
  try { localStorage.setItem("campusqa_settings", JSON.stringify(state.settings)); } catch (e) {}
  $("settingsModal").hidden = true;
  $("statusText").textContent = state.settings.apiKey ? "大模型 API · 已配置" : "大模型 API · 待配置密钥";
});
$("settingsModal").addEventListener("click", (e) => {
  if (e.target === $("settingsModal")) $("settingsModal").hidden = true;
});

/* ---------- 11. 启动 ---------- */
(function init() {
  try {
    const saved = JSON.parse(localStorage.getItem("campusqa_settings"));
    if (saved) Object.assign(state.settings, saved);
  } catch (e) {}
  renderCategories();
  renderHot();
  renderTips();
})();
