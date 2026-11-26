/* 35 号 · 儿童青少年霍奇金淋巴瘤临床试验粗筛纯函数（小童霍宝 PedHlPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0）；
 *   5. 符合度 pct 只在展示层计算，不写判读列、不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-26」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /hodgkin|reed[-\s]?sternberg|\bchl\b|\bnlphl\b|\bnlpbl\b|cd30\+?\s*lymphoma|brentuximab|oepa|copdac|abve[-\s]?pc|霍奇金|维布妥昔/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefScenario = prefs && prefs.scenario ? String(prefs.scenario) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isPedHlSpecific) || RELEVANT.test(haystack)
    out.push({
      cat: '疾病谱',
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（儿童/青少年霍奇金淋巴瘤 cHL / NLPHL）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Hodgkin / cHL / NLPHL / 霍奇金淋巴瘤 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是霍奇金淋巴瘤患者治疗试验 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) ||
      /healthy\s+(volunteer|participant|female|male|adult|subject|child|adolescent|women|men)s?|健康(人群|志愿者|女性|男性|受试者|儿童)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/therapeutic|treatment of|hodgkin|治疗性/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        cat: '受试人群',
        state: '✕',
        label: '受试人群为霍奇金淋巴瘤患者（非健康志愿者 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照霍奇金淋巴瘤患者治疗/随访类研究；健康人群或预防性疫苗试验不适用已确诊患儿'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        cat: '研究类型',
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        cat: '研究类型',
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        cat: '研究地区',
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 临床情景与治疗阶段（严守 T2d：cat 不得含“靶点”） */
    if (prefScenario === 'newly_diagnosed_lr_ir') {
      var okLr = /early|stage\s*i|stage\s*ii|low\s*risk|intermediate|ahod2131|euronet|oepa|copdac|初治|低危|中危/i.test(haystack)
      out.push({
        cat: '临床情景',
        state: okLr ? '✓' : '?',
        label: '登记词条涉及初治低/中危 cHL（含中期 PET 自适应）',
        hard: false,
        got: okLr ? '标题/适应症含初治局限期、低/中危或中期 PET 自适应词条' : '快照摘要未结构化标注初治低/中危分期要求，标为待确认',
        req: '档案已确认初治低/中危情景，实际入排条件以研究方案原文为准'
      })
    } else if (prefScenario === 'newly_diagnosed_hr') {
      var okHr = /high\s*risk|advanced|stage\s*iii|stage\s*iv|ahod1331|s1826|bv-?avepc|n-?avd|euronet|高危|晚期/i.test(haystack)
      out.push({
        cat: '临床情景',
        state: okHr ? '✓' : '?',
        label: '登记词条涉及初治高危（IIB 伴大包块 / III–IV 期）cHL',
        hard: false,
        got: okHr ? '标题/适应症含高危/晚期（III–IV 期）一线免疫或 ADC 联合词条' : '快照摘要未结构化标注高危/晚期分期要求，标为待确认',
        req: '档案已确认初治高危情景，实际入排条件以研究方案原文为准'
      })
    } else if (prefScenario === 'relapsed_refractory') {
      var okRr = /relaps|refractor|checkmate\s*744|car-?t|salvage|复发|难治/i.test(haystack)
      out.push({
        cat: '临床情景',
        state: okRr ? '✓' : '?',
        label: '登记词条涉及复发/难治（R/R）儿童霍奇金淋巴瘤',
        hard: false,
        got: okRr ? '标题/适应症含复发/难治或挽救治疗词条' : '快照摘要未结构化标注复发/难治线序，标为待确认',
        req: '档案已确认复发/难治情景，实际入排条件以研究方案原文为准'
      })
    } else if (prefScenario === 'nlphl_cd20') {
      var okNl = /nlphl|nlpbl|nodular\s+lymphocyte|cd20|rituximab|结节性淋巴细胞为主/i.test(haystack)
      out.push({
        cat: '临床情景',
        state: okNl ? '✓' : '?',
        label: '登记词条涉及结节性淋巴细胞为主型霍奇金淋巴瘤（NLPHL）',
        hard: false,
        got: okNl ? '标题/适应症含 NLPHL / CD20 相关词条' : '快照摘要未结构化标注 NLPHL 亚型要求，标为待确认',
        req: '档案已确认 NLPHL 亚型关注，实际入排条件以研究方案原文为准'
      })
    }

    /* ⑤ 招募状态与器官功能入排（始终标待确认 '?' 不进分母） */
    out.push({
      cat: '招募与器官入排',
      state: '?',
      label: '当前招募状态与心肺/骨髓器官功能入排（待核官方登记页）',
      hard: false,
      got: '快照登记状态：' + (status || '未知') + '（登记状态一律未核实，LVEF/DLCO%/ANC 等具体入排需核方案原文 · 快照 2026-11-26）',
      req: '实时在招且符合全部入排标准——以 ClinicalTrials.gov 官方登记页与研究中心核实为准'
    })

    return out
  }

  function scoreFromItems(itemList) {
    var list = itemList || []
    var hardFail = list.some(function (i) { return i.hard && i.state === '✕' })
    var comparable = list.filter(function (i) { return i.state !== '?' })
    var unknown = list.filter(function (i) { return i.state === '?' }).length
    var matched = comparable.filter(function (i) { return i.state === '✓' }).length
    if (hardFail) {
      return {
        pct: 0,
        ok: 0,
        matched: 0,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '硬性条件不满足',
        reason: '未满足硬性条件（疾病相关性或受试人群为霍奇金淋巴瘤患者）；仅作粗筛参考，登记状态未核实 · 快照 2026-11-26'
      }
    }
    if (comparable.length < 2) {
      return {
        pct: null,
        ok: matched,
        matched: matched,
        m: comparable.length,
        checked: comparable.length,
        unknown: unknown,
        tier: '需补充信息',
        reason: '可对照结构化条目不足 2 条，暂不出百分数；登记状态未核实，请核官方登记页 · 快照 2026-11-26'
      }
    }
    var pct = Math.round((matched / comparable.length) * 100)
    var tier = pct >= 80 ? '字段都对得上' : (pct >= 50 ? '部分对得上' : '需补充信息')
    return {
      pct: pct,
      ok: matched,
      matched: matched,
      m: comparable.length,
      checked: comparable.length,
      unknown: unknown,
      tier: tier,
      reason: '不是入组资格，也不代表效果 · 登记状态未核实，以官方登记页为准 · 快照 2026-11-26'
    }
  }

  function score(arg1, arg2) {
    if (Array.isArray(arg1)) return scoreFromItems(arg1)
    return scoreFromItems(items(arg1, arg2))
  }

  function summarize(facts, prefs) {
    var list = items(facts, prefs)
    var s = scoreFromItems(list)
    return { items: list, score: s }
  }

  global.TRIAL_MATCH = {
    items: items,
    score: score,
    summarize: summarize
  }
})(typeof globalThis !== 'undefined' ? globalThis : window)
