const $ = (s) => document.querySelector(s),
  box = $("dialog[aria-labelledby]"),
  email = "liwenhaopr@proton.me";

function select(id, action, index = 0) {
  const buttons = [...$(id).querySelectorAll("button")];
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((c) => c.setAttribute("aria-pressed", c === b));
        action(i);
      }),
  );
  buttons[index].click();
}

/* ---------- 1. Token 平台：企业级网关三步试算 ---------- */
let actual = null,
  quote = 1;
const roleButtons = [...document.querySelectorAll("#roles button")];

function selectGatewayStep(i) {
  ["access", "ops", "finance"].forEach((name, n) => {
    $("#" + name).hidden = n !== i;
    roleButtons[n].setAttribute("aria-pressed", n === i);
  });
  if (i === 2) renderBill();
}
roleButtons.forEach((b, i) => (b.onclick = () => selectGatewayStep(i)));

function permitted() {
  return !$("#model").selectedIndex || !!$("#permit").selectedIndex;
}

function refresh() {
  const ok = permitted(),
    m = $("#model").selectedIndex;
  $("#allowed").textContent = ok
    ? "权限通过。预计输入 50,000、输出 10,000 Token。"
    : "当前令牌无权调用推理模型。请调整权限或改选对话模型。";
  $("#next").disabled = !ok;
  const price = [8, 10, null][quote],
    base = m ? 4 : 2;
  $("#inputUnit").textContent = base.toFixed(2);
  $("#inputCost").textContent = (base * 0.05).toFixed(2);
  $("#unit").textContent = price === null ? "缺价" : price.toFixed(2);
  $("#amount").textContent = price === null ? "—" : (price * 0.01).toFixed(2);
  $("#due").textContent = !ok
    ? "无权限"
    : price === null
      ? "拦截调用"
      : "¥ " + (base * 0.05 + price * 0.01).toFixed(2);
  $("#due").classList.toggle("error", !ok || price === null);
  $("#why").textContent = !ok
    ? "请先在开发页面调整权限。"
    : [
        "渠道已提供输入和输出单价。",
        "渠道缺少输出价，沿用模型基础输出价。",
        "输出单价缺失，触发缺价拦截，补齐后才能计算。",
      ][quote];
  $("#invoice").disabled = !ok || price === null;
  actual = null;
}

function renderBill() {
  $("#receipt").innerHTML =
    actual ||
    '<p>还没有调用记录。先确认模型权限和报价，完成一次模拟调用后再来查账。</p><button class="cta" onclick="selectGatewayStep(0)">开始试算</button>';
}

$("#invoice").onclick = () => {
  if (!permitted() || quote === 2) return;
  actual =
    "<p>客服助手 / " +
    $("#model").value +
    "</p>" +
    $(".prices").outerHTML.replace(/ id="[^"]+"/g, "") +
    '<div class="row total">本次费用<strong>' +
    $("#due").textContent +
    "</strong></div><p>" +
    $("#why").textContent +
    " 输入、输出分开计费，金额与试算一致。</p>";
  selectGatewayStep(2);
};

$("#model").onchange = $("#permit").onchange = refresh;
$("#next").onclick = () => selectGatewayStep(1);
select(
  "#billing",
  (i) => {
    quote = i;
    refresh();
  },
  1,
);
selectGatewayStep(0);

/* ---------- 2. Script-Forge：评级校准点阵 ---------- */
select("#rating", (i) => {
  let n = i ? 20 : 13;
  $("#metric").innerHTML = n + " <small>/ 20 部</small>";
  $(".dots").innerHTML = Array.from(
    { length: 20 },
    (_, k) => '<i class="' + (k < n ? "ok" : "") + '"></i>',
  ).join("");
});

/* ---------- 3. 唯元剧创：局部重绘与重试交互 ---------- */
$("#frames").innerHTML = ["重绘首帧", "重绘尾帧", "重试视频"]
  .map(
    (name, i) =>
      '<button><svg viewBox="0 0 110 82" aria-hidden="true"><rect width="110" height="82" fill="' +
      ["#cfdfeb", "#f4d5b6", "#d8c9bc"][i] +
      '"/><circle cx="' +
      (30 + 22 * i) +
      '" cy="' +
      (18 + i * 10) +
      '" r="12" fill="#fff5d8"/><path d="M0 54L32 27L47 39L74 24L110 54V82H0Z" fill="#7d9695"/><path d="M0 54Q26 40 54 58T110 42V82H0Z" fill="#425857"/><path d="M0 82Q82 48 110 65V82Z" fill="#1e333b"/><g transform="translate(' +
      (20 + i * 28) +
      ' 52)" fill="#142728"><circle r="3"/><path d="M-3 4L3 4L4 12H2V18H0L-1 12L-2 18H-4Z"/></g></svg>' +
      name +
      "</button>",
  )
  .join("");

select(
  "#frames",
  (i) =>
    ($("#scope").textContent = [
      "保留角色、场景与尾帧。先重绘新的起始画面，再用这对首尾帧重新生成视频，其他镜头不受影响。",
      "保留首帧与人物设定。只重绘出现畸变的结束画面，选定满意版本后再重新合成这条镜头。",
      "首尾画面都合适，直接沿用原素材版本。仅重试异步视频任务，网络中断时按原任务 ID 找回结果。",
    ][i]),
  1,
);

/* ---------- 4. 唯小元：企业客户接待 Agent 模拟交互 ---------- */
const agentCases = [
  {
    title: "官网常见问题直答",
    badge: "策略：审核知识直答",
    warn: false,
    route: "意图识别 → 知识库 #04 命中 → 公开合规校验",
    rule: "常见问题直接匹配人工审核过的 30 条业务问答，不依赖模型自由发挥；同时拦截内部定价、未发布能力与飞书原链。",
    messages: [
      { who: "user", text: "Token 平台怎么快速接入？支持哪些工具？" },
      {
        who: "bot",
        text: "注册后在控制台创建 API Key，按公开文档配置 Base URL 即可接入，兼容 OpenAI 协议，支持 Codex、Claude Code、Cherry Studio 等主流工具。我可以发你公开接入指南地址。",
      },
    ],
  },
  {
    title: "多轮对话上下文合并",
    badge: "策略：会话记忆续接",
    warn: false,
    route: "保留首轮主题「Token 平台」→ 合并企业规模与需求",
    rule: "设计会话级记忆规则：第二轮仅问「怎么收费」时，系统自动关联首轮主题并记录客户补充的 20 人团队规模，避免答非所问或要求客户重复背景。",
    messages: [
      { who: "user", text: "我们在看 Token 平台的统一接口。" },
      {
        who: "bot",
        text: "收到，平台提供统一大模型 API 与多模型权限分组。请问你们主要是研发自用，还是给业务线统一采购？",
      },
      { who: "user", text: "20 人研发团队统一用，大概怎么计费？" },
      {
        who: "bot",
        text: "按量计费为主，输入与输出 Token 分开计量，具体以模型广场公开标价为准。20 人团队如需对公发票或大客户授信，我可以为你登记商务对接。",
      },
    ],
  },
  {
    title: "中途改口取消未发旧答复",
    badge: "策略：取消旧草稿 · 切换新主题",
    warn: false,
    route: "检测新意图「唯元剧创」→ 中止上一条生成 → 单条合并输出",
    rule: "客户在 AI 尚未回复完上一条问题时改变意图，系统立即取消未发出的旧答复，仅针对最新意图回复一次，杜绝聊天窗口刷屏或答非所问。",
    messages: [
      { who: "user", text: "Token 平台的缓存计费规则能发我一下吗？" },
      {
        who: "sys",
        text: "系统监测到新消息进入，已取消上一条待发草稿（避免重复回复）",
      },
      { who: "user", text: "算了，先发我唯元剧创 Mac 版怎么安装吧。" },
      {
        who: "bot",
        text: "好的，已切换到唯元剧创。Mac 版目前支持 Apple 芯片公开内测，下载安装包后按首次配置向导填入 API Key 即可跑通分镜与视频生成。",
      },
    ],
  },
  {
    title: "高风险与商务场景转人工",
    badge: "策略：转人工 · 自动静默停答",
    warn: true,
    route: "命中红线词「重复扣款」→ 触发坐席提醒 → 会话进入人工静默",
    rule: "涉及重复扣款、账号争议或明确商务合作时立即转人工。人工接管后 Agent 自动进入静默停答状态，直至坐席结束接待才恢复自动响应。",
    messages: [
      { who: "user", text: "我刚充值好像被重复扣款了两笔，快帮我查一下！" },
      {
        who: "bot",
        text: "非常理解你的焦急，账务核查需要人工核对订单流水。已为你转接专属客服同学，请稍候，期间我不会再打扰你们的沟通。",
      },
      {
        who: "sys",
        text: "已推送坐席提醒 · 当前会话已开启人工静默停答（接管结束前 AI 不再自动回复）",
      },
    ],
  },
];

select(
  "#agentScenarios",
  (i) => {
    const c = agentCases[i];
    $("#agTitle").textContent = c.title;
    $("#agBadge").textContent = c.badge;
    $("#agBadge").classList.toggle("warn", c.warn);
    $("#agRoute").textContent = c.route;
    $("#agRule").textContent = c.rule;
    $("#agChat").innerHTML = c.messages
      .map(
        (m) =>
          '<div class="msg ' +
          m.who +
          '"><span>' +
          (m.who === "user" ? "客户" : m.who === "bot" ? "唯小元" : "状态") +
          "</span><p>" +
          m.text +
          "</p></div>",
      )
      .join("");
  },
  0,
);

/* ---------- 5. 深度案例弹窗 ---------- */
const stories = [
  [
    "价格为空，和价格为零是两回事",
    "企业接入多家模型供应商后，同一个模型往往挂接多个上游渠道。我以平台模型 ID 对齐不同渠道的采购报价与客户售价，并拆分输入、输出及 5 分钟 / 1 小时缓存写入价格项。",
    "在成本治理上，我重点处理三类高风险边界：一是不同渠道单位换算校验，二是基础价继承与价格同步后只读防误改，三是缺价拦截——两处都没填时必须拦断调用，把空值当成零会直接造成账单漏计与毛利倒挂。",
    "我用 Codex 搭出可交互计费原型，围绕按量、按次与缓存写入设计了 10 个模拟计费验收场景，沉淀上线前复核与上游对账 SOP。页面试算仅演示其中三种价格处理方式，不产生真实费用。",
  ],
  [
    "为什么还要重跑另外 13 部？",
    "原先编辑每天约审 5 部剧本，AI 初评将单部耗时压缩到约 10 分钟并支持批量分析。但报告跑得快还不够，业务负责人更关心：Prompt 改版后，评分标准是不是稳定可信？",
    "我选取 20 部北美英文剧本与竞品报告逐项对照，建立 15 维评分与证据规则，拆解原创性、叙事逻辑等维度的 Bad Case 偏差。每轮调优后都坚持全量重跑这 20 部，而不只跑有分歧的 7 部，防止修复局部偏差时把原本一致的 13 部改坏。",
    "最终同批样本评级一致数从 13/20（65%）提升至 20/20（100%）。同时我设计了 Prompt 版本启用规则：当历史样本不足时只输出调优建议、保留现用版本，避免系统根据少量样本自动改写评分规则。",
  ],
  [
    "Agent Harness 与 95 个短片段的连续验收",
    "在唯元剧创分镜工作台中，视频生成属于长耗时异步任务。早期方案里模型会反复轮询视频进度，既浪费上下文又容易超时；我参与 Agent Harness 改造，将其改为等待异步回调返回，并在网络中断界面报错时，通过原任务 ID 自动找回已生成片段，避免重复提交计费。",
    "在可控编辑层面，创作者改稿时不需要推倒重来：系统保留角色、场景与素材版本，支持单独重绘首帧、尾帧或重试单节点。",
    "我与 3 名研发完成了 Seedream 生图 → Seedance 图生视频 → MP4 导出的全链路实测，顺序生成并导出 95 个短片段，逐一校验文件解码并抽帧排查画风、动作与道具的跨镜头一致性问题，为后续迭代沉淀了完整的偏差案例库。",
  ],
  [
    "32 道模拟咨询评测与真实微信三轮实测",
    "做企业客户接待 Agent，最怕两件事：一是把未公开报价、内部文档链接胡乱说出去；二是客户情绪激动或已经转人工后，机器人还在后面不停插嘴。",
    "我首先收敛知识边界：以人工审核过的 30 条业务问答作为唯一公开知识源，并在编辑器与输出侧拦截内部关键词、敏感格式与未授权链接。随后定义四类明确动作——直接答复、转人工、忽略、停答，并设计会话级记忆与意图切换取消旧草稿机制。",
    "验收阶段，我构建了 32 道覆盖售后、扣款争议、多轮追问、错别字和商务合作的模拟咨询，逐题核对模型策略选择，32/32 全部符合预期；并在指定微信会话完成了三轮连续回复、人工转接提醒与接管后自动停答实测。",
  ],
];

function openText(topic, html) {
  $("#topic").textContent = topic;
  $("#text").innerHTML = html;
  box.showModal();
  box.scrollTop = 0;
}

function story(i) {
  let [title, ...p] = stories[i];
  openText(
    [
      "Token 平台 · 企业级 API 网关",
      "Script-Forge · 剧本评估与评测",
      "唯元剧创 · Agent Harness 与验收",
      "唯小元 · 企业客户接待 Agent",
    ][i],
    '<h2 id="title">' +
      title +
      "</h2>" +
      p.map((x) => "<p>" + x + "</p>").join(""),
  );
}

function resume() {
  openText(
    "个人简历（公开版）",
    '<h2 id="title">李文浩　AI 产品经理</h2>' +
      '<p class="resume-sub">企业级 AI 平台 / AI Agent / 多模态应用 · 深圳 · <a href="mailto:' +
      email +
      '">' +
      email +
      "</a></p>" +
      "<p><a class=cta id=resumePdf download href=Li-Wenhao-CV.pdf>下载公开版 PDF（已隐去手机号）</a></p>" +
      [...document.querySelectorAll("details")]
        .map(
          (d) =>
            "<h3>" +
            d.querySelector("summary").lastChild.textContent +
            "</h3><small>" +
            d.querySelector("span").textContent +
            "</small>" +
            d.querySelector("p").outerHTML,
        )
        .join("") +
      "<h3>四川电影电视学院</h3><p>2021 至 2025 年　数字媒体艺术（全日制本科）</p>",
  );
}

box.addEventListener("click", (e) => {
  const r = box.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    box.close();
});

async function copyMail(btn) {
  try {
    await navigator.clipboard.writeText(email);
    btn.lastElementChild.textContent = "已复制";
    setTimeout(() => (btn.lastElementChild.textContent = "复制邮箱"), 1800);
  } catch {
    prompt("复制邮箱", email);
  }
}

document.querySelectorAll('a[href^="https://"]').forEach((a) => {
  a.target = "_blank";
  a.rel = "noopener noreferrer";
});

/* ---------- 6. WorkBuddy 五项上架技能 ---------- */
const skills = [
  [
    "唯元智创｜AI 编程工具接入助手",
    "我在 Mac 上用 Codex。接入唯元智创前，要检查哪些设置？",
    "按工具和系统梳理连接配置，给出协议、模型和验证步骤。",
  ],
  [
    "唯元智创｜API 调用诊断助手",
    "请求返回 401。我已经删去密钥，帮我检查鉴权配置。",
    "根据脱敏后的请求与报错，逐项检查请求地址、认证方式和模型权限。",
  ],
  [
    "唯元剧创｜漫剧剧本评估",
    "评估这份授权剧本，指出前三集节奏拖慢的位置。",
    "生成结构化报告，给出情节证据、人物问题和修改建议。",
  ],
  [
    "WEIMETA Seedance｜Agent 视频生成",
    "用这幅竹林参考图生成一段短镜头，先列出参数。",
    "准备图生视频任务，提交后可查进度和下载成片。模型调用可能产生费用。",
  ],
  [
    "唯元智创｜本地音视频工具箱",
    "把访谈前 30 秒单独导出，每 5 秒抽一帧。",
    "在本机用 FFmpeg 裁剪视频并导出图片，源素材无需上传。",
  ],
];

select("#skilllist", (i) => {
  const [name, question, result] = skills[i];
  $("#skillbody").innerHTML =
    "<h3>" +
    name +
    "</h3><blockquote>" +
    question +
    "</blockquote><p>" +
    result +
    '</p><div class="links"><button class="cta">复制技能名</button><a href="https://www.workbuddy.cn/" target="_blank" rel="noopener">WorkBuddy 官网 ↗</a></div><small>使用示例。复制名称后可在 WorkBuddy 中搜索。</small>';
  $("#skillbody button").onclick = async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(name);
      b.textContent = "已复制";
    } catch {
      prompt("复制技能名", name);
    }
  };
});

/* ---------- 7. 教程与周报记录 ---------- */
function note(n) {
  const [title, ...paragraphs] = n
    ? [
        "一分钟周报的取舍",
        "2026 年 9 月 10 日，我为这期竖屏周报整理了官方发布页、旁白和画面。时长只有一分钟，压缩稿件时最容易丢掉的是消息来源。",
        "同一件事，有的细节得到当事方确认，有的只出现在调查者的记录里。我把两类说法拆开，删除缺乏支持的数字，避免用一句话把推测说成结论。",
        "之后分段配音、匹配来源画面，再检查字幕和音画节奏。发布后的反馈用来决定哪些工具值得再单独写一篇教程。",
      ]
    : [
        "用 CC Switch 管理 Codex 的模型连接",
        "我用 CC Switch 集中管理供应商配置，让 Codex 负责代码修改和测试。把二者分开，换供应商时就不需要反复手改配置文件。",
        "接入前，先核对模型支持的请求协议和当前账号的调用权限。聊天客户端能用的接口，在编程工具中还要单独验证。",
        "先用一个小项目测试基础问答，再让工具读取项目文件、补充一条测试并运行。分开验证，才能判断故障发生在连接、权限还是工具调用环节。",
      ];
  openText(
    n ? "AI 周报 · 制作记录" : "公众号教程 · 节选整理",
    '<h2 id="title">' +
      title +
      "</h2>" +
      paragraphs.map((p) => "<p>" + p + "</p>").join(""),
  );
}

function customer() {
  openText(
    "客户管理工作台 · 虚构示例",
    '<h2 id="title">海风工作室的调用量下降了</h2><h3>注册与激活</h3><p>技术团队注册后创建令牌，完成第一次模型调用。销售可以看到首次调用时间，确认接入是否顺利。</p><h3>付费与用量</h3><p>付费后，上周调用 1,000 次，本周 600 次，较上周减少 40%。工作台自动触发预警提醒销售跟进。</p><h3>下一步怎么问</h3><p>先确认项目是否进入收尾阶段，再问最近有没有遇到权限、费用或稳定性问题。仅凭调用量下降，还无法判断客户是否会流失。</p>',
  );
}

/* ---------- 8. 作品集看图灯箱 ---------- */
const imgs = [
    "media/portrait.jpg",
    "media/02.jpg",
    "media/03.jpg",
    "media/04.jpg",
    "media/05.svg",
    "media/06.jpg",
    "media/07.svg",
    "portfolio-08.jpg",
    "portfolio-09.jpg",
    "portfolio-10.jpg",
    "portfolio-11.jpg",
    "media/01-upload.jpg",
    "media/02-analysis-progress.jpg",
    "media/03-report.jpg",
  ],
  viewer = $("#viewer"),
  captions = [
    "个人介绍",
    "抖音运营",
    "视频号",
    "小红书",
    "账号管理",
    "运营数据",
    "运营工具",
    "Zero-G 首页",
    "Zero-G 热量",
    "Zero-G 训练",
    "Zero-G 恢复",
    "导入剧本",
    "八节点分析",
    "评估报告",
  ];

let at = 0,
  phase = 2;

select(
  "#phases",
  (i) => {
    phase = i;
    $("#sf img").src = imgs[11 + i];
    $("#sf img").alt = captions[11 + i];
  },
  2,
);

$(".strip").innerHTML = [0, 2, 5, 7]
  .map(
    (n) =>
      '<button aria-label="' +
      captions[n] +
      '" onclick="view(' +
      n +
      ')">' +
      (n === 7 ? [7, 8, 9] : [n])
        .map(
          (i) =>
            '<img loading="eager" alt="' +
            captions[i] +
            '" src="' +
            imgs[i] +
            '">',
        )
        .join("") +
      "</button>",
  )
  .join("");

function view(n) {
  at = n;
  const sf = n >= 11;
  $("#caption").textContent =
    (sf ? "剧本评估　" + (n - 10) + " / 3" : "历史作品　" + (n + 1) + " / 11") +
    "　" +
    captions[n];
  $("#large").src = imgs[n];
  $("#large").alt = captions[n];
  $("#large").classList.remove("zoom");
  $("#orig").href = imgs[n];
  if (!viewer.open) viewer.showModal();
}

function turn(d) {
  view(at >= 11 ? 11 + ((at - 11 + d + 3) % 3) : (at + d + 11) % 11);
}

viewer.onkeydown = (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    turn(e.key === "ArrowRight" ? 1 : -1);
  }
};

$("#large").onclick = (e) => e.target.classList.toggle("zoom");

let startX;
viewer.ontouchstart = (e) => (startX = e.touches[0].clientX);
viewer.ontouchend = (e) => {
  let delta = e.changedTouches[0].clientX - startX;
  if (!$("#large").classList.contains("zoom") && Math.abs(delta) > 58)
    turn(delta < 0 ? 1 : -1);
};
