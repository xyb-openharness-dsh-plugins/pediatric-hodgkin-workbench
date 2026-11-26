/* 小童霍宝 PedHlPal · 儿童青少年霍奇金淋巴瘤工作台前端（NCCN #64 · 交互原型 v0.1）
 * 严格遵守：仅作本机数据归档与复诊准备，不做诊断、不分期推算、不推荐用药；私密三出口隔离。
 */
;(function (global) {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'warm-linen', 'quiet-slate']

  var NAV = [
    { key: 'dashboard', label: '看板', sub: '总览与状态卡', tabs: [{ key: 'overview', label: '总览' }, { key: 'milestones', label: '近期里程碑' }] },
    { key: 'metrics', label: '指标卡片', sub: '9 大随访分组 · 3D 翻转', tabs: [{ key: 'cards', label: '指标卡（3D 翻转）' }, { key: 'table', label: '指标明细表' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标归一化 + 离散散点 + 治疗泳道', tabs: [{ key: 'chart', label: '多指标一图秀' }] },
    { key: 'treatment', label: '治疗与分期', sub: '放化疗历程 · 病理与 iPET 原话', tabs: [{ key: 'regimen_plan', label: '治疗历程' }, { key: 'pathology', label: '病理与分期原话' }, { key: 'ipet', label: 'PET-CT 评估' }] },
    { key: 'care', label: '专护随访', sub: '骨髓神经 · 心肺甲功 · 生殖生长', tabs: [{ key: 'chemo_neuro', label: '骨髓与 CIPN' }, { key: 'late_toxicity', label: '心肺与甲状腺' }, { key: 'gonadal_growth', label: '生殖与生长' }] },
    { key: 'trials', label: '临床试验', sub: '登记字段粗筛 · 非入组资格', tabs: [{ key: 'match', label: '试验对照' }] },
    { key: 'records', label: '资料与报告', sub: '病理/PET 报告原件与文件归档', tabs: [{ key: 'reports', label: '报告原件' }, { key: 'docs', label: '文件清单' }] },
    { key: 'visits', label: '复诊与私密', sub: '问题清单 · 私密隔离 · 脱敏摘要', tabs: [{ key: 'prep', label: '复诊问题' }, { key: 'feelings', label: '私密记录区' }, { key: 'export', label: '脱敏摘要' }] },
    { key: 'settings', label: '设置与安全', sub: '本机数据 · 就医医院 · 边界说明', tabs: [{ key: 'storage', label: '本机与医院' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'chemo_neuro',
      trials: 'match',
      records: 'reports',
      visits: 'prep',
      settings: 'storage'
    },
    range: 'all',
    sel: ['DEAUVILLE_SCORE', 'MT_RATIO', 'ESR', 'LVEF'],
    showEpisodes: true,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialKw: '',
    trialPrefs: { type: 'all', region: 'all', scenario: 'all' },
    trialRecords: null,
    trialSnapshotTotal: null
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function data() { return global.DEMO_DATA || { TODAY: '2026-11-26', METRIC_GROUPS: [], METRIC_DEFS: [], TRIAL_SAMPLES: [], profiles: [] } }
  function profiles() { return data().profiles || [] }
  function currentProfile() {
    var list = profiles()
    return list.find(function (p) { return p.id === state.profileId }) || list[0] || { id: '', name: '未建档', labs: [], treatments: [] }
  }
  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function metricByKey(k) { return metricDefs().find(function (d) { return d.key === k }) }
  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }
  function shortTitleOf(def) { return (def && (def.shortTitle || def.title)) || '' }
  function fmtNum(v, dec) {
    var n = Number(v)
    if (!isFinite(n)) return '—'
    return n.toFixed(dec == null ? 1 : dec)
  }

  function toast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toast._t)
    toast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function labsFor(prof, key, range) {
    var rows = (prof.labs || []).filter(function (l) { return l.metricKey === key && !l.private && l.value != null })
    rows.sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
    if (range === '90d' && rows.length > 3) return rows.slice(-3)
    return rows
  }

  function swimColor(kind) {
    if (kind === 'oepa_copdac') return '#2b5f8e'
    if (kind === 'abve_pc') return '#0f766e'
    if (kind === 'bv_avepc') return '#7c3aed'
    if (kind === 'nivo_avd') return '#2563eb'
    if (kind === 'abvd') return '#b45309'
    if (kind === 'isrt_proton') return '#be185d'
    return '#475569'
  }

  function postToHost(type, payload) {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(Object.assign({ type: type }, payload || {}), window.location.origin)
      }
    } catch (e) {}
  }

  function sendDraftToAgent(text) {
    var inp = $('#agent-input')
    if (inp) {
      inp.value = inp.value.trim() ? (inp.value + '\n\n' + text) : text
      var pane = $('#agent-pane')
      if (pane) pane.classList.remove('collapsed')
    }
    postToHost('pedhl:agent-draft', { prompt: text })
    toast('已将脱敏客观草稿填入 AI 输入框（只填不自动发送）')
  }

  function renderProfileSelect() {
    var sel = $('#profile-select')
    if (!sel) return
    var list = profiles()
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === state.profileId ? ' selected' : '') + '>' + esc(p.name) + '</option>'
    }).join('')
    var prof = currentProfile()
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || '个人随访档案'
  }

  function renderNav() {
    var nav = $('#nav')
    if (!nav) return
    nav.innerHTML = NAV.map(function (n) {
      var active = n.key === state.page ? ' active' : ''
      return '<button type="button" class="nav-item' + active + '" data-nav="' + esc(n.key) + '">' + esc(n.label) + '</button>'
    }).join('')

    var cur = NAV.find(function (n) { return n.key === state.page }) || NAV[0]
    var pt = $('#page-title'), ps = $('#page-sub')
    if (pt) pt.textContent = cur.label
    if (ps) ps.textContent = cur.sub

    var tabs = $('#subtabs')
    if (tabs) {
      var curSub = state.sub[cur.key] || (cur.tabs[0] && cur.tabs[0].key)
      tabs.innerHTML = cur.tabs.map(function (t) {
        var on = t.key === curSub ? ' active' : ''
        return '<button type="button" class="subtab' + on + '" role="tab" aria-selected="' + (t.key === curSub ? 'true' : 'false') + '" data-sub="' + esc(t.key) + '">' + esc(t.label) + '</button>'
      }).join('')
    }
  }

  function renderDashboard(prof) {
    var path = prof.pathology || {}
    var ipets = prof.ipetAssessments || []
    var latestIpet = ipets[ipets.length - 1]
    var trs = prof.treatments || []
    var keys = ['DEAUVILLE_SCORE', 'MT_RATIO', 'ESR', 'LVEF']
    var cards = keys.map(function (k) {
      var def = metricByKey(k)
      if (!def) return ''
      var rows = labsFor(prof, k, 'all')
      var last = rows[rows.length - 1]
      return '<div class="stat-card">' +
        '<div class="stat-label">' + esc(shortTitleOf(def)) + '</div>' +
        '<div class="stat-val">' + esc(last ? fmtNum(last.value, def.decimals) : '—') + ' <small>' + esc(def.unit) + '</small></div>' +
        '<div class="stat-note">' + esc(last ? (last.date + ' · ' + (last.carePhase || '')) : '暂无记录') + '</div>' +
        '</div>'
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<span class="badge">' + esc(path.subtypeLabel || '儿童霍奇金淋巴瘤随访') + '</span>' +
          '<h2>' + esc(prof.name) + '</h2>' +
          '<p class="muted">' + esc(prof.headline || '本机归档个人病历与随访数据') + '</p>' +
        '</div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn-primary" data-action="add-lab">＋ 记录指标</button>' +
          '<button type="button" class="btn-ghost" data-action="add-treatment">＋ 记录治疗事件</button>' +
          '<button type="button" class="btn-ghost" data-action="send-summary-ai">送到 AI 整理</button>' +
        '</div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="notice-banner"><strong>主诊医嘱原话：</strong>' + esc(prof.actionPlan) + '</div>' : '') +
      '</section>' +
      '<section class="stat-grid">' + cards + '</section>' +
      '<section class="two-col">' +
        '<div class="card">' +
          '<h3>病理分型与 Ann Arbor 原话</h3>' +
          '<dl class="kv-list">' +
            '<dt>WHO-HAEM5 亚型</dt><dd>' + esc(path.whoSubtypeVerbatim || '待补充') + '</dd>' +
            '<dt>免疫组化</dt><dd>' + esc(path.ihcMarkersText || '待补充') + '</dd>' +
            '<dt>Ann Arbor 分期原话</dt><dd>' + esc(path.annArborCode || '待补充') + '</dd>' +
            '<dt>危险度分层原话</dt><dd>' + esc(path.cohortTierVerbatim || '待补充') + '</dd>' +
          '</dl>' +
        '</div>' +
        '<div class="card">' +
          '<h3>最近 PET-CT 与治疗摘要</h3>' +
          '<dl class="kv-list">' +
            '<dt>最近 PET 时间点</dt><dd>' + esc(latestIpet ? (latestIpet.assessedOn + ' · Deauville ' + latestIpet.deauvilleScale + ' 分') : '暂无') + '</dd>' +
            '<dt>核医学原话</dt><dd>' + esc(latestIpet ? latestIpet.nuclearNoteVerbatim : '暂无') + '</dd>' +
            '<dt>已登记疗程数</dt><dd>' + esc(trs.length + ' 段治疗历程') + '</dd>' +
          '</dl>' +
        '</div>' +
      '</section>'
  }

  function renderMilestones(prof) {
    var trs = prof.treatments || []
    var ipets = prof.ipetAssessments || []
    var items = []
    trs.forEach(function (t) {
      items.push({ date: t.startDate, kind: '治疗', title: t.title, detail: t.regimenText + (t.statusText ? '（' + t.statusText + '）' : '') })
    })
    ipets.forEach(function (ip) {
      items.push({ date: ip.assessedOn, kind: 'PET-CT', title: 'Deauville ' + ip.deauvilleScale + ' 分（' + ip.timepointLabel + '）', detail: ip.nuclearNoteVerbatim })
    })
    items.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
    return '<section class="card"><h3>全周期关键里程碑</h3>' +
      (items.length ? '<div class="timeline-list">' + items.map(function (it) {
        return '<div class="tl-item"><span class="tl-date">' + esc(it.date) + '</span><span class="badge">' + esc(it.kind) + '</span><div><strong>' + esc(it.title) + '</strong><p class="muted">' + esc(it.detail) + '</p></div></div>'
      }).join('') + '</div>' : '<p class="muted">暂无里程碑记录</p>') +
      '</section>'
  }

  function renderMetrics(prof, sub) {
    var groups = metricGroups()
    var defs = metricDefs()
    if (sub === 'table') {
      var allRows = (prof.labs || []).filter(function (l) { return !l.private })
      allRows.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card"><div class="section-head"><h3>全部随访指标明细</h3><button type="button" class="btn-primary" data-action="add-lab">＋ 录入化验/评估</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>单位</th><th>阶段</th><th>机构/方法</th></tr></thead><tbody>' +
        allRows.map(function (r) {
          var d = metricByKey(r.metricKey)
          return '<tr><td>' + esc(r.date) + '</td><td>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</td><td><strong>' + esc(fmtNum(r.value, d ? d.decimals : 1)) + '</strong></td><td>' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '') + '</td><td>' + esc(r.org || r.method || '') + '</td></tr>'
        }).join('') +
        '</tbody></table></div></section>'
    }

    return groups.map(function (g) {
      var list = defs.filter(function (d) { return d.category === g.key })
      if (!list.length) return ''
      var cardsHtml = list.map(function (def) {
        var rows = labsFor(prof, def.key, 'all')
        var last = rows[rows.length - 1]
        var prev = rows.length >= 2 ? rows[rows.length - 2] : null
        var flipped = Boolean(state.flipped[def.key])
        var deltaText = '首条基线'
        if (last && prev) {
          var diff = Number(last.value) - Number(prev.value)
          deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit
        }
        var disc = isDiscrete(def)
        var spark = ''
        if (rows.length) {
          var vals = rows.map(function (r) { return Number(r.value) })
          var minV = disc ? 0 : Math.min.apply(null, vals)
          var maxV = disc ? 5 : Math.max.apply(null, vals)
          var span = (maxV - minV) || 1
          var pts = rows.map(function (r, idx) {
            var x = rows.length === 1 ? 90 : (10 + (idx / (rows.length - 1)) * 160)
            var y = 34 - ((Number(r.value) - minV) / span) * 26
            return { x: x, y: y }
          })
          var line = (!disc && pts.length >= 2)
            ? '<polyline fill="none" stroke="' + esc(def.color) + '" stroke-width="2" points="' + pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1) }).join(' ') + '"/>'
            : ''
          var dots = pts.map(function (p) {
            return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (disc ? 4 : 3) + '" fill="' + esc(def.color) + '"/>'
          }).join('')
          spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + line + dots + '</svg>'
        }
        return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '" tabindex="0" role="button" aria-pressed="' + (flipped ? 'true' : 'false') + '">' +
          '<div class="flip-inner">' +
            '<div class="flip-front">' +
              '<div class="fc-head"><span class="fc-dot" style="background:' + esc(def.color) + '"></span><strong>' + esc(shortTitleOf(def)) + '</strong>' + (disc ? '<span class="chip-mini">离散</span>' : '') + '</div>' +
              '<div class="fc-val">' + esc(last ? fmtNum(last.value, def.decimals) : '—') + ' <small>' + esc(def.unit) + '</small></div>' +
              '<div class="fc-meta">' + esc(deltaText) + ' · ' + esc(last ? last.date : '暂无') + '</div>' +
              spark +
            '</div>' +
            '<div class="flip-back">' +
              '<strong>' + esc(def.title) + '</strong>' +
              '<p>' + esc(def.refNote || '') + '</p>' +
              '<small class="muted">点击翻回趋势 · 共 ' + rows.length + ' 次记录</small>' +
            '</div>' +
          '</div>' +
        '</div>'
      }).join('')
      return '<section class="metric-group"><h3 class="group-title">' + esc(g.title) + '</h3><div class="flip-grid">' + cardsHtml + '</div></section>'
    }).join('')
  }

  function smoothPath(pts) {
    if (pts.length < 2) return ''
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i]
      var mx = ((p0.x + p1.x) / 2).toFixed(1)
      d += ' C ' + mx + ' ' + p0.y.toFixed(1) + ', ' + mx + ' ' + p1.y.toFixed(1) + ', ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1)
    }
    return d
  }

  function renderOneChart(prof) {
    var defs = metricDefs()
    var picked = state.sel.filter(function (k) { return metricByKey(k) })
    var series = picked.map(function (k) {
      var def = metricByKey(k)
      var rows = labsFor(prof, k, state.range)
      return { def: def, rows: rows }
    })

    var allDates = []
    series.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) })
    })
    ;(prof.treatments || []).forEach(function (t) {
      if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
      if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
    })
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-26']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 820, H = 324
    var padL = 46, padR = 148, padT = 72, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 12 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.22" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" font-size="9.5" fill="#64748b" text-anchor="end">' + Math.round(frac * 100) + '%</text>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 5 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.6"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + pt.row.value + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: lastPt.x + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 4, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var chipsHtml = defs.map(function (d) {
      var on = state.sel.indexOf(d.key) >= 0
      return '<button type="button" class="metric-chip' + (on ? ' active' : '') + '" data-toggle-metric="' + esc(d.key) + '">' +
        '<i style="background:' + esc(d.color) + '"></i><span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span></button>'
    }).join('')

    return '<section class="card">' +
      '<div class="section-head">' +
        '<div><h3>多指标归一化一图秀</h3><p class="muted">连续指标画平滑趋势，Deauville 评分与 CIPN 分度仅画离散圆点不连线；右侧标签自动错位防重叠</p></div>' +
        '<div class="chart-controls">' +
          '<button type="button" class="btn-mini" data-action="toggle-episodes">' + (state.showEpisodes ? '隐藏治疗泳道' : '显示治疗泳道') + '</button>' +
          '<button type="button" class="btn-mini" data-action="toggle-range">' + (state.range === 'all' ? '全部时间' : '近 90 天') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="chip-bar">' + chipsHtml + '</div>' +
      '<div class="one-chart-wrap"><svg class="one-chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="儿童霍奇金淋巴瘤多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '</section>'
  }

  function renderTreatment(prof, sub) {
    if (sub === 'pathology') {
      var p = prof.pathology || {}
      return '<section class="card"><h3>病理亚型、免疫组化与 Ann Arbor 原话</h3>' +
        '<dl class="kv-list">' +
          '<dt>活检日期与部位</dt><dd>' + esc((p.biopsyDate || '—') + ' · ' + (p.biopsySite || '—')) + '</dd>' +
          '<dt>WHO-HAEM5 亚型原话</dt><dd>' + esc(p.whoSubtypeVerbatim || '—') + '</dd>' +
          '<dt>免疫组化表型</dt><dd>' + esc(p.ihcMarkersText || '—') + '</dd>' +
          '<dt>Ann Arbor 分期原话</dt><dd>' + esc(p.annArborCode || '—') + '</dd>' +
          '<dt>危险度分组原话</dt><dd>' + esc(p.cohortTierVerbatim || '—') + '</dd>' +
          '<dt>基线 MT Ratio / 最大淋巴结</dt><dd>' + esc((p.mtRatioBaseline ?? '—') + ' / ' + (p.maxNodalCm != null ? p.maxNodalCm + ' cm' : '—')) + '</dd>' +
          '<dt>病理机构与报告号</dt><dd>' + esc((p.pathologyOrg || '—') + ' · ' + (p.reportRef || '—')) + '</dd>' +
        '</dl></section>'
    }
    if (sub === 'ipet') {
      var ipets = prof.ipetAssessments || []
      return '<section class="card"><div class="section-head"><h3>PET-CT（Deauville 5 分法）评估记录</h3><button type="button" class="btn-primary" data-action="add-ipet">＋ 记录 PET-CT</button></div>' +
        '<div class="timeline-list">' + ipets.map(function (ip) {
          return '<div class="tl-item"><span class="tl-date">' + esc(ip.assessedOn) + '</span><span class="badge">Deauville ' + esc(ip.deauvilleScale) + ' 分</span><div><strong>' + esc(ip.timepointLabel) + ' · SUVmax ' + esc(ip.suvMax) + ' · MT Ratio ' + esc(ip.mtRatio) + '</strong><p class="muted">' + esc(ip.nuclearNoteVerbatim) + '</p></div></div>'
        }).join('') + '</div></section>'
    }
    var trs = prof.treatments || []
    var addBtnTop = '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录新治疗事件</button>'
    var addBtnBot = '<div class="section-foot"><button type="button" class="btn-ghost" data-action="add-treatment">＋ 记录新治疗事件</button></div>'
    return '<section class="card"><div class="section-head"><div><h3>化疗、靶向免疫与受累部位放疗历程</h3><p class="muted">支持 OEPA/COPDAC、ABVE-PC、Bv-AVEPC、N-AVD、ABVD 与低剂量 ISRT/质子放疗归档</p></div>' + addBtnTop + '</div>' +
      '<div class="treat-list">' + trs.map(function (t) {
        return '<article class="treat-item">' +
          '<div class="treat-head"><strong>' + esc(t.title) + '</strong><span class="badge">' + esc(t.statusText || '记录') + '</span></div>' +
          '<div class="treat-meta">' + esc(t.startDate + (t.endDate ? ' → ' + t.endDate : ' 至今')) + (t.cycleCount ? ' · ' + t.cycleCount + ' 周期/次' : '') + (t.doxoCumMgM2 != null ? ' · 阿霉素累积 ' + t.doxoCumMgM2 + ' mg/m²' : '') + (t.rtDoseGy != null ? ' · 放疗 ' + t.rtDoseGy + ' Gy' : '') + '</div>' +
          '<p>' + esc(t.regimenText) + '</p>' +
          (t.note ? '<p class="muted">' + esc(t.note) + '</p>' : '') +
        '</article>'
      }).join('') + '</div>' + addBtnBot + '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'late_toxicity') {
      var lts = (prof.lateToxicityLogs || []).filter(function (x) { return !x.private })
      return '<section class="card"><div class="section-head"><h3>心肺远期毒性与甲状腺内分泌随访</h3><button type="button" class="btn-primary" data-action="add-late-tox">＋ 记录心肺/甲功随访</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>LVEF%</th><th>NT-proBNP</th><th>DLCO%</th><th>FVC%</th><th>TSH</th><th>FT4</th><th>备注</th></tr></thead><tbody>' +
        lts.map(function (r) {
          return '<tr><td>' + esc(r.loggedOn) + '</td><td>' + esc(r.lvefPct ?? '—') + '</td><td>' + esc(r.ntProbnp ?? '—') + '</td><td>' + esc(r.dlcoPct ?? '—') + '</td><td>' + esc(r.fvcPct ?? '—') + '</td><td>' + esc(r.tshVal ?? '—') + '</td><td>' + esc(r.ft4Val ?? '—') + '</td><td>' + esc(r.note || '') + '</td></tr>'
        }).join('') +
        '</tbody></table></div></section>'
    }
    if (sub === 'gonadal_growth') {
      var ggs = (prof.gonadalGrowthLogs || []).filter(function (x) { return !x.private })
      return '<section class="card"><div class="section-head"><h3>生殖储备、生育力保存与身高发育随访</h3><button type="button" class="btn-primary" data-action="add-gonadal">＋ 记录生殖/生长</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>生育力保存</th><th>AMH</th><th>FSH</th><th>身高 cm</th><th>身高 SDS</th><th>Tanner</th></tr></thead><tbody>' +
        ggs.map(function (r) {
          return '<tr><td>' + esc(r.loggedOn) + '</td><td>' + esc(r.fertilityPresNote || '—') + '</td><td>' + esc(r.amhVal ?? '—') + '</td><td>' + esc(r.fshVal ?? '—') + '</td><td>' + esc(r.heightCm ?? '—') + '</td><td>' + esc(r.heightSds ?? '—') + '</td><td>' + esc(r.tannerNote || '—') + '</td></tr>'
        }).join('') +
        '</tbody></table></div></section>'
    }
    var cns = (prof.chemoNeuroLogs || []).filter(function (x) { return !x.private })
    return '<section class="card"><div class="section-head"><h3>骨髓抑制、周围神经病变（CIPN）与 PJP 免疫随访</h3><button type="button" class="btn-primary" data-action="add-chemo-neuro">＋ 记录骨髓/CIPN</button></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>ANC</th><th>PLT</th><th>ALC</th><th>CIPN 级</th><th>PJP 预防</th><th>备注</th></tr></thead><tbody>' +
      cns.map(function (r) {
        return '<tr><td>' + esc(r.loggedOn) + '</td><td>' + esc(r.ancVal ?? '—') + '</td><td>' + esc(r.pltVal ?? '—') + '</td><td>' + esc(r.alcVal ?? '—') + '</td><td>' + esc(r.cipnScale ?? '—') + '</td><td>' + esc(r.pjpProphylaxisNote || '—') + '</td><td>' + esc(r.note || '') + '</td></tr>'
      }).join('') +
      '</tbody></table></div></section>'
  }

  function renderTrials(prof) {
    var list = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = state.trialKw.trim().toLowerCase()
    if (kw) {
      list = list.filter(function (t) { return JSON.stringify(t).toLowerCase().includes(kw) })
    }
    var TM = global.TRIAL_MATCH
    var cards = list.map(function (t) {
      var res = TM ? TM.summarize(t, state.trialPrefs) : { items: [], score: { pct: null, matched: 0, checked: 0, tier: '需补充信息', reason: '' } }
      var sc = res.score
      var pctText = sc.pct == null ? '待补' : (sc.pct + '%')
      return '<article class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><span class="badge">' + esc(t.nctId) + '</span><span class="chip-mini">' + esc(t.statusNote || '登记状态未核实') + '</span>' + (t.hasChinaSite ? '<span class="chip-mini">含中国中心</span>' : '') + '</div>' +
          '<h4>' + esc(t.title) + '</h4>' +
          '<p class="muted">' + esc(t.purposeSummary || '') + '</p>' +
          '<div class="tc-triple"><span><b>研究类型：</b>' + esc(t.studyType || '—') + '</span><span><b>干预：</b>' + esc((t.interventions || []).slice(0, 3).join('、') || '—') + '</span><span><b>人群/适应症：</b>' + esc((t.conditions || []).join(' / ') || '—') + '</span></div>' +
          '<div class="tc-ev">' + res.items.map(function (it) {
            return '<div class="ev-row"><span>' + esc(it.state) + '</span><b>' + esc(it.cat) + '：</b><span>' + esc(it.label) + '</span></div>'
          }).join('') + '</div>' +
        '</div>' +
        '<div class="tc-score">' +
          '<div class="tc-score-title">登记字段符合度</div>' +
          '<div class="tc-score-pct">' + esc(pctText) + '</div>' +
          '<div class="tc-score-denom">' + esc(sc.matched + ' / ' + sc.checked + ' 项对得上') + '</div>' +
          '<div class="tc-score-tier">' + esc(sc.tier) + '</div>' +
          '<p class="tc-score-note">不是入组资格，也不代表效果 · 登记状态未核实，以官方登记页为准</p>' +
          '<button type="button" class="btn-mini" data-toggle-trial="' + esc(t.nctId) + '">' + ((prof.savedTrials || []).indexOf(t.nctId) >= 0 ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          (t.sourceUrl ? '<a class="btn-mini" href="' + esc(t.sourceUrl) + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a>' : '') +
        '</div>' +
      '</article>'
    }).join('')

    return '<section class="card">' +
      '<div class="section-head"><div><h3>儿童霍奇金淋巴瘤临床试验粗筛</h3><p class="muted">健康志愿者与预防性疫苗试验已硬性排除；仅作登记字段对照，不是入组资格</p></div></div>' +
      '<div class="filter-row">' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialKw) + '" placeholder="输入关键词搜 NCT 编号、方案（Bv/Nivo/OEPA/CAR-T）…">' +
        '<select id="trial-scenario">' +
          '<option value="all"' + (state.trialPrefs.scenario === 'all' ? ' selected' : '') + '>全部情景</option>' +
          '<option value="newly_diagnosed_lr_ir"' + (state.trialPrefs.scenario === 'newly_diagnosed_lr_ir' ? ' selected' : '') + '>初治低/中危 cHL</option>' +
          '<option value="newly_diagnosed_hr"' + (state.trialPrefs.scenario === 'newly_diagnosed_hr' ? ' selected' : '') + '>初治高危 III–IV 期 cHL</option>' +
          '<option value="relapsed_refractory"' + (state.trialPrefs.scenario === 'relapsed_refractory' ? ' selected' : '') + '>复发/难治 cHL</option>' +
          '<option value="nlphl_cd20"' + (state.trialPrefs.scenario === 'nlphl_cd20' ? ' selected' : '') + '>结节性淋巴细胞为主型 NLPHL</option>' +
        '</select>' +
        '<select id="trial-region">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全部地区</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先中国/港澳台中心</option>' +
        '</select>' +
      '</div>' +
      '<div class="trial-list">' + (cards || '<p class="muted">暂无匹配的试验条目</p>') + '</div>' +
      '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'docs') {
      var docs = (prof.docs || []).filter(function (d) { return !d.private })
      return '<section class="card"><h3>原始文件与归档清单</h3>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>文件名</th><th>类型</th><th>日期</th><th>状态</th></tr></thead><tbody>' +
        docs.map(function (d) {
          return '<tr><td>' + esc(d.name) + '</td><td>' + esc(d.docType) + '</td><td>' + esc(d.docDate || '—') + '</td><td>' + esc(d.state) + '</td></tr>'
        }).join('') +
        '</tbody></table></div></section>'
    }
    var reps = (prof.reports || []).filter(function (r) { return !r.private })
    return '<section class="card"><h3>病理与影像报告原件摘录</h3>' +
      reps.map(function (r) {
        return '<article class="treat-item"><div class="treat-head"><strong>' + esc(r.title) + '</strong><span class="badge">' + esc(r.reportedOn || '—') + '</span></div>' +
          '<p>' + esc(r.keyFinding || '') + '</p>' +
          (r.fullText ? '<pre class="report-pre">' + esc(r.fullText) + '</pre>' : '') +
        '</article>'
      }).join('') + '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card"><div class="section-head"><div><h3>私密记录区（三出口严格隔离）</h3><p class="muted">本区记录标为 is_private=1，绝不进入看板摘要、复诊导出或 AI 对话上下文</p></div><button type="button" class="btn-primary" data-action="add-feeling">＋ 记一条私密日记</button></div>' +
        (feels.length ? feels.map(function (f) {
          return '<article class="treat-item private-box"><div class="treat-head"><strong>' + esc(f.topic || '私密随笔') + '</strong><span class="badge">is_private=1</span></div><div class="treat-meta">' + esc(f.notedOn + ' · ' + (f.author || '本人')) + '</div><p>' + esc(f.body) + '</p></article>'
        }).join('') : '<p class="muted">暂无私密记录</p>') +
        '</section>'
    }
    if (sub === 'export') {
      var path = prof.pathology || {}
      var pubPrep = (prof.visitPrep || []).filter(function (v) { return !v.private && v.selectedForExport })
      var summary = [
        '【小童霍宝 · 脱敏复诊摘要（已排除全部私密记录）】',
        '档案：' + prof.name + '（' + (prof.tag || '') + '）',
        '病理与分期原话：' + (path.whoSubtypeVerbatim || '—') + ' / ' + (path.annArborCode || '—') + ' / ' + (path.cohortTierVerbatim || '—'),
        '复诊拟问医生：',
        pubPrep.map(function (q, i) { return (i + 1) + '. ' + q.content }).join('\n') || '（暂无）'
      ].join('\n')
      return '<section class="card"><div class="section-head"><h3>脱敏复诊沟通摘要</h3><button type="button" class="btn-primary" data-action="send-summary-ai">送到 AI 整理</button></div>' +
        '<pre class="report-pre">' + esc(summary) + '</pre></section>'
    }
    var prep = (prof.visitPrep || []).filter(function (v) { return !v.private })
    return '<section class="card"><div class="section-head"><h3>复诊问题清单</h3><button type="button" class="btn-primary" data-action="add-visit-q">＋ 添加复诊问题</button></div>' +
      prep.map(function (v) {
        return '<div class="tl-item"><span class="badge">' + esc(v.itemKind) + '</span><div><strong>' + esc(v.content) + '</strong><p class="muted">' + esc((v.addedOn || '') + ' · ' + (v.sourceRef || '')) + '</p></div></div>'
      }).join('') + '</section>'
  }

  function renderSettings(prof) {
    var hosps = prof.hospitals || []
    return '<section class="card"><h3>就医医院与本机数据说明</h3>' +
      '<p class="muted">本工作台全部数据保存于本机 SQLite（' + esc(global.PEDHL_LIVE_API ? '已连接本机 SQLite' : '当前为静态原型演示态') + '），不自动上传任何云端服务。</p>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>医院</th><th>科室</th><th>随访识别号</th></tr></thead><tbody>' +
      hosps.map(function (h) {
        return '<tr><td>' + esc(h.name) + '</td><td>' + esc(h.dept || '—') + '</td><td>' + esc(h.contact || '—') + '</td></tr>'
      }).join('') +
      '</tbody></table></div></section>'
  }

  function renderMain() {
    var main = $('#main')
    if (!main) return
    var prof = currentProfile()
    var sub = state.sub[state.page] || 'overview'
    var html = ''
    if (state.page === 'dashboard') html = sub === 'milestones' ? renderMilestones(prof) : renderDashboard(prof)
    else if (state.page === 'metrics') html = renderMetrics(prof, sub)
    else if (state.page === 'timeline') html = renderOneChart(prof)
    else if (state.page === 'treatment') html = renderTreatment(prof, sub)
    else if (state.page === 'care') html = renderCare(prof, sub)
    else if (state.page === 'trials') html = renderTrials(prof)
    else if (state.page === 'records') html = renderRecords(prof, sub)
    else if (state.page === 'visits') html = renderVisits(prof, sub)
    else if (state.page === 'settings') html = renderSettings(prof)
    main.innerHTML = html
  }

  function render() {
    renderProfileSelect()
    renderNav()
    renderMain()
    var vc = $('#ver-chip'), av = $('#app-version'), ab = $('#app-build')
    if (vc) vc.textContent = APP_INFO.version
    if (av) av.textContent = APP_INFO.version
    if (ab) ab.textContent = APP_INFO.build
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), dt = $('#dialog-title'), db = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !db || !form) return
    dt.textContent = title
    db.innerHTML = bodyHtml
    form.onsubmit = function (e) {
      e.preventDefault()
      onSubmit(new FormData(form))
      dlg.close()
    }
    if (typeof dlg.showModal === 'function') dlg.showModal()
    else dlg.setAttribute('open', 'open')
  }

  function persistRecord(kind, payload, isPrivate) {
    var apiBase = global.PEDHL_API_BASE || ''
    if (!global.PEDHL_LIVE_API) return Promise.resolve({ ok: true, local: true })
    return fetch(apiBase + '/api/records', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind: kind, profileKey: currentProfile().id, payload: payload, private: Boolean(isPrivate) })
    }).then(function (r) { return r.json() })
  }

  function handleAction(act) {
    var prof = currentProfile()
    if (act === 'create-subject') {
      openDialog('新建患儿档案',
        '<label>档案昵称<input name="name" required placeholder="例如：小乐（10岁）"></label>' +
        '<label>年龄（岁）<input name="ageYears" type="number" min="0" max="30" placeholder="10"></label>' +
        '<label>分型与分期摘要<input name="meta" placeholder="例如：NS-cHL IIA 期 · OEPA×2"></label>',
        function (fd) {
          var name = String(fd.get('name') || '').trim()
          var meta = String(fd.get('meta') || '').trim()
          var ageYears = fd.get('ageYears') ? Number(fd.get('ageYears')) : null
          if (!name) return
          if (global.PEDHL_LIVE_API) {
            fetch((global.PEDHL_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ name: name, meta: meta, ageYears: ageYears })
            }).then(function (r) { return r.json() }).then(function (res) {
              if (res && res.profileKey) {
                profiles().push({ id: res.profileKey, name: name, ageYears: ageYears, tag: meta, labs: [], treatments: [], ipetAssessments: [], chemoNeuroLogs: [], lateToxicityLogs: [], gonadalGrowthLogs: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [] })
                state.profileId = res.profileKey
                render()
                toast('已新建并保存档案：' + name)
              }
            })
          } else {
            var id = 'local-' + Date.now().toString(36)
            profiles().push({ id: id, name: name, ageYears: ageYears, tag: meta, labs: [], treatments: [], ipetAssessments: [], chemoNeuroLogs: [], lateToxicityLogs: [], gonadalGrowthLogs: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [] })
            state.profileId = id
            render()
            toast('已新建档案：' + name)
          }
        })
    } else if (act === 'add-lab') {
      var opts = metricDefs().map(function (d) { return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d) + ' (' + d.unit + ')') + '</option>' }).join('')
      openDialog('记录随访指标',
        '<label>指标<select name="metricKey">' + opts + '</select></label>' +
        '<label>日期<input name="date" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>数值<input name="value" type="number" step="any" required></label>' +
        '<label>随访阶段<input name="carePhase" value="结疗后随访"></label>',
        function (fd) {
          var payload = { metricKey: fd.get('metricKey'), date: fd.get('date'), value: Number(fd.get('value')), carePhase: fd.get('carePhase') }
          prof.labs = prof.labs || []
          prof.labs.push(payload)
          persistRecord('lab', payload, false)
          render()
          toast('已记录指标')
        })
    } else if (act === 'add-treatment') {
      openDialog('记录新治疗事件',
        '<label>治疗类型<select name="courseKind">' +
          '<option value="oepa_copdac">OEPA / COPDAC-28</option>' +
          '<option value="abve_pc">ABVE-PC（含右雷佐生）</option>' +
          '<option value="bv_avepc">Bv-AVEPC / Bv+AVD</option>' +
          '<option value="nivo_avd">Nivolumab + AVD（N-AVD）</option>' +
          '<option value="abvd">ABVD</option>' +
          '<option value="isrt_proton">受累部位放疗 ISRT / 质子放疗</option>' +
        '</select></label>' +
        '<label>疗程名称<input name="title" required placeholder="例如：OEPA 诱导化疗第 1 周期"></label>' +
        '<label>方案明细<input name="regimenText" required placeholder="药物组成或放疗剂量"></label>' +
        '<label>开始日期<input name="startDate" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>状态<input name="statusText" value="进行中"></label>',
        function (fd) {
          var payload = { courseKind: fd.get('courseKind'), title: fd.get('title'), regimenText: fd.get('regimenText'), startDate: fd.get('startDate'), statusText: fd.get('statusText') }
          prof.treatments = prof.treatments || []
          prof.treatments.push(payload)
          persistRecord('treatment', payload, false)
          render()
          toast('已记录治疗事件')
        })
    } else if (act === 'add-ipet') {
      openDialog('记录 PET-CT 评估',
        '<label>评估日期<input name="assessedOn" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>时间点<select name="timepointLabel"><option value="ipet2">iPET2（2周期后）</option><option value="post_chemo">结疗评估</option><option value="followup">随访复查</option></select></label>' +
        '<label>Deauville 评分（1–5）<input name="deauvilleScale" type="number" min="1" max="5" required value="2"></label>' +
        '<label>核医学原话<textarea name="nuclearNoteVerbatim" rows="3" required></textarea></label>',
        function (fd) {
          var payload = { assessedOn: fd.get('assessedOn'), timepointLabel: fd.get('timepointLabel'), deauvilleScale: Number(fd.get('deauvilleScale')), nuclearNoteVerbatim: fd.get('nuclearNoteVerbatim') }
          prof.ipetAssessments = prof.ipetAssessments || []
          prof.ipetAssessments.push(payload)
          persistRecord('ipet', payload, false)
          render()
          toast('已记录 PET-CT 评估')
        })
    } else if (act === 'add-chemo-neuro') {
      openDialog('记录骨髓与 CIPN 随访',
        '<label>日期<input name="loggedOn" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>ANC (×10⁹/L)<input name="ancVal" type="number" step="0.01"></label>' +
        '<label>CIPN 分度（0–4）<input name="cipnScale" type="number" min="0" max="4" value="0"></label>' +
        '<label>备注<input name="note"></label>',
        function (fd) {
          var payload = { loggedOn: fd.get('loggedOn'), ancVal: fd.get('ancVal') ? Number(fd.get('ancVal')) : null, cipnScale: Number(fd.get('cipnScale')), note: fd.get('note') }
          prof.chemoNeuroLogs = prof.chemoNeuroLogs || []
          prof.chemoNeuroLogs.push(payload)
          persistRecord('chemo_neuro', payload, false)
          render()
          toast('已记录骨髓与 CIPN 随访')
        })
    } else if (act === 'add-late-tox') {
      openDialog('记录心肺与甲功随访',
        '<label>日期<input name="loggedOn" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>LVEF (%)<input name="lvefPct" type="number" step="1"></label>' +
        '<label>DLCO (%)<input name="dlcoPct" type="number" step="1"></label>' +
        '<label>TSH (mIU/L)<input name="tshVal" type="number" step="0.01"></label>' +
        '<label>备注<input name="note"></label>',
        function (fd) {
          var payload = { loggedOn: fd.get('loggedOn'), lvefPct: fd.get('lvefPct') ? Number(fd.get('lvefPct')) : null, dlcoPct: fd.get('dlcoPct') ? Number(fd.get('dlcoPct')) : null, tshVal: fd.get('tshVal') ? Number(fd.get('tshVal')) : null, note: fd.get('note') }
          prof.lateToxicityLogs = prof.lateToxicityLogs || []
          prof.lateToxicityLogs.push(payload)
          persistRecord('late_toxicity', payload, false)
          render()
          toast('已记录远期随访')
        })
    } else if (act === 'add-gonadal') {
      openDialog('记录生殖储备与生长发育',
        '<label>日期<input name="loggedOn" type="date" required value="' + esc(data().TODAY || '2026-11-26') + '"></label>' +
        '<label>FSH (IU/L)<input name="fshVal" type="number" step="0.1"></label>' +
        '<label>身高 (cm)<input name="heightCm" type="number" step="0.1"></label>' +
        '<label>身高 SDS<input name="heightSds" type="number" step="0.01"></label>',
        function (fd) {
          var payload = { loggedOn: fd.get('loggedOn'), fshVal: fd.get('fshVal') ? Number(fd.get('fshVal')) : null, heightCm: fd.get('heightCm') ? Number(fd.get('heightCm')) : null, heightSds: fd.get('heightSds') ? Number(fd.get('heightSds')) : null }
          prof.gonadalGrowthLogs = prof.gonadalGrowthLogs || []
          prof.gonadalGrowthLogs.push(payload)
          persistRecord('gonadal_growth', payload, false)
          render()
          toast('已记录生殖与生长随访')
        })
    } else if (act === 'add-visit-q') {
      openDialog('添加复诊问题',
        '<label>问题内容<textarea name="content" rows="3" required></textarea></label>' +
        '<label>来源备注<input name="sourceRef" value="家长复诊整理"></label>',
        function (fd) {
          var payload = { itemKind: 'question', content: fd.get('content'), sourceRef: fd.get('sourceRef'), selectedForExport: true, addedOn: data().TODAY || '2026-11-26' }
          prof.visitPrep = prof.visitPrep || []
          prof.visitPrep.push(payload)
          persistRecord('visit_prep', payload, false)
          render()
          toast('已添加复诊问题')
        })
    } else if (act === 'add-feeling') {
      openDialog('记一条私密日记（is_private=1）',
        '<label>主题<input name="topic" placeholder="例如：返校适应"></label>' +
        '<label>内容（绝不进入导出或 AI）<textarea name="body" rows="3" required></textarea></label>',
        function (fd) {
          var payload = { kind: 'diary', notedOn: data().TODAY || '2026-11-26', topic: fd.get('topic'), body: fd.get('body'), author: '家长/本人', private: true }
          prof.feelings = prof.feelings || []
          prof.feelings.push(payload)
          persistRecord('feelings', payload, true)
          render()
          toast('已保存至私密隔离区')
        })
    } else if (act === 'send-summary-ai') {
      var p = prof.pathology || {}
      var text = '请帮我整理以下脱敏后的儿童霍奇金淋巴瘤公开随访记录，列出复诊时可向主诊医生核对的问题（不要做诊断或推荐用药）：\n' +
        '档案：' + prof.name + '\n' +
        '病理与分期原话：' + (p.whoSubtypeVerbatim || '无') + ' / ' + (p.annArborCode || '无') + ' / ' + (p.cohortTierVerbatim || '无')
      sendDraftToAgent(text)
    } else if (act === 'toggle-episodes') {
      state.showEpisodes = !state.showEpisodes
      renderMain()
    } else if (act === 'toggle-range') {
      state.range = state.range === 'all' ? '90d' : 'all'
      renderMain()
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-nav]')
      if (navBtn) {
        state.page = navBtn.getAttribute('data-nav')
        render()
        return
      }
      var subBtn = e.target.closest('[data-sub]')
      if (subBtn) {
        state.sub[state.page] = subBtn.getAttribute('data-sub')
        render()
        return
      }
      var flipCard = e.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }
      var togMet = e.target.closest('[data-toggle-metric]')
      if (togMet) {
        var mk = togMet.getAttribute('data-toggle-metric')
        var idx = state.sel.indexOf(mk)
        if (idx >= 0) { if (state.sel.length > 1) state.sel.splice(idx, 1) }
        else state.sel.push(mk)
        renderMain()
        return
      }
      var togTrial = e.target.closest('[data-toggle-trial]')
      if (togTrial) {
        var nct = togTrial.getAttribute('data-toggle-trial')
        var p = currentProfile()
        p.savedTrials = p.savedTrials || []
        var ti = p.savedTrials.indexOf(nct)
        if (ti >= 0) p.savedTrials.splice(ti, 1)
        else p.savedTrials.push(nct)
        renderMain()
        return
      }
      var actEl = e.target.closest('[data-action]')
      if (actEl) {
        handleAction(actEl.getAttribute('data-action'))
        return
      }
    })

    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'profile-select') {
        state.profileId = e.target.value
        render()
      } else if (e.target && e.target.id === 'trial-scenario') {
        state.trialPrefs.scenario = e.target.value
        renderMain()
      } else if (e.target && e.target.id === 'trial-region') {
        state.trialPrefs.region = e.target.value
        renderMain()
      }
    })

    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'trial-kw') {
        state.trialKw = e.target.value
        renderMain()
      }
    })

    var btnTheme = $('#btn-theme')
    if (btnTheme) btnTheme.onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    var btnFont = $('#btn-font')
    if (btnFont) btnFont.onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large-font', state.largeFont)
    }
    var agentToggle = $('#agent-toggle')
    if (agentToggle) agentToggle.onclick = function () {
      var pane = $('#agent-pane')
      if (pane) pane.classList.toggle('collapsed')
      postToHost('pedhl:agent-open')
    }
    var btnAgentClose = $('#btn-agent-close')
    if (btnAgentClose) btnAgentClose.onclick = function () {
      var pane = $('#agent-pane')
      if (pane) pane.classList.add('collapsed')
    }
    var dlgCancel = $('#dialog-cancel'), dlgClose = $('#dialog-close'), dlg = $('#dialog')
    if (dlgCancel && dlg) dlgCancel.onclick = function () { dlg.close() }
    if (dlgClose && dlg) dlgClose.onclick = function () { dlg.close() }
  }

  global.PEDHL_APP = {
    state: state,
    render: render,
    APP_INFO: APP_INFO
  }

  bindEvents()
  render()
})(typeof globalThis !== 'undefined' ? globalThis : window)


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.PEDHL_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.PEDHL_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    var app = window.PEDHL_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[pedhlpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.PEDHL_APP) {
      window.PEDHL_APP.state.trialRecords = t.records
      if (t.total) window.PEDHL_APP.state.trialSnapshotTotal = t.total
      if (window.PEDHL_APP.state.page === 'trials') window.PEDHL_APP.render()
    }
  }).catch(function () {})
})()
