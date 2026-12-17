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
        "输出单价缺失，补齐后才能计算。",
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
select("#rating", (i) => {
  let n = i ? 20 : 13;
  $("#metric").innerHTML = n + " <small>/ 20 部</small>";
  $(".dots").innerHTML = Array.from(
    { length: 20 },
    (_, k) => '<i class="' + (k < n ? "ok" : "") + '"></i>',
  ).join("");
});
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
      "保留尾帧。先选新的起始画面，再用这对首尾帧重新生成视频。",
      "保留首帧。只重绘结束画面，选好版本后再生成这条镜头。",
      "两张画面都合适，直接沿用。只重试视频生成，其他镜头保持原样。",
    ][i]),
  1,
);
const stories = [
  [
    "价格为空，和价格为零是两回事",
    "平台聚合多家厂商的模型，同一个模型可以有多个上游渠道。我用平台模型 ID 对齐不同渠道的报价，再按计费项判断价格是否齐全。",
    "举个例子，输入 5 万、输出 1 万 Token，渠道只给了输入价。若允许继承，就取模型的基础输出价。两处都没填，则拦截调用。直接把空值当成零，账单上就会少一笔。",
    "实际核账还要区分按次和按 Token 计费，单独核对 5 分钟和 1 小时的缓存写入价。渠道价格映射 V1.1 覆盖 10 项验收场景。页面试算只展示输入和输出，价格为演示数据。",
  ],
  [
    "为什么还要重跑另外 13 部？",
    "单部剧本用 AI 评估约需 10 分钟。报告生成得快，团队还需要知道评分标准换了版本之后，同一部剧本的评级是否稳定。",
    "我建立了 15 维评分体系，给提示词做版本管理，用同一批北美英文剧本与竞品评级对照。只跑有分歧的 7 部，会漏掉新版本可能带来的其他偏差。",
    "同批 20 部剧本与竞品对照时，档位一致数从 13 部提高到 20 部。项目累计评估 300 多部剧本，这次对照只覆盖其中 20 部。新题材和新语种还需要单独验证。",
  ],
  [
    "从两张画面到一条能导出的镜头",
    "在分镜工作台中，我把模型选择、估价、素材版本和调用流水放在同一条创作流程里。重做之前，创作者需要知道上次选了哪个版本，接下来要重新生成什么。",
    "首尾帧可以单独重绘。视频任务失败时，还要检查已有素材能否继续用，避免用户为恢复一条任务重复操作。上面的三个选项演示了这套交互思路。",
    "我和研发验证了 Seedream 生成图片、Seedance 生成视频、最终导出 MP4 的完整流程，顺序导出 95 个短片段。这个数字记录的是导出验收，剪辑可用率需要另算。",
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
    ["Token 企业级 API 网关", "AI 剧本评估", "唯元剧创"][i],
    '<h2 id="title">' +
      title +
      "</h2>" +
      p.map((x) => "<p>" + x + "</p>").join(""),
  );
}
function resume() {
  openText(
    "个人简历",
    '<h2 id="title">李文浩　AI 产品经理</h2><a href="mailto:' +
      email +
      '">' +
      email +
      "</a>" +
      [...document.querySelectorAll("details")]
        .map(
          (d) =>
            "<h3>" +
            d.querySelector("summary").lastChild.textContent +
            "</h3>" +
            d.querySelector("span").textContent +
            d.querySelector("p").outerHTML,
        )
        .join("") +
      "<p><a class=cta id=resumePdf download href=Li-Wenhao-CV.pdf>下载公开版 PDF</a></p><h3>四川电影电视学院</h3><p>2021 至 2025 年　数字媒体艺术</p>",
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
    '<h2 id="title">海风工作室的调用量下降了</h2><h3>注册与激活</h3><p>技术团队注册后创建令牌，完成第一次模型调用。销售可以看到首次调用时间，确认接入是否顺利。</p><h3>付费与用量</h3><p>付费后，上周调用 1,000 次，本周 600 次，较上周减少 40%。工作台提醒销售跟进。</p><h3>下一步怎么问</h3><p>先确认项目是否进入收尾阶段，再问最近有没有遇到权限、费用或稳定性问题。仅凭调用量下降，还无法判断客户是否会流失。</p>',
  );
}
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
