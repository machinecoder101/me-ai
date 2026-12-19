(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const state = {
    route: "discover",
    bookingStep: 1,
    studioStep: 1,
    date: "12月21日",
    time: "14:30",
    chatBusy: false,
    providerId: "yining",
    providerReturn: "discover",
    serviceIndex: 0,
    selectedPayment: "Visa •••• 4242",
    meMode: "owner",
    agentContext: "provider",
    plazaFilters: new Set(),
    plazaTopic: "",
  };

  const routes = new Set(["discover", "plaza", "me", "provider", "service"]);

  function currentRoute() {
    const value = location.hash.replace("#", "") || "discover";
    return routes.has(value) ? value : "discover";
  }

  function renderRoute() {
    state.route = currentRoute();
    $$('[data-screen]').forEach((screen) => {
      const active = screen.dataset.screen === state.route;
      screen.hidden = !active;
      if (active) {
        const scroller = $(".screen-scroll", screen);
        if (scroller) scroller.scrollTop = 0;
      }
    });
    const providerName = $(".profile-name-line h1")?.textContent || "服务者";
    const titles = { discover: "有人｜先交给 Agent，真人按需加入", plaza: "服务广场｜有人", me: "我的｜有人", provider: `${providerName}的服务者主页｜有人`, service: "预约服务｜有人" };
    document.title = titles[state.route];
  }

  window.addEventListener("hashchange", renderRoute);
  renderRoute();

  document.addEventListener("click", (event) => {
    const providerTarget = event.target.closest("[data-provider-id]");
    if (providerTarget) {
      state.providerReturn = state.route === "plaza" ? "plaza" : "discover";
      applyProvider(providerTarget.dataset.providerId);
    }
    const serviceTarget = event.target.closest(".mobile-service-card");
    if (serviceTarget) applyService($$(".mobile-service-card").indexOf(serviceTarget));
    const target = event.target.closest("[data-go]");
    if (!target) return;
    const next = target.dataset.go;
    if (!routes.has(next)) return;
    if (next === "service" && !serviceTarget) applyService(0);
    location.hash = next;
  });

  function showToast(message) {
    const toast = $("#toast");
    $("b", toast).textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 1900);
  }

  const searchInput = $("#ai-search-input");
  const searchResult = $("#ai-result");
  const homeWelcome = $("#home-welcome");

  const providers = {
    yining: {
      id: "yining",
      name: "林一宁",
      image: "assets/avatar-yining.svg",
      shortRole: "产品策略师 · 4.96 分",
      fit: "适合度 96%",
      tagline: "把复杂的事，\n一起想明白。",
      role: "产品策略师 · 创业教练 · 前 IDEO 设计负责人",
      location: "香港",
      languages: "中文 / English",
      response: "1 小时内回复",
      rating: "4.96",
      reviews: "126",
      completed: "318",
      repeat: "42%",
      agentLabel: "先问问一宁的 AI 分身",
      about: ["我帮助处在“想法很多，但不知道下一步”的创业者和产品人，把复杂问题变成一张清晰、可以行动的地图。", "过去 10 年，我在 IDEO、腾讯和早期创业团队做过产品策略与服务设计。我的方式不是给标准答案，而是陪你找到最适合自己的判断。"],
      credential: "IDEO U 认证教练",
      fits: ["有产品想法，但不知道先验证什么", "方向太多，团队优先级总是摇摆", "增长遇到瓶颈，想找出真正原因", "职业转型，需要梳理独特优势"],
      notFit: "商业计划书代写、融资对接或技术外包",
      review: "“一宁帮我把三个月没想明白的问题，拆成了三个可以验证的假设。聊完第二天，我就知道该先做什么。”",
      reviewer: ["J", "Jasper", "AI 创业者 · 已完成服务"],
      services: [
        ["60 分钟产品方向诊断", "带着一个真实问题来，离开时带走一张清晰的行动地图。", ["在线", "60 分钟", "行动纪要"], "一次服务", "¥899"],
        ["创业想法快速验证", "2 次深聊 + 轻量用户研究，判断想法是否值得继续投入。", ["7 天", "验证报告"], "项目价", "¥2,999"],
        ["产品经理职业陪跑", "连续四周，围绕真实工作挑战建立判断力与表达力。", ["每周一次", "4 周"], "四周计划", "¥4,800"],
      ],
    },
    may: {
      id: "may",
      name: "May 陈",
      image: "assets/avatar-mei.svg",
      shortRole: "科技行业求职顾问 · 4.92 分",
      fit: "适合度 97%",
      tagline: "让你的经历，\n被真正看见。",
      role: "科技行业求职顾问 · 前字节招聘负责人",
      location: "上海 · 远程",
      languages: "中文 / English",
      response: "2 小时内回复",
      rating: "4.92",
      reviews: "88",
      completed: "206",
      repeat: "38%",
      agentLabel: "先问问 May 的 AI 分身",
      about: ["我帮助准备进入科技行业、转岗或寻求海外机会的人，把真实经历翻译成招聘方能快速理解的价值。", "过去 8 年，我参与过数千份简历筛选和数百场面试。我的方式不是包装，而是找到你经历里最可信、最有区分度的证据。"],
      credential: "前字节跳动招聘负责人",
      fits: ["已有目标岗位，但简历缺少清晰重点", "有真实项目经历，却表达不出价值", "即将面试，想验证回答结构", "跨行业或海外求职，需要重新定位"],
      notFit: "代投简历、虚构经历或承诺录用结果",
      review: "“May 没有直接替我改简历，而是先帮我找到真正值得讲的项目。修改后两周，我拿到了三场面试。”",
      reviewer: ["A", "Alicia", "产品经理 · 已完成服务"],
      services: [
        ["英文简历与面试定位", "结合目标岗位梳理经历，拿到清晰的简历修改优先级和表达框架。", ["在线", "75 分钟", "修改清单"], "一次服务", "¥699"],
        ["科技公司模拟面试", "还原真实面试节奏，逐题复盘表达、结构与证据。", ["在线", "90 分钟", "复盘报告"], "一次服务", "¥999"],
        ["求职方向陪跑", "连续三周，从岗位选择、材料准备到面试复盘。", ["每周一次", "3 周"], "三周计划", "¥3,600"],
      ],
    },
    zhou: {
      id: "zhou",
      name: "周野",
      image: "assets/avatar-zhou.svg",
      shortRole: "香港本地协作人 · 4.98 分",
      fit: "适合度 95%",
      tagline: "你无法到场的事，\n我替你看清楚。",
      role: "香港本地协作人 · 看房与实地事务",
      location: "香港",
      languages: "粤语 / 普通话 / English",
      response: "30 分钟内回复",
      rating: "4.98",
      reviews: "64",
      completed: "142",
      repeat: "47%",
      agentLabel: "先问问周野的 AI 分身",
      about: ["我帮助暂时无法到香港现场的人完成看房、拍摄、路线确认和本地沟通，把现场信息完整带回来。", "我会在出发前确认检查清单，现场同步关键情况，并交付原始影像和结构化记录；遇到无法确认的事项会明确标注。"],
      credential: "香港本地服务身份已核验",
      fits: ["暂时无法到香港，但需要了解现场", "看房时间集中，需要有人协助记录", "想核对采光、噪音和周边等细节", "需要粤语沟通或本地路线协助"],
      notFit: "代签合同、法律意见或无凭证的现金垫付",
      review: "“周野不只拍了视频，还把噪音、采光和楼下交通逐项记录。人在外地，也能放心做下一步决定。”",
      reviewer: ["K", "Kelly", "异地租房用户 · 已完成服务"],
      services: [
        ["香港看房实地陪同", "陪同完成现场查看和沟通，按清单记录采光、噪音、设施与周边。", ["线下", "3 小时", "影像记录"], "半日服务", "¥1,280"],
        ["远程视频代看房", "你不到场，我按约定清单实时视频看房并保留完整原片。", ["香港", "90 分钟", "原片＋笔记"], "一次服务", "¥680"],
        ["香港落地半日陪同", "围绕办事、踩点或生活安顿，规划路线并现场协助。", ["线下", "4 小时", "路线规划"], "半日服务", "¥1,600"],
      ],
    },
    lan: {
      id: "lan", name: "阿岚", image: "assets/avatar-lan.svg", shortRole: "品牌设计师 · 4.95 分", fit: "适合度 94%", tagline: "让品牌的感觉，\n变得清晰可见。", role: "品牌设计师 · 前 Pentagram 设计顾问", location: "深圳 · 远程", languages: "中文 / English", response: "2 小时内回复", rating: "4.95", reviews: "73", completed: "168", repeat: "44%", agentLabel: "先问问阿岚的 AI 分身",
      about: ["我帮助早期品牌和独立创作者找到准确的视觉方向，让审美不再只是模糊感觉。", "过去 9 年，我参与过消费品牌、科技产品和文化项目的品牌设计，习惯从真实业务问题出发建立视觉系统。"], credential: "品牌项目与任职经历已核验", fits: ["品牌刚起步，不知道视觉从哪里开始", "现有设计零散，缺少统一方向", "准备发布新产品或升级品牌", "需要判断设计方案是否准确"], notFit: "单纯代做海报、无限次修改或商标法律服务", review: "“阿岚没有急着做图，而是先帮我们把品牌真正想表达的东西说清楚。方向确定后，团队效率高了很多。”", reviewer: ["M", "Momo", "消费品牌创始人 · 已完成服务"],
      services: [["品牌视觉方向诊断", "从业务、受众和气质出发，明确品牌视觉应该往哪里走。", ["在线", "75 分钟", "方向建议"], "一次服务", "¥799"], ["品牌视觉快速提案", "完成情绪板、字体、色彩与关键页面方向。", ["7 天", "视觉提案", "源文件"], "项目价", "¥3,800"], ["品牌设计陪跑", "四周内持续评审和校准真实设计产出。", ["每周一次", "4 周", "评审记录"], "四周计划", "¥5,600"]],
    },
    jia: {
      id: "jia", name: "陈嘉", image: "assets/avatar-jia.svg", shortRole: "创业财税顾问 · 4.97 分", fit: "适合度 93%", tagline: "把复杂账目，\n变成清楚的决定。", role: "创业财税顾问 · 香港注册会计师", location: "香港", languages: "粤语 / 中文 / English", response: "1 小时内回复", rating: "4.97", reviews: "112", completed: "287", repeat: "51%", agentLabel: "先问问陈嘉的 AI 分身",
      about: ["我帮助小团队和创业者理解公司注册、税务、现金流和跨境收款问题，并把它们变成可执行清单。", "我有 12 年审计和创业财务经验，擅长用非财务语言解释关键风险，但不会替代正式法律意见。"], credential: "香港注册会计师资格已核验", fits: ["准备在香港设立公司", "不清楚税务和申报责任", "跨境收款和成本结构复杂", "需要梳理创业现金流"], notFit: "违法避税、代签文件或未经授权的账户操作", review: "“陈嘉把我们最担心的税务问题拆成了一张时间表，哪些现在做、哪些以后做，一次就讲清楚了。”", reviewer: ["R", "Ray", "SaaS 创业者 · 已完成服务"],
      services: [["创业公司财税诊断", "梳理公司结构、税务节点和现金流风险。", ["在线", "90 分钟", "行动清单"], "一次服务", "¥980"], ["香港公司设立规划", "比较结构、成本、时间与所需材料。", ["在线", "60 分钟", "设立方案"], "一次服务", "¥799"], ["季度财务顾问", "持续跟进申报、预算和经营数据。", ["每月一次", "3 个月", "月度摘要"], "季度计划", "¥6,800"]],
    },
    sofia: {
      id: "sofia", name: "Sofia 何", image: "assets/avatar-sofia.svg", shortRole: "人像摄影师 · 4.99 分", fit: "适合度 96%", tagline: "自然一点，\n才更像真实的你。", role: "人像与品牌摄影师 · 香港独立创作者", location: "香港", languages: "中文 / English", response: "3 小时内回复", rating: "4.99", reviews: "91", completed: "224", repeat: "46%", agentLabel: "先问问 Sofia 的 AI 分身",
      about: ["我为创始人、创作者和小品牌拍摄自然可信的人像与品牌影像，不追求僵硬的标准答案。", "我会在拍摄前通过分身和问卷了解用途、气质与场景，让现场时间真正用在表达上。"], credential: "摄影作品与商业经历已核验", fits: ["需要个人品牌头像和工作照", "拍照紧张，不知道如何表现", "品牌需要一组真实的团队影像", "希望在香港完成场景拍摄"], notFit: "证件照、婚礼跟拍或未取得授权的场地拍摄", review: "“我一直很怕镜头，但 Sofia 会边聊边拍。最后的照片很专业，却还是我自己。”", reviewer: ["L", "Lynn", "独立顾问 · 已完成服务"],
      services: [["个人品牌人像拍摄", "拍摄前梳理气质和用途，完成一组自然的人像。", ["线下", "2 小时", "12 张精修"], "一次服务", "¥1,880"], ["创始人品牌影像", "围绕品牌故事完成场景与人物拍摄。", ["半日", "香港", "25 张精修"], "半日服务", "¥3,600"], ["团队形象拍摄", "统一团队影像风格并完成现场拍摄。", ["线下", "4 小时", "团队图库"], "项目价", "¥5,800"]],
    },
    ken: {
      id: "ken", name: "Ken 李", image: "assets/avatar-ken.svg", shortRole: "英语表达教练 · 4.93 分", fit: "适合度 92%", tagline: "说得自然，\n比说得完美重要。", role: "英语表达教练 · 前 TEDx 演讲教练", location: "新加坡 · 远程", languages: "中文 / English", response: "1 小时内回复", rating: "4.93", reviews: "157", completed: "342", repeat: "55%", agentLabel: "先问问 Ken 的 AI 分身",
      about: ["我帮助需要在英语环境中面试、演讲和开会的人，把想法说得自然、清楚、有重点。", "训练不会从语法纠错开始，而会从真实场景、表达结构和个人语气开始。"], credential: "演讲教练与教学经历已核验", fits: ["即将进行英文面试", "需要准备国际会议发言", "英语基础不差但表达紧张", "希望建立自己的英文表达方式"], notFit: "应试刷题、论文代写或保证考试成绩", review: "“Ken 最有用的不是纠正发音，而是让我知道怎么用自己的方式讲清楚复杂项目。”", reviewer: ["T", "Tony", "工程经理 · 已完成服务"],
      services: [["英语表达模拟训练", "围绕真实场景进行演练、反馈和再次表达。", ["在线", "60 分钟", "反馈记录"], "一次服务", "¥599"], ["英文面试冲刺", "两次模拟面试加回答框架复盘。", ["在线", "2 次", "回答框架"], "套餐价", "¥1,080"], ["英文演讲陪跑", "从结构、讲稿到现场表达连续四周训练。", ["每周一次", "4 周", "演讲版本"], "四周计划", "¥3,900"]],
    },
    nina: {
      id: "nina", name: "Nina 吴", image: "assets/avatar-nina.svg", shortRole: "内容策略师 · 4.91 分", fit: "适合度 91%", tagline: "找到你真正能，\n持续表达的东西。", role: "内容策略师 · 独立创作者", location: "上海 · 远程", languages: "中文 / English", response: "当天回复", rating: "4.91", reviews: "68", completed: "151", repeat: "49%", agentLabel: "先问问 Nina 的 AI 分身",
      about: ["我帮助专业人士和创作者建立可以长期持续的内容方向，而不是追逐短期热点。", "从定位、选题、表达结构到发布节奏，我会和你一起找到真实可持续的方法。"], credential: "内容项目与创作经历已核验", fits: ["想做个人品牌但方向太多", "持续输出困难，缺少系统", "内容专业却没有辨识度", "准备启动新的内容栏目"], notFit: "买粉、刷量、虚假人设或保证爆款", review: "“Nina 帮我砍掉了很多看起来正确但不适合我的选题，现在终于知道该持续说什么。”", reviewer: ["C", "Chris", "独立开发者 · 已完成服务"],
      services: [["个人品牌内容诊断", "梳理定位、受众、内容支柱和下一步选题。", ["在线", "75 分钟", "选题地图"], "一次服务", "¥680"], ["内容栏目共创", "共同完成一个可持续栏目的定位和首批选题。", ["7 天", "2 次沟通", "栏目方案"], "项目价", "¥2,400"], ["内容策略陪跑", "连续四周建立内容系统并复盘真实发布。", ["每周一次", "4 周", "复盘记录"], "四周计划", "¥3,800"]],
    },
  };

  const peopleForTask = [
    { match: /简历|面试|求职/, reason: "经验判断 · 需要招聘视角校准表达", candidates: [{ id: "may", fit: "适合度 97%" }, { id: "ken", fit: "适合度 92%" }, { id: "nina", fit: "适合度 87%" }] },
    { match: /税|财务|财税|公司注册|跨境收款/, reason: "责任判断 · 需要持证专业人士核对关键风险", candidates: [{ id: "jia", fit: "适合度 97%" }, { id: "yining", fit: "适合度 86%" }, { id: "zhou", fit: "适合度 81%" }] },
    { match: /香港|看房|陪同|拍摄/, reason: "线下行动 · 需要有人到场查看与记录", candidates: [{ id: "zhou", fit: "适合度 96%" }, { id: "sofia", fit: "适合度 89%" }, { id: "jia", fit: "适合度 83%" }] },
    { match: /.*/, reason: "经验判断 · 需要资深产品策略判断", candidates: [{ id: "yining", fit: "适合度 96%" }, { id: "nina", fit: "适合度 90%" }, { id: "lan", fit: "适合度 86%" }] },
  ];

  function applyProvider(providerId) {
    const provider = providers[providerId] || providers.yining;
    state.providerId = provider.id;
    const screen = $('[data-screen="provider"]');
    const providerBack = $(".floating-topbar > button", screen);
    providerBack.dataset.go = state.providerReturn;
    providerBack.setAttribute("aria-label", state.providerReturn === "plaza" ? "返回服务广场" : "返回任务");
    $(".profile-pattern b", screen).innerHTML = provider.tagline.replace("\n", "<br />");
    const profileImage = $(".profile-photo img", screen);
    profileImage.src = provider.image;
    profileImage.alt = provider.name;
    $(".profile-name-line h1", screen).textContent = provider.name;
    $(".profile-role", screen).textContent = provider.role;
    const meta = $$(".profile-meta > span", screen);
    meta[0].innerHTML = `<svg><use href="#i-map"></use></svg> ${provider.location}`;
    meta[1].textContent = provider.languages;
    meta[2].innerHTML = `<i></i> ${provider.response}`;
    const agentImage = $(".agent-face img", screen);
    agentImage.src = provider.image;
    agentImage.alt = provider.name;
    $(".agent-entry > span:nth-child(2) b", screen).textContent = provider.agentLabel;
    const serviceCards = $$(".mobile-service-card", screen);
    provider.services.forEach((service, index) => {
      const card = serviceCards[index];
      $("h3", card).textContent = service[0];
      $("p", card).textContent = service[1];
      $(".service-specs", card).innerHTML = service[2].map((spec, specIndex) => `<span><svg><use href="#${specIndex === 0 ? "i-video" : specIndex === 1 ? "i-clock" : "i-file"}"></use></svg> ${spec}</span>`).join("");
      $("footer small", card).textContent = service[3];
      $("footer b", card).textContent = service[4];
    });
    const aboutParagraphs = $$(".text-card > p", screen);
    aboutParagraphs[0].textContent = provider.about[0];
    aboutParagraphs[1].textContent = provider.about[1];
    $(".credential small", screen).textContent = provider.credential;
    $("#agent-title").textContent = `${provider.name}的 AI 分身`;
    $(".agent-sheet .agent-avatar img").src = provider.image;
    $(".agent-note").textContent = `我了解${provider.name}的经历、方法和服务。预约前有什么想问的，先问我吧。`;
    if (state.route === "provider") document.title = `${provider.name}的服务者主页｜有人`;
  }

  function applyService(serviceIndex = 0) {
    const provider = providers[state.providerId] || providers.yining;
    const safeIndex = Math.max(0, Math.min(provider.services.length - 1, serviceIndex));
    const service = provider.services[safeIndex];
    state.serviceIndex = safeIndex;
    const serviceScreen = $('[data-screen="service"]');
    $(".service-cover-copy b", serviceScreen).textContent = service[0];
    $(".service-cover-copy > span", serviceScreen).textContent = service[2].join(" · ");
    const coverImage = $(".service-cover-person img", serviceScreen);
    coverImage.src = provider.image;
    coverImage.alt = provider.name;
    $(".service-cover-person i", serviceScreen).textContent = "本人服务";
    $(".service-intro h1", serviceScreen).textContent = service[0];
    $(".service-intro > p", serviceScreen).textContent = service[1];
    const providerRow = $(".provider-row", serviceScreen);
    $("img", providerRow).src = provider.image;
    $("img", providerRow).alt = provider.name;
    $("b", providerRow).innerHTML = `${provider.name} <i>✓</i>`;
    $("em", providerRow).innerHTML = `<svg><use href="#i-star"></use></svg> ${provider.rating} · ${provider.completed} 次服务`;
    const processTitles = $$(".mobile-process b", serviceScreen);
    const processNotes = $$(".mobile-process small", serviceScreen);
    processTitles[1].textContent = `${service[2][1] || "按约定时间"}完成服务`;
    processTitles[2].textContent = `收到${service[2][2] || "约定交付"}`;
    processNotes[0].textContent = "5 分钟问卷，确认目标、背景和边界";
    processNotes[1].textContent = `由 ${provider.name} 本人按约定完成`;
    processNotes[2].textContent = "按服务约定交付，可追问一次";
    const fitItems = $$(".fit-list p", serviceScreen);
    provider.fits.forEach((fit, index) => { fitItems[index].innerHTML = `<i>✓</i>${fit}`; });
    $(".not-fit span", serviceScreen).textContent = provider.notFit;
    const deliverables = $$(".deliverable-list > div", serviceScreen);
    $("b", deliverables[0]).textContent = `${service[2][1] || "约定时长"} 1 对 1 服务`;
    $("small", deliverables[0]).textContent = service[2][0] === "在线" ? "腾讯会议 / Google Meet" : `${provider.location} · 按预约地点`;
    $("b", deliverables[1]).textContent = service[2][2] || "约定交付记录";
    $("small", deliverables[1]).textContent = "按服务说明和约定时间交付";
    $("b", deliverables[2]).textContent = "7 天内一次文字追问";
    $("small", deliverables[2]).textContent = "针对本次服务中的具体问题";
    $(".escrow-card .escrow-head small", serviceScreen).textContent = `确认服务完成后，款项才会转给 ${provider.name}`;
    $(".service-cta > span > b", serviceScreen).textContent = service[4];
    const bookingMini = $(".booking-service-mini");
    $("img", bookingMini).src = provider.image;
    $("img", bookingMini).alt = provider.name;
    $("small", bookingMini).textContent = provider.name;
    $("span > b", bookingMini).textContent = service[0];
    $("em", bookingMini).textContent = service[2].slice(0, 2).join(" · ");
    $("strong", bookingMini).textContent = service[4];
    $(".escrow-hero p").textContent = `服务完成且你确认后，款项才会转给 ${provider.name}。`;
    $(".order-summary header > span").textContent = service[4];
    $(".payment-bottom > span > b").textContent = service[4];
  }

  applyProvider(state.providerId);
  applyService(0);

  function runSearch(query) {
    const clean = query.trim();
    if (!clean) {
      searchInput.focus();
      return;
    }
    const taskMatch = peopleForTask.find((item) => item.match.test(clean));
    taskPeople = taskMatch.candidates.map(item => item.id);
    taskGoal = clean;
    syncTaskPost();
    updateDelegateButtons();
    const candidates = taskMatch.candidates.map((candidate) => ({ ...providers[candidate.id], fit: candidate.fit }));
    $("#instruction-echo").textContent = clean;
    $("#ai-result-copy").textContent = /简历/.test(clean)
      ? "先对照目标岗位，把最相关的两段经历放在前面。每段写清你做了什么、带来了什么结果。把岗位描述和一段去掉个人信息的简历发来，我们可以从这一段开始。"
      : /看房/.test(clean)
      ? "建议把同一区域的房源排在一起，每套留 40 分钟，转场预留 20 分钟。现场重点记录采光、关窗后的噪音和实际通勤时间，方便回来逐项比较。"
      : /产品想法/.test(clean)
      ? "先选一类最可能使用产品的人，问他们最近一次遇到这个问题时是怎么解决的。再用最简单的原型，验证他们愿不愿意试一次。"
      : "建议先明确希望拿到的结果、截止时间和预算。下面是可供了解的候选人，你可以先看主页，也可以让分身代问。";
    $("#handoff-reason").textContent = `${taskMatch.reason} · 你确认后才会发起服务`;
    $("#handoff-candidates").innerHTML = candidates.map((person) => `<button class="inline-person" data-go="provider" data-provider-id="${person.id}"><img src="${person.image}" alt="${person.name}" /><span><b>${person.name} <i>✓</i></b><small>${person.shortRole}</small></span><em>${person.fit}</em><svg><use href="#i-chevron"></use></svg></button>`).join("");
    searchInput.value = "";
    searchInput.style.height = "";
    homeWelcome.hidden = true;
    searchResult.hidden = false;
    $("#discover-scroll").scrollTop = 0;
  }

  let taskPeople = [], taskGoal = "", activeKey, opener;
  const reports = new Map();
  const delegate = $("#delegate"), form = $("#delegate-form"), report = $("#delegate-report");
  const goal = $("textarea", form), budget = $("input", form);
  const taskKey = () => JSON.stringify([taskGoal, ...taskPeople]);
  function updateDelegateButtons() {
    $("#delegate-all span").textContent = reports.has(taskKey()) ? "查看分身对比结果" : "让我的分身去问 3 位候选人";
    $("#delegate-one span").textContent = reports.has(state.providerId) ? "查看分身沟通结果" : "让我的分身去问";
  }
  function closeDelegate() {
    delegate.hidden = true;
    $(".app-content").inert = false;
    opener?.focus({preventScroll:true});
  }
  function showReport(data) {
    form.hidden = true;
    report.hidden = false;
    $("#delegate-title").textContent = "等你决定";
    report.replaceChildren();
    const summary = document.createElement("p");
    const within = data.rows.filter(row => row.price <= data.limit);
    summary.textContent = (data.limit === Infinity ? "已整理 " + data.rows.length + " 份服务说明。" : "预算 ¥" + data.limit + " 内有 " + within.length + " 项。") + "档期和具体需求仍需本人确认，尚未预约。";
    report.append(summary);
    for (const {person, service, price} of data.rows) {
      const card = document.createElement("article");
      card.innerHTML = `<button data-go="provider" data-provider-id="${person.id}"><img src="${person.image}" alt=""><b>${person.name}</b><strong>${service[4]}${price > data.limit ? " · 超预算" : ""}</strong><svg><use href="#i-chevron"/></svg></button>
        <b>${service[0]}</b> · ${service[2].join(" / ")}
        <details><summary>查看分身对话</summary><p></p><p><b>${person.name}的分身</b>　${service[1]} 费用为 ${service[4]}。不包含${person.notFit}。</p><p><b>我的分身</b>　能确认时间和具体要求吗？</p><p><b>对方分身</b>　还需要本人确认。通常${person.response}。</p></details>`;
      $("details p", card).textContent = "我的分身　" + data.goal + "。请介绍服务、交付和报价。";
      $("button", card).onclick = closeDelegate;
      report.append(card);
    }
    const edit = document.createElement("button");
    edit.className = "delegate-primary";
    edit.textContent = "调整要求，重新询问";
    edit.onclick = showForm;
    report.append(edit);
    $(".delegate-panel").scrollTop = 0;
  }
  function showForm() {
    $("#delegate-title").textContent = "替我了解一下";
    form.hidden = false;
    report.hidden = true;
    $(".delegate-panel").scrollTop = 0;
  }
  function openDelegate(event) {
    opener = event.currentTarget;
    const all = opener.id === "delegate-all";
    activeKey = all ? taskKey() : state.providerId;
    const saved = reports.get(activeKey);
    goal.value = saved?.goal ?? (all || state.providerReturn === "discover" && taskPeople.includes(state.providerId) ? taskGoal : "");
    budget.value = saved && saved.limit !== Infinity ? saved.limit : "";
    $("#delegate-people").innerHTML = (all ? taskPeople : [state.providerId]).map(id => {
      const p = providers[id];
      return `<label><img src="${p.image}" alt="">${p.name}<select aria-label="${p.name}的服务" data-id="${id}">${p.services.map((s,i) => `<option value="${i}">${s[0]} ${s[4]}</option>`).join("")}${all ? '<option value="">跳过此人</option>' : ""}</select></label>`;
    }).join("");
    if (saved) $$("select", form).forEach(s => s.value = saved.choices[s.dataset.id]);
    delegate.hidden = false;
    $(".app-content").inert = true;
    saved ? showReport(saved) : showForm();
    $(".sheet-close", delegate).focus();
  }
  form.onsubmit = event => {
    event.preventDefault();
    const choices = {}, rows = [];
    for (const select of $$("select", form)) {
      const person = providers[select.dataset.id];
      choices[person.id] = select.value;
      if (!select.value) continue;
      const service = person.services[select.value];
      rows.push({person, service, price:Number(service[4].replace(/[¥,]/g,""))});
    }
    if (!rows.length) return showToast("请至少选择一位服务者");
    if (!goal.value.trim()) return goal.focus();
    const data = {choices, rows, goal:goal.value.trim(), limit:budget.value === "" ? Infinity : Number(budget.value)};
    reports.set(activeKey, data);
    updateDelegateButtons();
    showReport(data);
  };
  $("#delegate-all").onclick = $("#delegate-one").onclick = openDelegate;
  $$(".sheet-scrim, .sheet-close", delegate).forEach(button => button.onclick = closeDelegate);
  window.addEventListener("hashchange", () => { if (!delegate.hidden) closeDelegate(); });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-provider-id]")) updateDelegateButtons();
  });

  $("#ai-search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    runSearch(searchInput.value);
  });

  $$('[data-search]').forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      runSearch(button.dataset.search);
    });
  });

  $("#new-task").addEventListener("click", () => {
    searchResult.hidden = true;
    homeWelcome.hidden = false;
    $("#discover-scroll").scrollTop = 0;
    setTimeout(() => searchInput.focus(), 30);
  });

  searchInput.addEventListener("input", () => {
    searchInput.style.height = "auto";
    searchInput.style.height = `${Math.min(searchInput.scrollHeight, 88)}px`;
  });

  const plazaSearchInput = $("#plaza-search-input");
  const plazaSearchPanel = $("#plaza-search-panel");
  const plazaBrowseContent = $("#plaza-browse-content");
  const plazaScreen = $('[data-screen="plaza"]');
  let feed = "offer";
  const postSheet = $("#post-sheet");
  const postForm = $("#post-form");
  const fields = postForm.elements;
  const topics = $$(".plaza-topic-row button").slice(1);
  topics.forEach(b => fields.topic.add(new Option(b.textContent, b.textContent)));
  fields.topic.add(new Option("其他", "其他"));
  const board = $(".post-board");
  const offers = [
    ["yining", "产品创业", "产品 创业 策略 咨询 线上 香港 available online hongkong"],
    ["may", "职业成长", "职业 简历 求职 面试 英文 科技 线上 available online"],
    ["zhou", "本地服务", "本地 香港 看房 陪同 拍摄 线下 available hongkong"],
    ["lan", "创意设计", "创意 品牌 设计 视觉 线上 available online"],
    ["jia", "产品创业", "财税 创业 公司 注册 香港 线上 available online hongkong"],
    ["sofia", "创意设计", "创意 摄影 拍摄 品牌 人像 香港 本地 available hongkong"],
    ["ken", "职业成长", "职业 英语 演讲 表达 面试 线上 available online"],
    ["nina", "内容品牌", "内容 品牌 社交媒体 文案 策略 线上 online"],
  ].map(([id, topic, keywords]) => {
    const person = providers[id];
    const [title, description, specs, , price] = person.services[0];
    return {
      id, topic, kind: "offer", keywords: keywords + " " + person.role,
      body: title + " · " + description, amount: price.slice(1),
      mode: specs[0], when: person.location + " · " + specs[1]
    };
  });
  const samples = [
    ["may","本地服务","想找人周六陪我看两套房，帮忙记录采光、噪音和周边交通。","线下","香港 · 周六",1300],
    ["zhou","职业成长","下周要参加英文面试，想做一次模拟面试，希望能逐题复盘。","线上","本周五",650],
    ["lan","产品创业","需要有订阅产品经验的人，帮我梳理第一版定价和试用流程。","线上","本周",900],
    ["nina","创意设计","想为播客拍一组自然光肖像，包含 5 张精修。","线下","上海",1800],
    ["ken","内容品牌","想请人一起规划英语口语专栏的首月选题。","线上","时间可商量",""]
  ].map(([id,topic,body,mode,when,amount]) => ({id,topic,body,mode,when,amount,kind:"need"}));
  const storageKey = "youren.plaza.posts.v1";
  let posts = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) posts = saved.filter(p => p && typeof p.body === "string" && !p.id);
  } catch {}
  function savePosts() {
    syncTaskPost();
    try { localStorage.setItem(storageKey, JSON.stringify(posts)); return true; }
    catch { return false; }
  }
  function renderPosts(matches) {
    board.replaceChildren();
    for (const post of [...posts, ...(feed === "offer" ? offers : samples)]) {
      const {id, topic, body, mode, when, amount, kind} = post;
      const author = id ? providers[id] : {name:"Tim",image:"assets/avatar-alex.svg"};
      if (kind !== feed || !matches([author.name, topic, body, mode, when, post.keywords ?? "available", mode !== "线下" ? "online" : "", /香港/.test(when + body) ? "hongkong" : ""].join(" "))) continue;
      const card = document.createElement("article");
      card.innerHTML = '<header><img alt=""><b></b><small></small><strong></strong></header><p></p><footer><span></span><button></button></footer>';
      $("img",card).src = author.image;
      $("b",card).textContent = author.name;
      $("small",card).textContent = id ? topic : "我发布的 · " + topic;
      $("strong",card).textContent = (kind === "need" ? "预算 " : "报价 ") + (amount === "" ? "面议" : "¥" + amount);
      $("p",card).textContent = body;
      $("footer span",card).textContent = [mode,when].filter(Boolean).join(" · ");
      const action = $("button",card);
      board.append(card);
      if (id) {
        action.textContent = "查看主页";
        card.dataset.go = "provider";
        card.dataset.providerId = id;
        continue;
      }
      action.textContent = "下架";
      action.onclick = () => {
        if (!confirm("确认下架这条广场发布？")) return;
        posts = posts.filter(item => item !== post);
        showToast(savePosts() ? "已下架" : "仅本次会话下架");
        filterPlaza();
      };
    }
    return board.childElementCount;
  }
  function setFeed(kind) {
    feed = kind;
    const need = feed === "need";
    $$("[data-feed]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.feed === feed)));
    $(".plaza-search-panel-title span").textContent = need ? "搜索服务需求" : "搜索服务与服务者";
    plazaSearchInput.placeholder = need ? "需求、发布人或地点" : "姓名、能力、服务或地点";
    plazaSearchInput.setAttribute("aria-label", plazaSearchInput.placeholder);
    $(".plaza-trust").hidden = need;
    $("#plaza-empty h3").textContent = need ? "暂无匹配的需求" : "暂无匹配的服务";
    $("#plaza-empty p").textContent = "试试其他关键词，或在广场发布自己的信息。";
    $("#plaza-empty-agent").hidden = need;
    $("#plaza-filter-title").textContent = need ? "筛选需求" : "筛选服务";
    $("#plaza-filter-open").setAttribute("aria-label", $("#plaza-filter-title").textContent);
    $('[data-plaza-chip="available"]').hidden = need;
    closePlazaSearch();
    $(".plaza-scroll").scrollTop = 0;
  }
  $$("[data-feed]").forEach(b => b.onclick = () => setFeed(b.dataset.feed));
  function refreshPost() {
    const need = fields.kind.value === "need";
    $("#post-prompt").textContent = need ? "需要什么帮助？" : "你能提供什么服务？";
    fields.body.placeholder = need ? "说说目标、时间和期望的结果…" : "介绍你的经验、服务范围和交付内容…";
    $("#post-cost").textContent = need ? "预算（元）" : "报价（元）";
  }
  let postOpener;
  function openPost(kind, body = "") {
    postOpener = document.activeElement;
    postForm.reset();
    fields.kind.value = kind;
    fields.body.value = body;
    fields.mode.value = "均可";
    fields.topic.value = state.plazaTopic || "其他";
    fields.body.setCustomValidity("");
    refreshPost();
    postSheet.hidden = false;
    $(".app-content").inert = true;
    $(".post-panel").scrollTop = 0;
    $(".sheet-close",postSheet).focus();
  }
  function closePost() {
    postSheet.hidden = true;
    $(".app-content").inert = false;
    postOpener?.focus({preventScroll:true});
  }
  postForm.onchange = refreshPost;
  fields.body.oninput = () => fields.body.setCustomValidity("");
  $("#post-open").onclick = () => openPost(feed);
  const currentTaskPost = () => posts.find(p => p.fromTask && p.body === taskGoal);
  function syncTaskPost() {
    const published = Boolean(currentTaskPost());
    $("#post-task").hidden = published;
    $("#task-posted").hidden = !published;
  }
  $("#post-task").onclick = () => {
    if (!taskGoal || currentTaskPost()) return;
    const local = /看房|陪同|到场|上门/.test(taskGoal);
    const category = local ? "本地" : /简历|面试|求职/.test(taskGoal) ? "职业" : /产品|创业/.test(taskGoal) ? "产品" : /设计|摄影/.test(taskGoal) ? "创意" : /内容|品牌/.test(taskGoal) ? "内容" : "";
    const topic = topics.find(b => b.dataset.plazaFilter === category)?.textContent || "其他";
    posts.unshift({fromTask:true, kind:"need", body:taskGoal, topic, mode:local ? "线下" : "均可", amount:"", when:""});
    const persisted = savePosts();
    setFeed("need");
    showToast(persisted ? "已发布到本机广场" : "仅本次会话可见");
  };
  $("#view-post").onclick = () => {
    setFeed("need");
    location.hash = "plaza";
    const index = posts.filter(p => p.kind === "need").indexOf(currentTaskPost());
    requestAnimationFrame(() => board.children[index]?.scrollIntoView({block:"center"}));
  };
  $("#undo-post").onclick = () => {
    const post = currentTaskPost();
    if (!post) return;
    posts = posts.filter(item => item !== post);
    showToast(savePosts() ? "已撤回" : "仅本次会话撤回");
    filterPlaza();
  };
  $$("button.sheet-close, .sheet-scrim",postSheet).forEach(b => b.onclick = closePost);
  window.addEventListener("hashchange", () => { if (!postSheet.hidden) closePost(); });
  postForm.onsubmit = event => {
    event.preventDefault();
    const post = Object.fromEntries(new FormData(postForm));
    post.body = post.body.trim();
    if (!post.body || post.body.length > 800) {
      fields.body.setCustomValidity("请填写 1 到 800 字的内容");
      fields.body.reportValidity();
      return;
    }
    posts.unshift(post);
    const persisted = savePosts();
    closePost();
    setFeed(post.kind);
    location.hash = "plaza";
    showToast(persisted ? "已发布到本机广场" : "仅本次会话可见");
  };

  function filterPlaza() {
    const query = plazaSearchInput.value.trim().toLowerCase();
    const isFiltered = Boolean(query) || state.plazaFilters.size > 0;
    const matches = text => {
      const keywords = text.toLowerCase();
      return keywords.includes(query) && [...state.plazaFilters].every(filter => keywords.includes(filter));
    };
    const visible = renderPosts(matches);
    $("#plaza-empty").hidden = visible !== 0;
    $("#plaza-result-label").textContent = isFiltered ? (plazaSearchPanel.hidden ? (state.plazaTopic || "筛选结果") : "搜索结果") : "根据你的偏好推荐";
    $("#plaza-result-title").textContent = visible + (feed === "need" ? " 条需求" : " 项服务");
  }

  function openPlazaSearch() {
    plazaSearchPanel.hidden = false;
    plazaBrowseContent.hidden = true;
    plazaScreen.classList.add("searching");
    setTimeout(() => plazaSearchInput.focus(), 30);
  }

  function closePlazaSearch() {
    plazaSearchPanel.hidden = true;
    plazaBrowseContent.hidden = false;
    plazaScreen.classList.remove("searching");
    plazaSearchInput.value = "";
    state.plazaFilters.clear();
    state.plazaTopic = "";
    syncPlazaFilters();
    $$('[data-plaza-filter]').forEach((button) => button.classList.remove("active"));
    $('.plaza-topic-row [data-plaza-filter="all"]').classList.add("active");
    filterPlaza();
  }

  $("#plaza-search-form").addEventListener("submit", (event) => event.preventDefault());
  plazaSearchInput.addEventListener("input", filterPlaza);
  $("#plaza-search-clear").addEventListener("click", () => {
    plazaSearchInput.value = "";
    filterPlaza();
    plazaSearchInput.focus();
  });
  $(".plaza-header-search").addEventListener("click", openPlazaSearch);
  $("#plaza-search-close").addEventListener("click", closePlazaSearch);

  $$('[data-plaza-filter]').forEach((button) => {
    button.addEventListener("click", () => {
      plazaSearchInput.value = button.dataset.plazaFilter === "all" ? "" : button.dataset.plazaFilter;
      state.plazaTopic = button.dataset.plazaFilter === "all" ? "" : button.textContent.trim();
      $$('.plaza-topic-row [data-plaza-filter]').forEach((item) => item.classList.toggle("active", button.dataset.plazaFilter === "all" ? item.dataset.plazaFilter === "all" : item.dataset.plazaFilter === button.dataset.plazaFilter));
      filterPlaza();
    });
  });

  const plazaFilterSheet = $("#plaza-filter-sheet");
  setFeed("offer");

  function syncPlazaFilters() {
    $$('[data-plaza-chip]').forEach((chip) => {
      const active = state.plazaFilters.has(chip.dataset.plazaChip);
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    const count = state.plazaFilters.size;
    $("#plaza-filter-count").hidden = count === 0;
    $("#plaza-filter-count").textContent = count;
    $("#plaza-filter-open").classList.toggle("active", count > 0);
  }

  $$('[data-plaza-chip]').forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.plazaChip;
      if (state.plazaFilters.has(filter)) state.plazaFilters.delete(filter);
      else state.plazaFilters.add(filter);
      syncPlazaFilters();
      filterPlaza();
    });
  });

  $("#plaza-filter-open").addEventListener("click", () => { plazaFilterSheet.hidden = false; });
  $$('[data-close-plaza-filter]').forEach((button) => button.addEventListener("click", () => { plazaFilterSheet.hidden = true; }));
  $("#plaza-filter-reset").addEventListener("click", () => {
    state.plazaFilters.clear();
    syncPlazaFilters();
    filterPlaza();
  });

  function askAgentFromPlaza() {
    location.hash = "discover";
    setTimeout(() => {
      searchInput.placeholder = "描述你想找的人，或要完成的事…";
      searchInput.focus();
    }, 80);
  }

  $("#plaza-agent-help").addEventListener("click", askAgentFromPlaza);
  $("#plaza-empty-agent").addEventListener("click", askAgentFromPlaza);

  const taskSheet = $("#task-sheet");

  $(".tasks-button").addEventListener("click", () => { taskSheet.hidden = false; });
  $$('[data-close-task-sheet]').forEach((button) => {
    button.addEventListener("click", () => { taskSheet.hidden = true; });
  });
  $$('[data-task-query]').forEach((button) => {
    button.addEventListener("click", () => {
      taskSheet.hidden = true;
      if (state.route !== "discover") location.hash = "discover";
      runSearch(button.dataset.taskQuery);
    });
  });
  $(".new-task-button").addEventListener("click", () => {
    searchResult.hidden = true;
    homeWelcome.hidden = false;
    $("#discover-scroll").scrollTop = 0;
    setTimeout(() => searchInput.focus(), 30);
  });

  $$('[data-profile-tab]').forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.profileTab;
      $$('[data-profile-tab]').forEach((item) => item.classList.toggle("active", item === tab));
      $$('[data-profile-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.profilePanel !== target;
      });
      $(".profile-tabs").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const meModeToggle = $("#me-mode-toggle");

  function setMeMode(mode) {
    state.meMode = mode === "preview" ? "preview" : "owner";
    $$('[data-me-mode]').forEach((panel) => { panel.hidden = panel.dataset.meMode !== state.meMode; });
    const isPreview = state.meMode === "preview";
    $("#me-page-title").textContent = isPreview ? "访客预览" : "我的主页";
    $("span", meModeToggle).textContent = isPreview ? "编辑主页" : "访客视图";
    $("use", meModeToggle).setAttribute("href", isPreview ? "#i-edit" : "#i-eye");
    meModeToggle.setAttribute("aria-label", isPreview ? "切换到个人编辑" : "切换到访客预览");
    $(".me-scroll").scrollTop = 0;
  }

  meModeToggle.addEventListener("click", () => setMeMode(state.meMode === "owner" ? "preview" : "owner"));
  $("#share-my-home").addEventListener("click", () => showToast("主页分享链接已准备好"));
  $("#owner-preview-shortcut").addEventListener("click", () => setMeMode("preview"));
  $$('[data-owner-action]').forEach((button) => {
    button.addEventListener("click", () => showToast(`${button.dataset.ownerAction}已打开`));
  });
  $$('[data-preview-service]').forEach((button) => {
    button.addEventListener("click", () => showToast(`${$("h3", button).textContent} · 服务预览`));
  });

  const agentSheet = $("#agent-sheet");

  function configureAgent(context) {
    state.agentContext = context;
    const questionButtons = $$("#question-chips button");
    $("#question-chips").hidden = false;
    if (context === "me") {
      $("#agent-title").textContent = "Tim 的 AI 分身";
      $(".agent-sheet .agent-avatar img").src = "assets/avatar-alex.svg";
      $(".agent-note").textContent = "我了解 Tim 的经历、方法和公开服务。你可以先问我，再决定是否联系本人。";
      $("#chat-input").placeholder = "问问 Tim 的分身…";
      $(".ai-disclaimer").textContent = "AI 基于 Tim 确认过的公开资料回答，联系与预约由本人确认";
      ["Tim 能帮我做什么？", "通常怎么合作？", "最近有空吗？"].forEach((text, index) => { questionButtons[index].textContent = text; });
      $("#chat-list").innerHTML = '<div class="bubble agent">你好，我是 Tim 的分身。你正在推进什么 AI 产品或人机协作问题？</div>';
      return;
    }
    const provider = providers[state.providerId] || providers.yining;
    $("#agent-title").textContent = `${provider.name}的 AI 分身`;
    $(".agent-sheet .agent-avatar img").src = provider.image;
    $(".agent-note").textContent = `我了解${provider.name}的经历、方法和服务。预约前有什么想问的，先问我吧。`;
    $("#chat-input").placeholder = `问问${provider.name}的分身…`;
    $(".ai-disclaimer").textContent = `AI 基于${provider.name}确认过的资料回答，预约由本人确认`;
    ["这项服务适合我吗？", "最近什么时间有空？", "聊完会得到什么？"].forEach((text, index) => { questionButtons[index].textContent = text; });
    $("#chat-list").innerHTML = `<div class="bubble agent">你好呀 👋 你现在遇到的${provider.name === "林一宁" ? "产品或职业" : "具体"}问题是什么？</div>`;
  }

  function openAgentSheet() {
    configureAgent("provider");
    agentSheet.hidden = false;
    setTimeout(() => $("#chat-input").focus(), 280);
  }

  function closeAgentSheet() {
    agentSheet.hidden = true;
  }

  $("#open-agent").addEventListener("click", openAgentSheet);
  $("#cta-agent").addEventListener("click", openAgentSheet);
  $("#open-my-agent").addEventListener("click", () => {
    configureAgent("me");
    agentSheet.hidden = false;
    setTimeout(() => $("#chat-input").focus(), 280);
  });
  $$('[data-close-sheet]').forEach((button) => button.addEventListener("click", closeAgentSheet));

  const chatList = $("#chat-list");
  const chatInput = $("#chat-input");
  const answers = [
    [/适合|我吗|阶段/, "如果你已经有一个具体的产品、项目或职业选择，但卡在定位、优先级或下一步，这项 60 分钟诊断很合适。若只是想从零学产品，我会建议先看系统课程。"],
    [/时间|有空|预约|什么时候/, "一宁最近可约 12 月 20、21、22 和 24 日。12 月 21 日下午 14:30 还有一个时段，可以直接预约。"],
    [/得到|交付|会后|结果/, "你会得到 60 分钟一对一深聊、24 小时内的一页行动纪要，以及 7 天内一次文字追问。"],
    [/价格|费用|多少钱|退款/, "单次服务是 ¥899，已含平台保障费。款项会先由平台托管，服务完成并确认后才转给一宁。"],
  ];

  function answerFor(question) {
    if (state.agentContext === "me") {
      const myAnswers = [
        [/帮|服务|做什么|擅长/, "Tim 主要帮助团队梳理 AI 产品方向、人和 Agent 的协作方式，以及从想法到可验证服务的产品闭环。"],
        [/合作|方式|流程/, "通常先用 20 分钟确认目标，再选择 60 分钟方向诊断或 7 天服务设计项目。Agent 会先整理背景，把真人时间留给关键判断。"],
        [/时间|有空|预约/, "Tim 本周五下午和下周二上午可以安排线上沟通。你也可以先告诉我目标，我帮你判断更适合哪种服务。"],
        [/价格|费用|多少钱/, "AI 产品方向诊断是 ¥899；人机协作服务设计从 ¥3,800 起。付款由平台托管，确认交付后才会结算。"],
      ];
      return myAnswers.find(([pattern]) => pattern.test(question))?.[1] || "你可以告诉我现在的产品、团队阶段和最想解决的问题，我会先基于 Tim 确认过的经验帮你判断下一步。";
    }
    return answers.find(([pattern]) => pattern.test(question))?.[1] || "一宁最擅长产品定位、增长瓶颈、团队优先级和职业选择。你可以多说一点背景，以及最想在对话后做出的决定。";
  }

  function appendBubble(text, type) {
    const bubble = document.createElement("div");
    bubble.className = `bubble ${type}`;
    bubble.textContent = text;
    chatList.appendChild(bubble);
    chatList.scrollTop = chatList.scrollHeight;
  }

  function sendQuestion(question) {
    const clean = question.trim();
    if (!clean || state.chatBusy) return;
    state.chatBusy = true;
    appendBubble(clean, "user");
    $("#question-chips").hidden = true;
    chatInput.value = "";
    const typing = document.createElement("div");
    typing.className = "bubble agent typing";
    typing.innerHTML = "<i></i><i></i><i></i>";
    chatList.appendChild(typing);
    chatList.scrollTop = chatList.scrollHeight;
    setTimeout(() => {
      typing.remove();
      appendBubble(answerFor(clean), "agent");
      state.chatBusy = false;
    }, 620);
  }

  $("#chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    sendQuestion(chatInput.value);
  });

  $$("#question-chips button").forEach((button) => {
    button.addEventListener("click", () => sendQuestion(button.textContent));
  });

  const walletFlow = $("#wallet-flow");
  const cardSheet = $("#card-sheet");
  const paymentMethods = $(".payment-methods");

  function openWallet() {
    walletFlow.hidden = false;
    $(".wallet-page").scrollTop = 0;
  }

  function closeWallet() {
    walletFlow.hidden = true;
  }

  $("#open-wallet").addEventListener("click", openWallet);
  $("#close-wallet").addEventListener("click", closeWallet);

  function selectPaymentCard(button) {
    $$('[data-card-label]', paymentMethods).forEach((item) => item.classList.toggle("selected", item === button));
    state.selectedPayment = button.dataset.cardLabel;
  }

  paymentMethods.addEventListener("click", (event) => {
    const button = event.target.closest("[data-card-label]");
    if (button && !button.hidden) selectPaymentCard(button);
  });

  $$('[data-add-card]').forEach((button) => {
    button.addEventListener("click", () => {
      cardSheet.dataset.origin = button.closest("#booking-flow") ? "payment" : "wallet";
      cardSheet.hidden = false;
      setTimeout(() => $("#card-number").focus(), 80);
    });
  });

  $$('[data-close-card-sheet]').forEach((button) => {
    button.addEventListener("click", () => { cardSheet.hidden = true; });
  });

  $("#card-number").addEventListener("input", (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 19);
    event.target.value = digits.replace(/(.{4})/g, "$1 ").trim();
    $("#card-preview-number").textContent = digits ? digits.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim() : "•••• •••• •••• ••••";
  });

  $("#card-expiry").addEventListener("input", (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
    event.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    $("#card-preview-expiry").textContent = event.target.value || "MM/YY";
  });

  $("#card-name").addEventListener("input", (event) => {
    $("#card-preview-name").textContent = event.target.value.trim().toUpperCase() || "YOUR NAME";
  });

  $("#add-card-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const digits = $("#card-number").value.replace(/\D/g, "");
    const lastFour = digits.slice(-4);
    const expiry = $("#card-expiry").value;
    const holder = $("#card-name").value.trim().toUpperCase();
    const cardLabel = `Visa •••• ${lastFour}`;
    const paymentCard = $("#payment-new-card");
    paymentCard.hidden = false;
    paymentCard.dataset.cardLabel = cardLabel;
    $("#payment-new-card-label").textContent = cardLabel;
    $("#payment-new-card-expiry").textContent = `有效期 ${expiry}`;
    $("#wallet-new-card").hidden = false;
    $("#wallet-new-card-number").textContent = `•••• ${lastFour}`;
    $("#wallet-new-card-name").textContent = holder;
    $("#wallet-new-card-expiry").textContent = expiry;
    selectPaymentCard(paymentCard);
    cardSheet.hidden = true;
    showToast("信用卡已安全添加");
  });

  const bookingFlow = $("#booking-flow");

  function setBookingStep(step) {
    state.bookingStep = Math.max(1, Math.min(3, step));
    $$('[data-booking-page]').forEach((page) => {
      page.hidden = Number(page.dataset.bookingPage) !== state.bookingStep;
    });
    $$(".flow-progress i", bookingFlow).forEach((item, index) => {
      item.classList.toggle("active", index < state.bookingStep);
    });
    const labels = { 1: "1 / 3 选择时间", 2: "2 / 3 托管付款", 3: "3 / 3 预约成功" };
    $("#booking-step-label").textContent = labels[state.bookingStep];
    bookingFlow.scrollTop = 0;
  }

  function openBooking() {
    bookingFlow.hidden = false;
    setBookingStep(1);
  }

  function closeBooking() {
    bookingFlow.hidden = true;
  }

  $("#start-booking").addEventListener("click", openBooking);
  $("#close-booking").addEventListener("click", closeBooking);

  $("#date-strip").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    $$("#date-strip button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    state.date = button.dataset.date;
    $("#chosen-date").textContent = state.date;
  });

  $("#time-grid").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    $$("#time-grid button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    state.time = button.textContent.trim();
  });

  $("#booking-next").addEventListener("click", () => {
    $("#pay-date").textContent = `${state.date} ${state.time}`;
    setBookingStep(2);
  });

  function endTime(time) {
    const [hour, minute] = time.split(":").map(Number);
    return `${String((hour + 1) % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  $("#confirm-payment").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = "正在安全处理…";
    setTimeout(() => {
      const amount = $(".payment-bottom > span > b").textContent;
      const serviceName = $(".booking-service-mini span > b").textContent;
      $("#success-time").textContent = `${state.date} · ${state.time}–${endTime(state.time)}`;
      $("#success-payment-method").textContent = state.selectedPayment;
      $("#success-payment-amount").textContent = `${amount} 已托管`;
      $("#wallet-escrow-amount").textContent = amount;
      $("#wallet-transaction-title").textContent = serviceName;
      $("#wallet-current-payment-method").textContent = `刚刚 · ${state.selectedPayment}`;
      $("#wallet-transaction-amount").textContent = `−${amount}`;
      button.innerHTML = original;
      button.disabled = false;
      setBookingStep(3);
    }, 720);
  });

  $("#finish-booking").addEventListener("click", () => {
    closeBooking();
    showToast("预约成功，款项已安全托管");
  });

  const studioFlow = $("#studio-flow");

  function setStudioStep(step) {
    state.studioStep = Math.max(1, Math.min(4, step));
    $$('[data-studio-page]').forEach((page) => {
      page.hidden = Number(page.dataset.studioPage) !== state.studioStep;
    });
    $$(".studio-progress i").forEach((item, index) => {
      item.classList.toggle("active", index < state.studioStep);
    });
    const labels = { 1: "1 / 4 选择服务", 2: "2 / 4 服务参数", 3: "3 / 4 训练分身", 4: "4 / 4 预览发布" };
    $("#studio-step-label").textContent = labels[state.studioStep];
    $("#studio-back").disabled = state.studioStep === 1;
    $("#studio-next").textContent = state.studioStep === 4 ? "发布服务" : "继续";
  }

  $$('[data-open-studio]').forEach((button) => {
    button.addEventListener("click", () => {
      studioFlow.hidden = false;
      setStudioStep(1);
    });
  });

  $("#close-studio").addEventListener("click", () => { studioFlow.hidden = true; });
  $(".save-draft").addEventListener("click", () => showToast("草稿已保存"));
  $("#studio-back").addEventListener("click", () => setStudioStep(state.studioStep - 1));
  $("#studio-next").addEventListener("click", () => {
    if (state.studioStep < 4) {
      setStudioStep(state.studioStep + 1);
      return;
    }
    studioFlow.hidden = true;
    showToast("服务已发布");
  });

  $$(".template-list button").forEach((button) => {
    button.addEventListener("click", () => button.classList.toggle("selected"));
  });

  $(".add-question").addEventListener("click", () => showToast("已添加一个新问答"));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!postSheet.hidden) return closePost();
    if (!delegate.hidden) return closeDelegate();
    if (!cardSheet.hidden) cardSheet.hidden = true;
    else if (!taskSheet.hidden) taskSheet.hidden = true;
    else if (!agentSheet.hidden) closeAgentSheet();
    else if (!studioFlow.hidden) studioFlow.hidden = true;
    else if (!bookingFlow.hidden) closeBooking();
    else if (!walletFlow.hidden) closeWallet();
  });
})();
