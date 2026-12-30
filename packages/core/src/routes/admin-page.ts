/**
 * The admin page: one self-contained HTML document (no external assets, so it
 * works on hosts without internet access). The page script must not contain
 * backticks or dollar-brace sequences because it lives in a template literal.
 */

export const ADMIN_PAGE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>kiro2api 后台</title>
<style>
:root {
  --bg: #f5f6f8; --panel: #ffffff; --text: #1d2129; --muted: #6b7280; --line: #e5e7eb;
  --accent: #2563eb; --accent-text: #ffffff; --ok: #15803d; --warn: #b45309; --bad: #b91c1c;
  --chip-ok: #dcfce7; --chip-warn: #fef3c7; --chip-bad: #fee2e2; --bar: #e5e7eb; --row-hover: #f9fafb;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #111318; --panel: #1a1d24; --text: #e5e7eb; --muted: #9ca3af; --line: #2b303b;
    --accent: #3b82f6; --accent-text: #ffffff; --ok: #4ade80; --warn: #fbbf24; --bad: #f87171;
    --chip-ok: #14532d; --chip-warn: #78350f; --chip-bad: #7f1d1d; --bar: #2b303b; --row-hover: #20242c;
  }
}
* { box-sizing: border-box; }
html { overflow-y: scroll; }
body { margin: 0; background: var(--bg); color: var(--text);
  font: 14px/1.5 system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
main { max-width: 1180px; margin: 0 auto; padding: 20px 16px 48px; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
h1 { font-size: 20px; margin: 0; font-weight: 650; }
h2 { font-size: 15px; margin: 0 0 12px; font-weight: 600; }
.spacer { flex: 1; }
.panel { background: var(--panel); border: 1px solid var(--line); border-radius: 10px; padding: 16px; margin-bottom: 16px; }
.stats { display: flex; flex-wrap: wrap; gap: 8px; }
.stat { padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); }
.stat b { color: var(--text); }
input, textarea, select { font: inherit; color: inherit; background: var(--bg); border: 1px solid var(--line);
  border-radius: 6px; padding: 7px 9px; }
textarea { width: 100%; min-height: 120px; font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
button { font: inherit; border: 1px solid var(--line); background: var(--panel); color: var(--text);
  border-radius: 6px; padding: 6px 12px; cursor: pointer; }
button:hover { border-color: var(--accent); }
button.primary { background: var(--accent); color: var(--accent-text); border-color: var(--accent); }
button.danger { color: var(--bad); }
button:disabled { opacity: .5; cursor: default; }
.tabs { display: flex; gap: 4px; margin-bottom: 12px; border-bottom: 1px solid var(--line); }
.tab { border: none; border-bottom: 2px solid transparent; border-radius: 0; background: none; padding: 6px 12px; color: var(--muted); }
.tab.active { color: var(--text); border-bottom-color: var(--accent); }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
.row label { color: var(--muted); min-width: 72px; }
.row input { flex: 1; min-width: 200px; }
.hint { color: var(--muted); font-size: 12px; margin: 6px 0 0; }
.login-box { margin-top: 12px; padding: 12px; border: 1px dashed var(--line); border-radius: 8px; }
.code { font: 600 26px/1.2 ui-monospace, Consolas, monospace; letter-spacing: 3px; margin: 6px 0; }
.msg { margin-top: 10px; white-space: pre-wrap; word-break: break-word; }
.msg.ok { color: var(--ok); } .msg.bad { color: var(--bad); }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 900px; }
th, td { text-align: left; padding: 8px 6px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { color: var(--muted); font-weight: 500; font-size: 12px; }
td .sub { color: var(--muted); font-size: 12px; }
.chip { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 12px; }
.chip.ok { background: var(--chip-ok); color: var(--ok); }
.chip.cooling { background: var(--chip-warn); color: var(--warn); }
.chip.disabled { background: var(--chip-bad); color: var(--bad); }
.bar { height: 6px; border-radius: 3px; background: var(--bar); overflow: hidden; margin-top: 4px; width: 120px; }
.bar i { display: block; height: 100%; background: var(--accent); }
.plus { color: var(--ok); font-weight: 600; margin-left: 4px; }
.actions { display: flex; gap: 4px; flex-wrap: wrap; }
.actions button { padding: 3px 8px; font-size: 12px; }
.empty { color: var(--muted); padding: 16px 0; text-align: center; }
#auth { max-width: 420px; margin: 80px auto; }
.conn { display: grid; grid-template-columns: max-content 1fr; gap: 8px 16px; align-items: center; }
.conn-label { color: var(--muted); }
.conn-value { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
.conn-value code { font: 13px/1.4 ui-monospace, Consolas, monospace; background: var(--bg); border: 1px solid var(--line);
  border-radius: 6px; padding: 4px 8px; word-break: break-all; }
.conn-value button { padding: 3px 10px; font-size: 12px; }
.models { display: flex; flex-wrap: wrap; gap: 4px; }
.models span { font: 12px ui-monospace, Consolas, monospace; padding: 1px 6px; border: 1px solid var(--line); border-radius: 4px; color: var(--muted); }
@media (max-width: 640px) { .conn { grid-template-columns: 1fr; } }
.nav { display: flex; gap: 4px; }
.nav button { border: none; background: none; padding: 6px 12px; color: var(--muted); }
.nav button.active { background: var(--panel); color: var(--text); box-shadow: 0 0 0 1px var(--line); }
.panel-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 12px; }
.panel-head h2 { margin: 0; }
.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 6px; overflow-x: auto; max-width: 100%; }
.seg button { border: none; border-radius: 0; padding: 5px 12px; background: var(--panel); color: var(--muted); white-space: nowrap; }
.seg button + button { border-left: 1px solid var(--line); }
.seg button.active { background: var(--accent); color: var(--accent-text); }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.card { border: 1px solid var(--line); border-radius: 8px; padding: 10px 12px; }
.card .k { color: var(--muted); font-size: 12px; }
.card .v { font-size: 20px; font-weight: 650; font-variant-numeric: tabular-nums; margin-top: 2px; }
.card .s { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.custom { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: -2px 0 12px; }
.custom input { padding: 4px 6px; }
.window { color: var(--muted); font-size: 13px; margin: 0 0 10px; }
.window b { color: var(--text); font-weight: 600; }
.chart { display: flex; align-items: flex-end; gap: 2px; height: 140px; border-bottom: 1px solid var(--line); margin-top: 6px; }
.chart .col { flex: 1 1 0; min-width: 0; height: 100%; position: relative; display: flex; align-items: flex-end; cursor: pointer; border-radius: 3px 3px 0 0; }
.chart .col:hover { background: var(--row-hover); }
.chart .col i { display: block; width: 100%; min-height: 1px; background: var(--accent); opacity: .75; border-radius: 2px 2px 0 0; }
.chart .col:hover i { opacity: 1; }
.chart .col b { position: absolute; left: 0; right: 0; height: 3px; background: var(--ok); border-radius: 2px; }
.axis { display: flex; justify-content: space-between; color: var(--muted); font-size: 12px; margin-top: 4px; font-variant-numeric: tabular-nums; }
.legend { display: flex; flex-wrap: wrap; gap: 14px; color: var(--muted); font-size: 12px; margin-left: auto; }
.legend span::before { content: ""; display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; vertical-align: -1px; }
.legend .lc::before { background: var(--accent); opacity: .75; }
.legend .lh::before { background: var(--ok); height: 3px; vertical-align: 3px; }
table.accts { min-width: 760px; }
table.accts th.n, table.accts td.n { text-align: right; font-variant-numeric: tabular-nums; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px; }
.filters input[type=search] { min-width: 220px; flex: 1; max-width: 320px; }
.filters label.chk { color: var(--muted); display: inline-flex; gap: 4px; align-items: center; }
table.logs { min-width: 1100px; }
table.logs th, table.logs td { padding: 7px 6px; white-space: nowrap; }
table.logs th.n, table.logs td.n { text-align: right; font-variant-numeric: tabular-nums; }
table.logs tr.r { cursor: pointer; }
table.logs tr.r:hover, table.logs tr.r.open { background: var(--row-hover); }
table.logs td.est { color: var(--muted); }
table.logs tr.detail td { background: var(--row-hover); white-space: normal; padding: 10px 14px 14px; }
.chip.bad { background: var(--chip-bad); color: var(--bad); }
.mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; }
.slow { color: var(--warn); }
.kv { display: grid; grid-template-columns: max-content 1fr max-content 1fr; gap: 4px 16px; font-size: 13px; }
.kv .k { color: var(--muted); }
.kv .v { word-break: break-all; }
.kv .err { color: var(--bad); white-space: pre-wrap; }
@media (max-width: 760px) { .kv { grid-template-columns: max-content 1fr; } }
.pager { display: flex; gap: 8px; align-items: center; justify-content: flex-end; margin-top: 10px; color: var(--muted); }
th.act, td.act { width: 1%; white-space: nowrap; text-align: right; }
.acts { display: inline-flex; gap: 10px; align-items: center; }
.mcount { cursor: help; border-bottom: 1px dotted currentColor; }
.acts .more { padding: 3px 8px; font-size: 12px; font-weight: 700; letter-spacing: 1px; line-height: 1.2; }
.switch { position: relative; display: inline-block; width: 36px; height: 20px; flex: none; cursor: pointer; }
.switch input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; cursor: pointer; }
.switch .track { position: absolute; inset: 0; border-radius: 999px; background: var(--bar); transition: background .15s; }
.switch .track::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.3); transition: transform .15s; }
.switch input:checked + .track { background: var(--ok); }
.switch input:checked + .track::after { transform: translateX(16px); }
.switch input:focus-visible + .track { outline: 2px solid var(--accent); outline-offset: 2px; }
.switch input:disabled + .track { opacity: .5; }
.menu { position: fixed; z-index: 40; min-width: 150px; background: var(--panel); border: 1px solid var(--line);
  border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,.18); padding: 4px; }
.menu button { display: block; width: 100%; text-align: left; border: none; background: none; border-radius: 5px; padding: 6px 10px; font-size: 13px; }
.menu button:hover { background: var(--row-hover); }
.menu hr { border: none; border-top: 1px solid var(--line); margin: 4px 0; }
.menu .danger { color: var(--bad); }
.mask { position: fixed; inset: 0; background: rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center; z-index: 50; }
.dialog { background: var(--panel); border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,.25); width: min(560px, calc(100% - 32px)); padding: 18px; }
.dialog h3 { margin: 0 0 8px; font-size: 16px; }
.warnbox { background: var(--chip-warn); color: var(--warn); border-radius: 8px; padding: 10px 12px; font-size: 13px; margin: 10px 0; }
.warnbox ul { margin: 4px 0 0; padding-left: 18px; }
.preview { font: 12px/1.5 ui-monospace, Consolas, monospace; background: var(--bg); border: 1px solid var(--line); border-radius: 6px;
  padding: 8px 10px; white-space: pre; overflow: auto; max-height: 220px; margin: 0; }
.dialog .btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
.drop { border: 1.5px dashed var(--line); border-radius: 8px; padding: 12px 14px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 8px; }
.drop.over { border-color: var(--accent); background: var(--row-hover); }
.files { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
.files span { font: 12px ui-monospace, Consolas, monospace; padding: 2px 8px; border: 1px solid var(--line); border-radius: 999px; color: var(--muted); }
.toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: var(--text); color: var(--panel);
  padding: 8px 14px; border-radius: 8px; font-size: 13px; z-index: 60; }
.egress-sel { padding: 3px 6px; font-size: 12px; }
table.egress { min-width: 760px; }
.egress-add { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 12px; }
.egress-add #egName { width: 160px; }
.egress-add #egLink { flex: 1; min-width: 260px; }
table.egress td.n, table.egress th.n { text-align: right; font-variant-numeric: tabular-nums; }
.hidden { display: none !important; }
a { color: var(--accent); }
</style>
</head>
<body>
<main>
  <section id="auth" class="panel hidden">
    <h2>输入管理密钥</h2>
    <p class="hint">即服务端环境变量 KIRO2CLAUDE_ADMIN_KEY 的值，只保存在本浏览器。</p>
    <div class="row"><input id="keyInput" type="password" autocomplete="current-password" placeholder="管理密钥"></div>
    <button class="primary" id="keySave">进入</button>
    <div id="authMsg" class="msg bad"></div>
  </section>

  <div id="app" class="hidden">
    <header>
      <h1>kiro2api</h1>
      <nav class="nav hidden" id="nav">
        <button data-view="pool" class="active">账号池</button>
        <button data-view="logs">请求日志</button>
      </nav>
      <div class="stats" id="stats"></div>
      <div class="spacer"></div>
      <button id="logout">退出</button>
    </header>

    <div id="logsView" class="hidden">
      <section class="panel">
        <div class="panel-head">
          <h2>汇总</h2>
          <div class="seg" id="lRange">
            <button data-range="1h">最近 1 小时</button>
            <button data-range="today" class="active">今天</button>
            <button data-range="yesterday">昨天</button>
            <button data-range="7d">最近 7 天</button>
            <button data-range="30d">最近 30 天</button>
            <button data-range="custom">自定义</button>
          </div>
        </div>
        <div class="custom hidden" id="lCustom">
          <input type="datetime-local" id="lFrom" aria-label="开始时间"> <span class="hint" style="margin:0">到</span>
          <input type="datetime-local" id="lTo" aria-label="结束时间">
          <button id="lApply" class="primary">应用</button>
          <span class="hint" style="margin:0">结束时间留空 = 到现在</span>
        </div>
        <p class="window" id="lWindow"></p>
        <div class="cards" id="lCards"></div>
        <p class="hint" id="lHint">总输入是每次发给上游的整段 prompt。缓存读是其中上游能直接复用的部分：同一个账号 5 分钟内发过同样的开头，就按命中算；其余算缓存写。这些数由网关自己记账，不再从 credits 反推。冷启动 = prompt 超过 5K 但缓存读不到 10% 的请求，多半是闲置超过 5 分钟、新开会话或上下文压缩。credits 是上游实际扣的数。范围和下方的账号、模型筛选同时作用于汇总、图表、账号表和请求列表。</p>
      </section>

      <section class="panel">
        <div class="panel-head">
          <h2>趋势</h2>
          <div class="legend"><span class="lc">credits（柱高）</span><span class="lh">缓存命中率（绿线，顶部 = 100%）</span></div>
        </div>
        <div class="chart" id="lChart"></div>
        <div class="axis" id="lAxis"></div>
        <p class="hint">鼠标停在柱子上看这一段的数字，点击把统计范围缩到这一段。</p>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>按账号</h2></div>
        <div class="table-wrap">
          <table class="accts">
            <thead><tr>
              <th>账号</th><th class="n">请求</th><th class="n">失败</th><th class="n">总输入</th><th class="n">命中率</th>
              <th class="n">输出</th><th class="n">credits</th><th class="n">冷启动</th><th class="n">平均首字</th>
            </tr></thead>
            <tbody id="lAccts"></tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head"><h2>请求列表</h2></div>
        <div class="filters">
          <select id="lAccount"><option value="">全部账号</option></select>
          <select id="lModel"><option value="">全部模型</option></select>
          <select id="lStatus">
            <option value="">全部状态</option>
            <option value="ok">成功</option>
            <option value="error">失败</option>
          </select>
          <input id="lSearch" type="search" placeholder="搜索请求 ID / IP / User-Agent">
          <div class="spacer"></div>
          <label class="chk"><input type="checkbox" id="lAuto" checked> 自动刷新</label>
          <button id="lRefresh">刷新</button>
        </div>
        <div class="table-wrap">
          <table class="logs">
            <thead><tr>
              <th>时间</th><th>账号</th><th>模型</th><th>状态</th>
              <th class="n">总耗时</th><th class="n">首字</th>
              <th class="n">总输入</th><th class="n">缓存读</th><th class="n">缓存写</th><th class="n">输出</th>
              <th class="n">credits</th><th>客户端</th>
            </tr></thead>
            <tbody id="lRows"></tbody>
          </table>
        </div>
        <div class="pager">
          <span id="lPageInfo"></span>
          <button id="lPrev">上一页</button>
          <button id="lNext">下一页</button>
        </div>
        <p class="hint">点击一行查看详情。只记录元数据，不记录请求和回复的正文。灰色的缓存数是改版前的旧记录，按 credits 反推，只作参考。</p>
      </section>
    </div>

    <div id="poolView">
    <section class="panel">
      <h2>接入信息</h2>
      <div class="conn">
        <div class="conn-label">Claude 格式 Base URL</div>
        <div class="conn-value"><code id="cClaude"></code><button data-copy="cClaude">复制</button></div>
        <div class="conn-label">OpenAI 格式 Base URL</div>
        <div class="conn-value"><code id="cOpenai"></code><button data-copy="cOpenai">复制</button></div>
        <div class="conn-label">API Key</div>
        <div class="conn-value"><code id="cKey">••••••••••••••••</code><button id="cKeyShow">显示</button><button data-copy="cKey">复制</button></div>
        <div class="conn-label">可用模型</div>
        <div class="conn-value"><span id="cModels" class="models"></span></div>
      </div>
      <p class="hint">Claude Code 等 Anthropic 客户端填 Claude 格式地址（客户端会自动补 /v1/messages）；New API 选 Anthropic Claude 类型的渠道，填同一个地址和 API Key。思考由客户端的请求参数决定，模型名后面加不加 -thinking 都一样。API Key 由服务端环境变量 KIRO2CLAUDE_API_KEY 决定，要更换请在 Portainer 的 stack 里改这个变量。</p>
    </section>

    <section class="panel">
      <h2>添加账号</h2>
      <div class="tabs">
        <button class="tab active" data-tab="builder">Builder ID 登录</button>
        <button class="tab" data-tab="idc">IAM Identity Center 登录</button>
        <button class="tab" data-tab="paste">粘贴或上传凭据</button>
      </div>

      <div data-pane="builder">
        <div class="row"><label>备注名</label><input id="bName" placeholder="可选，留空就用账号邮箱"></div>
        <button class="primary" id="bStart">开始登录</button>
        <p class="hint">点击后会给出一个验证码和链接。用任意浏览器打开链接、登录 AWS Builder ID 并确认，页面会自动完成添加。</p>
      </div>

      <div data-pane="idc" class="hidden">
        <div class="row"><label>Start URL</label><input id="iUrl" placeholder="https://xxx.awsapps.com/start"></div>
        <div class="row"><label>Region</label><input id="iRegion" value="us-east-1"></div>
        <div class="row"><label>备注名</label><input id="iName" placeholder="可选，留空就用账号邮箱"></div>
        <button class="primary" id="iStart">开始登录</button>
        <p class="hint">企业或学校的 IAM Identity Center 账号。Start URL 和 Region 由管理员提供。</p>
      </div>

      <div data-pane="paste" class="hidden">
        <div class="drop" id="pDrop">
          <button id="pPick">选择文件</button>
          <span class="hint" style="margin:0">或把 .json 文件拖到这里，可以一次选多个</span>
          <input type="file" id="pFile" accept=".json,application/json" multiple class="hidden">
        </div>
        <div class="files" id="pFiles"></div>
        <textarea id="pText" placeholder='粘贴 JSON，例如从另一台 kiro2api 导出的账号文件、kiro.rs 的 credentials.json，或 kiro-cli / Kiro IDE 的 token 文件加上注册文件（可以前后连着粘贴）'></textarea>
        <div class="row" style="margin-top:8px"><label>备注名</label><input id="pName" placeholder="可选，只对单个账号生效；导出的文件里自带名字"></div>
        <button class="primary" id="pImport">导入</button>
        <p class="hint">选中的文件内容会填进上面的文本框，确认后再点导入。需要 refreshToken 加 clientId / clientSecret。GitHub、Google 社交登录的账号不支持。</p>
      </div>

      <div id="loginBox" class="login-box hidden">
        <div>用任意浏览器打开这个链接（点开或复制都行）：</div>
        <div class="conn-value"><a id="loginLink" target="_blank" rel="noopener noreferrer" style="word-break:break-all"></a><button data-copy="loginLink">复制链接</button></div>
        <div style="margin-top:8px">确认验证码：</div>
        <div class="conn-value"><div class="code" id="loginCode"></div><button data-copy="loginCode">复制</button></div>
        <div class="sub" id="loginState"></div>
        <button id="loginCancel" style="margin-top:8px">取消</button>
      </div>
      <div id="addMsg" class="msg"></div>
    </section>

    <section class="panel" id="egressPanel">
      <div class="panel-head">
        <h2>出口分流</h2>
        <div class="spacer"></div>
        <button id="egressTest">测试出口</button>
        <button id="egressBalance" class="primary">均分启用的账号</button>
      </div>
      <div class="table-wrap">
        <table class="egress">
          <thead><tr>
            <th>名称</th><th>节点</th><th class="n">启用账号</th><th class="n">全部账号</th><th>状态</th><th>出口 IP</th><th class="n">延迟</th><th class="act">操作</th>
          </tr></thead>
          <tbody id="egressRows"></tbody>
        </table>
      </div>
      <div class="egress-add">
        <input id="egName" placeholder="名称，比如 新加坡1" maxlength="32" aria-label="出口名称">
        <input id="egLink" placeholder="粘贴 vless://… 或 socks5://… 链接" autocomplete="off" spellcheck="false" aria-label="代理链接">
        <button id="egAdd" class="primary">添加出口</button>
      </div>
      <div id="egMsg" class="msg"></div>
      <p class="hint">添加：填名称、粘贴节点链接（vless:// 或 socks5://），点「添加出口」，能连上才会保存。删除出口时，它上面的号自动分到账号最少的出口。每个账号的全部上游请求（对话、刷新 token、查额度、登录）都从它自己的出口发出。「均分」只动启用中的账号，尽量少挪动；新加的号和到期自动启用的号会分到账号最少的出口。出口连不上时，它上面的号暂停 30 秒、请求换到别的号，不会改走直连。单个账号的出口在下面账号列表里改。</p>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>账号列表</h2>
        <div class="spacer"></div>
        <button id="refreshAll">刷新全部额度</button>
        <button id="exportAll">导出全部</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>名称</th><th>状态</th><th>额度</th><th>请求 / 失败</th><th>已用 credits</th><th>最近使用</th><th>来源</th><th>出口</th><th class="act">操作</th>
          </tr></thead>
          <tbody id="rows"></tbody>
        </table>
      </div>
    </section>
    </div>
  </div>
</main>
<div id="exportMask" class="mask hidden">
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="xTitle">
    <h3 id="xTitle"></h3>
    <div class="hint" style="margin:0" id="xDesc"></div>
    <div class="warnbox">
      文件里有 refreshToken 和 clientSecret 的明文，拿到文件的人就能用这些账号。
      <ul>
        <li>不要发到群里、网盘或代码仓库。</li>
        <li>同一个账号不要在两台 kiro2api 上同时用：一边刷新 token 后，另一边的旧 token 可能失效。</li>
      </ul>
    </div>
    <pre class="preview" id="xPreview"></pre>
    <div class="btns">
      <button id="xCancel">取消</button>
      <button id="xCopy">复制</button>
      <button class="primary" id="xDownload">下载 JSON</button>
    </div>
  </div>
</div>
<div id="toast" class="toast hidden"></div>
<script>
(function () {
  var KEY_STORE = 'kiro2api.adminKey';
  var key = '';
  try { key = localStorage.getItem(KEY_STORE) || ''; } catch (e) {}
  var loginId = null;
  var loginTimer = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtNum(n) { return n == null ? '-' : (Math.round(n * 100) / 100).toLocaleString(); }
  function fmtTime(s) {
    if (!s) return '-';
    var d = new Date(s); var diff = (Date.now() - d.getTime()) / 1000;
    if (diff >= 0 && diff < 60) return '刚刚';
    if (diff >= 0 && diff < 3600) return Math.floor(diff / 60) + ' 分钟前';
    if (diff >= 0 && diff < 86400) return Math.floor(diff / 3600) + ' 小时前';
    return d.toLocaleString();
  }
  function fmtUntil(s) {
    var sec = Math.max(0, Math.round((new Date(s).getTime() - Date.now()) / 1000));
    if (sec < 60) return sec + ' 秒';
    if (sec < 3600) return Math.ceil(sec / 60) + ' 分钟';
    return (Math.round(sec / 360) / 10) + ' 小时';
  }

  function api(method, path, body) {
    var opts = { method: method, headers: { 'authorization': 'Bearer ' + key } };
    if (body !== undefined) { opts.headers['content-type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(location.pathname.replace(/\\/+$/, '') + '/api' + path, opts).then(function (r) {
      return r.text().then(function (t) {
        var data = {}; try { data = t ? JSON.parse(t) : {}; } catch (e) { data = { error: t }; }
        if (r.status === 401) { showAuth('密钥不正确'); throw new Error('unauthorized'); }
        if (!r.ok) throw new Error((data.error && (data.error.message || data.error)) || ('HTTP ' + r.status));
        return data;
      });
    });
  }

  function showAuth(msg) {
    $('app').classList.add('hidden'); $('auth').classList.remove('hidden');
    $('authMsg').textContent = msg || '';
  }
  function showApp() {
    $('auth').classList.add('hidden'); $('app').classList.remove('hidden');
    loadConnection();
    load();
  }
  function setMsg(text, ok) {
    var m = $('addMsg'); m.textContent = text || ''; m.className = 'msg ' + (ok ? 'ok' : 'bad');
  }

  var SOURCE = { 'builder-id': 'Builder ID', 'idc': 'IdC', 'import': '导入', 'kiro-cli': 'kiro-cli SQLite' };
  var egressList = [];
  var egressProbe = {};
  function egressById(id) {
    for (var i = 0; i < egressList.length; i++) if (egressList[i].id === id) return egressList[i];
    return null;
  }
  function egressLabel(id) { var e = egressById(id); return e ? e.name : (id === 'direct' ? '直连' : id); }
  function egressCell(a) {
    if (egressList.length <= 1) return '<span class="sub">直连</span>';
    var known = !!egressById(a.egress);
    var sel = '<select class="egress-sel" data-act="egress" data-id="' + esc(a.id) + '" aria-label="' + esc(a.name) + ' 的出口">'
      + (known ? '' : '<option value="" selected>（已删除）</option>')
      + egressList.map(function (e) {
        return '<option value="' + esc(e.id) + '"' + (e.id === a.egress ? ' selected' : '') + '>' + esc(e.name) + '</option>';
      }).join('') + '</select>';
    return sel + (a.egressDownUntil ? '<div class="sub" style="color:var(--bad)">出口不通，' + fmtUntil(a.egressDownUntil) + '后重试</div>' : '');
  }
  function renderEgress() {
    $('egressRows').innerHTML = egressList.map(function (e) {
      var p = egressProbe[e.id];
      var st = !e.ready ? '<span class="chip disabled">未运行</span><div class="sub" title="' + esc(e.error) + '">' + esc((e.error || '正在启动').slice(0, 60)) + '</div>'
        : e.downUntil ? '<span class="chip disabled">暂停</span><div class="sub">连接失败，' + fmtUntil(e.downUntil) + '后重试</div>'
        : p && !p.ok ? '<span class="chip disabled">不通</span><div class="sub" title="' + esc(p.error) + '">' + esc((p.error || '').slice(0, 60)) + '</div>'
        : p && p.ok ? '<span class="chip ok">正常</span>' : '<span class="sub">未测试</span>';
      var acts = e.kind === 'direct' ? '' : '<button data-eg="rename" data-id="' + esc(e.id) + '">改名</button> '
        + '<button data-eg="link" data-id="' + esc(e.id) + '">换链接</button> '
        + '<button data-eg="delete" data-id="' + esc(e.id) + '" class="danger">删除</button>';
      return '<tr><td><b>' + esc(e.name) + '</b></td>'
        + '<td class="mono">' + esc(e.summary) + '</td>'
        + '<td class="n">' + e.enabled + '</td><td class="n">' + e.total + '</td>'
        + '<td>' + st + '</td>'
        + '<td class="mono">' + esc(p && p.ip ? p.ip : '-') + '</td>'
        + '<td class="n">' + (p && p.ms != null ? fmtMs(p.ms) : '-') + '</td>'
        + '<td class="act">' + acts + '</td></tr>';
    }).join('');
  }
  var accountsById = {};

  function render(accounts) {
    accountsById = {};
    accounts.forEach(function (a) { accountsById[a.id] = a; });
    var tb = $('rows');
    if (!accounts.length) { tb.innerHTML = '<tr><td colspan="9" class="empty">还没有账号，在上面添加一个。</td></tr>'; return; }
    tb.innerHTML = accounts.map(function (a) {
      var st = a.status === 'ok' ? (a.quotaCheckFailed ? '<span class="chip cooling">额度查询失败</span>' : '<span class="chip ok">可用</span>')
        : a.status === 'cooling' ? '<span class="chip cooling">冷却中</span><div class="sub">' + esc(a.cooldownReason) + '，' + fmtUntil(a.cooldownUntil) + '后恢复</div>'
        : '<span class="chip disabled">已停用</span>' + (a.disabledReason ? '<div class="sub">' + esc(a.disabledReason) + '</div>' : '')
          + (a.autoEnableAt ? '<div class="sub" title="上游额度重置时间 ' + esc(new Date(a.autoEnableAt).toLocaleString()) + '；也可随时手动启用">' + fmtUntil(a.autoEnableAt) + '后自动启用</div>' : '');
      if (a.stats.lastError && a.status === 'ok') st += '<div class="sub" title="' + esc(a.stats.lastError) + '">上次错误 ' + fmtTime(a.stats.lastErrorAt) + '</div>';
      if (a.throttles) a.throttles.forEach(function (t) { st += '<div class="sub">' + (t.model ? esc(t.model) + ' ' : '') + '限速退避，' + fmtUntil(t.until) + '后重试（不换号）</div>'; });
      if (a.inflight) st += '<div class="sub">在途 ' + a.inflight + '</div>';
      var q = a.quotaCheckFailed ? '请重试查额度' : '-';
      if (a.quota) {
        var pct = a.quota.limit > 0 ? Math.min(100, a.quota.current / a.quota.limit * 100) : 0;
        var x = a.quota.extra;
        q = fmtNum(a.quota.current) + ' / ' + fmtNum(a.quota.limit)
          + (x ? '<span class="plus" title="月度额度之外的赠送额度">+' + fmtNum(x.limit - x.current) + '</span>' : '')
          + '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>'
          + (x ? '<div class="sub">额外额度 已用 ' + fmtNum(x.current) + ' / ' + fmtNum(x.limit)
            + (x.expiresAt ? '，' + new Date(x.expiresAt).toLocaleString() + ' 到期' : '') + '</div>' : '')
          + (a.quota.sinceCheck > 0 ? '<div class="sub" title="上次查询后，上游计费事件报的 credits 之和；查额度后归零">查询后已用 ' + fmtNum(a.quota.sinceCheck) + '</div>' : '')
          + '<div class="sub">查询于 ' + fmtTime(a.quota.checkedAt) + '</div>';
      }
      var subParts = [];
      if (a.email && a.email !== a.name) subParts.push(esc(a.email));
      if (a.subscription) subParts.push(esc(a.subscription));
      if (a.models) subParts.push('<span class="mcount" title="' + esc('可用模型：' + a.models.join('、')) + '">' + a.models.length + ' 个模型</span>');
      var name = '<b>' + esc(a.name) + '</b>' + (subParts.length ? '<div class="sub">' + subParts.join(' · ') + '</div>' : '');
      var acts = '<div class="acts">'
        + '<label class="switch" title="' + (a.enabled ? '已启用，点击停用' : '已停用，点击启用') + '">'
        + '<input type="checkbox" data-act="toggle" data-id="' + esc(a.id) + '"' + (a.enabled ? ' checked' : '') + ' aria-label="启用 ' + esc(a.name) + '">'
        + '<span class="track"></span></label>'
        + '<button class="more" data-act="more" data-id="' + esc(a.id) + '" title="更多操作" aria-haspopup="menu">⋯</button>'
        + '</div>';
      return '<tr><td>' + name + '</td><td>' + st + '</td><td>' + q + '</td><td>' + a.stats.requests + ' / ' + a.stats.failures
        + '</td><td>' + fmtNum(a.stats.credits) + '</td><td>' + fmtTime(a.stats.lastUsedAt) + '</td><td>' + esc(SOURCE[a.source] || a.source)
        + (a.region ? '<div class="sub">' + esc(a.region) + '</div>' : '') + '</td><td>' + egressCell(a) + '</td><td class="act">' + acts + '</td></tr>';
    }).join('');
  }

  var apiKey = '';
  var keyShown = false;
  function loadConnection() {
    var root = location.origin;
    $('cClaude').textContent = root + '/claude';
    $('cOpenai').textContent = root + '/openai/v1';
    api('GET', '/connection').then(function (c) {
      apiKey = c.apiKey;
      logsEnabled = Boolean(c.requestLog);
      $('nav').classList.toggle('hidden', !logsEnabled);
      if (logsEnabled && location.hash === '#logs') setView('logs');
      $('cKey').textContent = keyShown ? apiKey : '••••••••••••••••';
      $('cModels').innerHTML = c.models.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('');
    }).catch(function () {});
  }
  $('cKeyShow').onclick = function () {
    keyShown = !keyShown;
    $('cKey').textContent = keyShown ? apiKey : '••••••••••••••••';
    this.textContent = keyShown ? '隐藏' : '显示';
  };
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done); return; }
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta);
  }
  var toastTimer = null;
  function toast(text) {
    var t = $('toast'); t.textContent = text; t.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2000);
  }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-copy');
      var text = id === 'cKey' ? apiKey : $(id).textContent;
      copyText(text, function () { var t = b.textContent; b.textContent = '已复制'; setTimeout(function () { b.textContent = t; }, 1200); });
    });
  });

  function load() {
    return Promise.all([api('GET', '/status'), api('GET', '/accounts'), api('GET', '/egress')]).then(function (r) {
      var s = r[0];
      egressList = r[2].egress || [];
      renderEgress();
      $('stats').innerHTML = '<span class="stat">共 <b>' + s.accounts + '</b></span>'
        + '<span class="stat">可用 <b>' + s.ok + '</b></span>'
        + '<span class="stat">冷却 <b>' + s.cooling + '</b></span>'
        + '<span class="stat">停用 <b>' + s.disabled + '</b></span>'
        + '<span class="stat">总额度 <b>' + fmtNum(s.quota.current) + ' / ' + fmtNum(s.quota.limit) + '</b>'
        + (s.quota.extra && s.quota.extra.limit > 0 ? '<span class="plus">+' + fmtNum(s.quota.extra.limit - s.quota.extra.current) + '</span>' : '')
        + (s.quota.sinceCheck > 0 ? '，查询后已用 <b>' + fmtNum(s.quota.sinceCheck) + '</b>' : '')
        + '</span>';
      render(r[1].accounts);
    }).catch(function (e) { if (e.message !== 'unauthorized') setMsg('加载失败：' + e.message); });
  }

  $('rows').addEventListener('change', function (ev) {
    var sw = ev.target.closest('input[data-act="toggle"]'); if (!sw) return;
    var a = accountsById[sw.getAttribute('data-id')]; if (!a) return;
    var on = sw.checked;
    sw.disabled = true;
    api('PATCH', '/accounts/' + a.id, { enabled: on }).then(function () {
      toast((on ? '已启用「' : '已停用「') + a.name + '」');
      return load();
    }).catch(function (e) {
      sw.checked = !on; sw.disabled = false;
      if (e.message !== 'unauthorized') toast('操作失败：' + e.message);
    });
  });

  $('rows').addEventListener('change', function (ev) {
    var sel = ev.target.closest('select[data-act="egress"]'); if (!sel) return;
    var a = accountsById[sel.getAttribute('data-id')]; if (!a) return;
    var to = sel.value;
    sel.disabled = true;
    api('PATCH', '/accounts/' + a.id, { egress: to }).then(function () {
      toast('「' + a.name + '」改走' + egressLabel(to));
      return load();
    }).catch(function (e) {
      sel.value = a.egress; sel.disabled = false;
      if (e.message !== 'unauthorized') toast('操作失败：' + e.message);
    });
  });
  $('egressTest').onclick = function () {
    var b = this; b.disabled = true; b.textContent = '测试中…';
    api('POST', '/egress/test').then(function (r) {
      egressProbe = {};
      r.results.forEach(function (x) { egressProbe[x.id] = x; });
      var ips = r.results.filter(function (x) { return x.ok; }).map(function (x) { return x.ip; });
      var dup = ips.length !== ips.filter(function (ip, i) { return ips.indexOf(ip) === i; }).length;
      toast(dup ? '注意：有出口的 IP 相同' : '测试完成');
      return load();
    }).catch(function (e) { if (e.message !== 'unauthorized') toast('测试失败：' + e.message); })
      .then(function () { b.disabled = false; b.textContent = '测试出口'; });
  };
  function egMsg(t) { $('egMsg').textContent = t || ''; }
  $('egAdd').onclick = function () {
    var name = $('egName').value.trim(), link = $('egLink').value.trim();
    if (!name || !link) { egMsg('要填名称和链接'); return; }
    var b = this; b.disabled = true; b.textContent = '连接中…'; egMsg('');
    api('POST', '/egress', { name: name, link: link }).then(function (r) {
      $('egName').value = ''; $('egLink').value = '';
      toast('已添加出口「' + r.egress.name + '」，点「均分」把账号分过去');
      return load();
    }).catch(function (e) { if (e.message !== 'unauthorized') egMsg('添加失败：' + e.message); })
      .then(function () { b.disabled = false; b.textContent = '添加出口'; });
  };
  $('egressRows').addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-eg]'); if (!btn) return;
    var e = egressById(btn.getAttribute('data-id')); if (!e) return;
    var act = btn.getAttribute('data-eg');
    var req;
    if (act === 'rename') {
      var n = prompt('新名称', e.name); if (!n || n.trim() === e.name) return;
      req = api('PATCH', '/egress/' + e.id, { name: n.trim() }).then(function () { toast('已改名为「' + n.trim() + '」'); });
    } else if (act === 'link') {
      var l = prompt('粘贴「' + e.name + '」的新链接（vless:// 或 socks5://），上面的账号不变'); if (!l || !l.trim()) return;
      req = api('PATCH', '/egress/' + e.id, { link: l.trim() }).then(function () { toast('「' + e.name + '」已换成新链接'); });
    } else if (act === 'delete') {
      if (!confirm('删除出口「' + e.name + '」？它上面的 ' + e.total + ' 个账号会分到账号最少的出口。')) return;
      req = api('DELETE', '/egress/' + e.id).then(function (r) { toast('已删除，挪动了 ' + r.moved + ' 个启用中的账号'); });
    } else return;
    btn.disabled = true;
    req.then(load).catch(function (err) {
      btn.disabled = false;
      if (err.message !== 'unauthorized') toast('操作失败：' + err.message);
    });
  });
  $('egressBalance').onclick = function () {
    var n = egressList.length;
    var total = egressList.reduce(function (sum, e) { return sum + e.enabled; }, 0);
    if (!confirm('把 ' + total + ' 个启用中的账号平均分到 ' + n + ' 个出口？已经在合适出口上的号不会动。')) return;
    var b = this; b.disabled = true;
    api('POST', '/egress/balance').then(function (r) {
      toast('已均分，挪动了 ' + r.moved + ' 个账号');
      return load();
    }).catch(function (e) { if (e.message !== 'unauthorized') toast('操作失败：' + e.message); })
      .then(function () { b.disabled = false; });
  };

  // ---------- 「⋯」菜单 ----------
  var menuFor = null;
  function closeMenu() {
    var m = document.querySelector('.menu'); if (m) m.remove();
    menuFor = null;
  }
  function openMenu(anchor, a) {
    closeMenu();
    menuFor = a.id;
    var m = document.createElement('div');
    m.className = 'menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<button data-menu="quota">查额度</button>'
      + '<button data-menu="rename">改名</button>'
      + '<button data-menu="export">导出 JSON</button>'
      + (a.source === 'kiro-cli' ? '' : '<hr><button class="danger" data-menu="delete">删除</button>');
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    var top = r.bottom + 4 + m.offsetHeight > window.innerHeight - 8 ? r.top - 4 - m.offsetHeight : r.bottom + 4;
    m.style.top = Math.max(8, top) + 'px';
    m.style.left = Math.max(8, r.right - m.offsetWidth) + 'px';
    m.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-menu]'); if (!b) return;
      var act = b.getAttribute('data-menu');
      closeMenu();
      var p;
      if (act === 'export') { openExport([a]); return; }
      if (act === 'quota') {
        p = api('POST', '/accounts/' + a.id + '/quota').then(function () { toast('已刷新「' + a.name + '」的额度'); });
      } else if (act === 'rename') {
        var n = prompt('新名称', a.name); if (!n) return;
        p = api('PATCH', '/accounts/' + a.id, { name: n });
      } else if (act === 'delete') {
        if (!confirm('删除账号 ' + a.name + '？凭据会从 accounts.json 中移除。')) return;
        p = api('DELETE', '/accounts/' + a.id);
      }
      p.then(load).catch(function (e) { if (e.message !== 'unauthorized') alert(e.message); load(); });
    });
  }
  $('rows').addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-act="more"]'); if (!b) return;
    ev.stopPropagation();
    var a = accountsById[b.getAttribute('data-id')]; if (!a) return;
    if (menuFor === a.id) closeMenu(); else openMenu(b, a);
  });
  document.addEventListener('click', function (ev) { if (menuFor && !ev.target.closest('.menu')) closeMenu(); });
  window.addEventListener('scroll', function () { if (menuFor) closeMenu(); }, true);
  window.addEventListener('resize', function () { if (menuFor) closeMenu(); });

  // ---------- 导出 ----------
  var exportData = null;
  var exportFile = '';
  function maskSecret(v) { return typeof v === 'string' && v.length > 8 ? v.slice(0, 6) + '…（已隐藏）' : v; }
  function safeFileName(s) { return String(s).replace(/[^A-Za-z0-9._@\\u4e00-\\u9fa5-]+/g, '_').slice(0, 60) || 'account'; }
  function openExport(list) {
    var all = !list;
    exportData = null;
    $('xTitle').textContent = all ? '导出全部账号' : '导出账号「' + list[0].name + '」';
    $('xDesc').textContent = '读取中…';
    $('xPreview').textContent = '';
    $('xCopy').disabled = true; $('xDownload').disabled = true;
    $('exportMask').classList.remove('hidden');
    api('POST', '/accounts/export', all ? {} : { ids: list.map(function (a) { return a.id; }) }).then(function (r) {
      exportData = r;
      var today = new Intl.DateTimeFormat('sv-SE').format(new Date());
      exportFile = all ? 'kiro2api-accounts-' + today + '.json' : 'kiro2api-account-' + safeFileName(list[0].name) + '.json';
      $('xDesc').textContent = (all ? '共 ' + r.accounts.length + ' 个账号（包括已停用的）。' : '')
        + '文件名 ' + exportFile + '。在另一台 kiro2api 的「粘贴或上传凭据」里上传就能导入。';
      var shown = JSON.parse(JSON.stringify(r));
      shown.accounts.forEach(function (x) {
        x.credentials.refreshToken = maskSecret(x.credentials.refreshToken);
        x.credentials.clientSecret = maskSecret(x.credentials.clientSecret);
      });
      $('xPreview').textContent = JSON.stringify(shown, null, 2);
      $('xCopy').disabled = false; $('xDownload').disabled = false;
    }).catch(function (e) {
      if (e.message === 'unauthorized') { closeExport(); return; }
      $('xDesc').textContent = '导出失败：' + e.message;
    });
  }
  function closeExport() { exportData = null; $('exportMask').classList.add('hidden'); }
  function exportText() { return JSON.stringify(exportData, null, 2) + '\\n'; }
  $('exportAll').onclick = function () { openExport(null); };
  $('xCancel').onclick = closeExport;
  $('exportMask').addEventListener('click', function (ev) { if (ev.target === this) closeExport(); });
  $('xCopy').onclick = function () {
    if (!exportData) return;
    copyText(exportText(), function () { closeExport(); toast('已复制到剪贴板'); });
  };
  $('xDownload').onclick = function () {
    if (!exportData) return;
    var url = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
    var link = document.createElement('a'); link.href = url; link.download = exportFile;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    closeExport(); toast('已下载 ' + exportFile);
  };
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    if (menuFor) closeMenu();
    if (!$('exportMask').classList.contains('hidden')) closeExport();
  });

  // ---------- 上传凭据文件 ----------
  var MAX_FILE_BYTES = 1024 * 1024;
  function readFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var tooBig = files.filter(function (f) { return f.size > MAX_FILE_BYTES; });
    if (tooBig.length) { setMsg(tooBig.map(function (f) { return f.name; }).join('、') + ' 超过 1 MB，不像凭据文件'); return; }
    Promise.all(files.map(function (f) { return f.text(); })).then(function (texts) {
      var parsedAll = texts.every(function (t) { try { JSON.parse(t); return true; } catch (e) { return false; } });
      $('pText').value = files.length > 1 && parsedAll
        ? '[\\n' + texts.map(function (t) { return t.trim(); }).join(',\\n') + '\\n]'
        : texts.join('\\n');
      $('pFiles').innerHTML = files.map(function (f) { return '<span>' + esc(f.name) + '</span>'; }).join('');
      setMsg('已读入 ' + files.length + ' 个文件，确认后点「导入」。', true);
    }).catch(function (e) { setMsg('读取文件失败：' + e.message); });
  }
  $('pPick').onclick = function () { $('pFile').click(); };
  $('pFile').onchange = function () { readFiles(this.files); this.value = ''; };
  ['dragenter', 'dragover'].forEach(function (n) {
    $('pDrop').addEventListener(n, function (ev) { ev.preventDefault(); this.classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (n) {
    $('pDrop').addEventListener(n, function (ev) { ev.preventDefault(); this.classList.remove('over'); });
  });
  $('pDrop').addEventListener('drop', function (ev) { readFiles(ev.dataTransfer && ev.dataTransfer.files); });

  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('active', x === t); });
      document.querySelectorAll('[data-pane]').forEach(function (p) {
        p.classList.toggle('hidden', p.getAttribute('data-pane') !== t.getAttribute('data-tab'));
      });
    });
  });

  function stopLogin() {
    if (loginTimer) clearTimeout(loginTimer);
    loginTimer = null; loginId = null; $('loginBox').classList.add('hidden');
    $('bStart').disabled = false; $('iStart').disabled = false;
  }

  function pollLogin() {
    if (!loginId) return;
    api('GET', '/login/' + loginId).then(function (s) {
      if (s.status === 'pending') {
        $('loginState').textContent = '等待在浏览器中确认… 验证码 ' + fmtUntil(s.expiresAt) + '后过期';
        loginTimer = setTimeout(pollLogin, 2500); return;
      }
      stopLogin();
      if (s.status === 'success') { setMsg('登录成功，账号已加入池子。', true); load(); }
      else setMsg('登录未完成（' + s.status + '）' + (s.error ? '：' + s.error : ''));
      if (s.accountId) load();
    }).catch(function (e) { setMsg('查询登录状态失败：' + e.message); loginTimer = setTimeout(pollLogin, 5000); });
  }

  function startLogin(body) {
    setMsg('');
    $('bStart').disabled = true; $('iStart').disabled = true;
    api('POST', '/login/start', body).then(function (s) {
      loginId = s.id;
      var link = s.verificationUriComplete || s.verificationUri;
      $('loginLink').href = link; $('loginLink').textContent = link;
      $('loginCode').textContent = s.userCode;
      $('loginBox').classList.remove('hidden');
      pollLogin();
    }).catch(function (e) { stopLogin(); setMsg('无法开始登录：' + e.message); });
  }

  $('bStart').onclick = function () { startLogin({ name: $('bName').value }); };
  $('iStart').onclick = function () {
    if (!$('iUrl').value.trim()) { setMsg('请填写 Start URL'); return; }
    startLogin({ startUrl: $('iUrl').value, region: $('iRegion').value, name: $('iName').value });
  };
  $('loginCancel').onclick = function () {
    var id = loginId; stopLogin(); if (id) api('DELETE', '/login/' + id).catch(function () {});
    setMsg('已取消登录');
  };
  $('pImport').onclick = function () {
    var b = this; b.disabled = true; setMsg('导入并验证中…', true);
    api('POST', '/accounts/import', { text: $('pText').value, name: $('pName').value }).then(function (r) {
      var ok = r.results.filter(function (x) { return x.verified; }).length;
      var lines = ['导入 ' + r.results.length + ' 个，验证通过 ' + ok + ' 个。'];
      r.results.forEach(function (x) { if (!x.verified) lines.push(x.id + ' 验证失败：' + x.error); });
      (r.errors || []).forEach(function (x) { lines.push(x); });
      setMsg(lines.join('\\n'), ok === r.results.length && !(r.errors || []).length);
      if (ok) { $('pText').value = ''; $('pFiles').innerHTML = ''; }
      load();
    }).catch(function (e) { setMsg('导入失败：' + e.message); }).then(function () { b.disabled = false; });
  };
  $('refreshAll').onclick = function () {
    var b = this; b.disabled = true;
    api('POST', '/accounts/quota').then(load).catch(function (e) { alert(e.message); }).then(function () { b.disabled = false; });
  };
  $('logout').onclick = function () {
    key = ''; try { localStorage.removeItem(KEY_STORE); } catch (e) {}
    showAuth('');
  };
  $('keySave').onclick = function () {
    key = $('keyInput').value.trim(); if (!key) return;
    api('GET', '/status').then(function () {
      try { localStorage.setItem(KEY_STORE, key); } catch (e) {}
      showApp();
    }).catch(function (e) { if (e.message !== 'unauthorized') $('authMsg').textContent = e.message; });
  };
  $('keyInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('keySave').click(); });

  // ---------- 请求日志 ----------
  var logsEnabled = false;
  var view = 'pool';
  var DAY = 86400000;
  var lRange = 'today';
  var lCustom = { since: 0, until: undefined };
  var lPage = 0;
  var L_PAGE = 50;
  var lOpenId = null;
  var lItems = [];
  var lTotal = 0;
  var lFacetsLoaded = false;
  var dfTime = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  var dfDayTime = new Intl.DateTimeFormat(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  var dfFull = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  var STOP = { end_turn: '正常结束', tool_use: '调用工具', max_tokens: '达到输出上限', stop_sequence: '遇到停止序列', model_context_window_exceeded: '上下文已满' };
  var ERR = { rate_limit_error: '限流', overloaded_error: '上游过载', billing_error: '额度耗尽', invalid_request_error: '请求无效',
    api_error: '服务错误', authentication_error: '认证失败', permission_error: '无权限', not_found_error: '未找到', internal_error: '内部错误' };

  var dfMinute = new Intl.DateTimeFormat(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  var dfHour = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
  var dfDay = new Intl.DateTimeFormat(undefined, { month: '2-digit', day: '2-digit' });
  /** The viewer's wall-clock time of ts, as epoch ms in UTC. */
  function localMs(ts) { return ts - new Date(ts).getTimezoneOffset() * 60000; }
  function startOfDay(ts) {
    var day = Math.floor(localMs(ts) / DAY) * DAY;
    return day + new Date(day).getTimezoneOffset() * 60000;
  }
  function startOfToday() { return startOfDay(Date.now()); }
  /** The selected range as { since, until }; until undefined = up to now. */
  function rangeBounds() {
    var now = Date.now();
    var today = startOfToday();
    if (lRange === '1h') return { since: now - 3600000 };
    if (lRange === 'yesterday') return { since: startOfDay(today - 1), until: today };
    if (lRange === '7d') return { since: now - 7 * DAY };
    if (lRange === '30d') return { since: now - 30 * DAY };
    if (lRange === 'custom') return { since: lCustom.since, until: lCustom.until };
    return { since: today };
  }
  function bucketOf(b) {
    var span = (b.until || Date.now()) - b.since;
    if (span <= 2 * 3600000) return { name: '5m', ms: 300000 };
    if (span <= 2 * DAY + 60000) return { name: 'hour', ms: 3600000 };
    return { name: 'day', ms: DAY };
  }
  function toLocalInput(ts) {
    return new Date(localMs(ts)).toISOString().slice(0, 16);
  }
  function pct(part, whole) { return whole ? (part / whole * 100).toFixed(1) + '%' : '-'; }
  function promptOf(x) { return (x.inputTokens || 0) + (x.cacheReadTokens || 0) + (x.cacheWriteTokens || 0); }
  function renderWindow() {
    var b = rangeBounds();
    var names = { '1h': '最近 1 小时', today: '今天（本机时区 0 点起）', yesterday: '昨天（本机时区 0 点到 24 点）',
      '7d': '最近 7 天（往前推 7×24 小时）', '30d': '最近 30 天（往前推 30×24 小时）', custom: '自定义' };
    $('lWindow').innerHTML = '统计范围：<b>' + esc(names[lRange]) + '</b>　' + esc(dfMinute.format(b.since)) + ' → '
      + esc(b.until ? dfMinute.format(b.until) : '现在');
  }
  function fmtTok(n) {
    if (n == null) return '-';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(n);
  }
  function fmtMs(ms) {
    if (ms == null) return '-';
    ms = Math.round(ms);
    return ms < 1000 ? ms + ' ms' : (ms / 1000).toFixed(1) + ' s';
  }
  function fmtLogTime(ts) { return ts >= startOfToday() ? dfTime.format(ts) : dfDayTime.format(ts); }
  function fmtCredits(n, digits) { return n == null ? '-' : n.toFixed(digits); }
  function protoOf(p) {
    if (p.indexOf('/chat/completions') >= 0) return 'OpenAI Chat';
    if (p.indexOf('/responses') >= 0) return 'OpenAI Responses';
    return 'Claude';
  }
  function reasoningOf(l) {
    if (l.thinking === 'disabled') return '不思考';
    if (l.thinking === 'adaptive') return '思考' + (l.effort ? ' ' + l.effort : '');
    if (l.effort) return l.effort === 'none' ? '不推理' : '推理 ' + l.effort;
    return '';
  }
  function clientOf(ua) {
    if (!ua) return '-';
    var s = ua.toLowerCase();
    if (s.indexOf('claude-cli') >= 0 || s.indexOf('claude-code') >= 0) return 'Claude Code';
    if (s.indexOf('codex') >= 0) return 'Codex';
    if (s.indexOf('anthropic') >= 0) return 'Anthropic SDK';
    if (s.indexOf('openai') >= 0) return 'OpenAI SDK';
    return ua.split(/[ (]/)[0];
  }
  function failed(l) { return l.status >= 400 || Boolean(l.errorType); }
  function stopOf(l) { return l.stopReason ? (STOP[l.stopReason] || l.stopReason) : ''; }

  function logQuery(forList, extra) {
    var q = [];
    var add = function (k, v) { if (v !== '' && v != null) q.push(k + '=' + encodeURIComponent(v)); };
    var b = rangeBounds();
    add('account', $('lAccount').value);
    add('model', $('lModel').value);
    add('since', b.since);
    add('until', b.until);
    if (forList) {
      add('status', $('lStatus').value);
      add('q', $('lSearch').value.trim());
      add('limit', L_PAGE);
      add('offset', lPage * L_PAGE);
    }
    if (extra) Object.keys(extra).forEach(function (k) { add(k, extra[k]); });
    return q.length ? '?' + q.join('&') : '';
  }

  function loadFacets() {
    return api('GET', '/logs/facets').then(function (f) {
      var fill = function (sel, items, label) {
        var cur = sel.value;
        sel.innerHTML = '<option value="">' + label + '</option>' + items.map(function (it) {
          return '<option value="' + esc(it.value) + '">' + esc(it.text) + '</option>';
        }).join('');
        sel.value = cur;
        if (sel.value !== cur) sel.value = '';
      };
      fill($('lAccount'), f.accounts.map(function (a) { return { value: a.id, text: a.name }; }), '全部账号');
      fill($('lModel'), f.models.map(function (m) { return { value: m, text: m }; }), '全部模型');
      lFacetsLoaded = true;
    });
  }

  var HINT = '';
  function renderCards(s) {
    if (!HINT) HINT = $('lHint').textContent;
    if (!s) {
      $('lCards').innerHTML = ['请求数', '总输入', '缓存命中率', '输出', 'credits', '冷启动', '平均耗时'].map(function (k) {
        return '<div class="card"><div class="k">' + k + '</div><div class="v">-</div><div class="s">&nbsp;</div></div>';
      }).join('');
      return;
    }
    var totalIn = promptOf(s);
    var old = s.requests - s.localRows;
    $('lHint').textContent = HINT + (old > 0 ? ' 这个范围里有 ' + old + ' 条改版前的旧记录，它们的缓存数是按 credits 反推的估算值，命中率会因此偏低。' : '');
    var cards = [
      ['请求数', s.requests.toLocaleString(), '成功 ' + (s.requests - s.failed) + ' · 失败 ' + s.failed],
      ['总输入', fmtTok(totalIn), '平均上下文 ' + fmtTok(s.avgContextTokens == null ? null : Math.round(s.avgContextTokens))],
      ['缓存命中率', pct(s.cacheReadTokens, totalIn), '读 ' + fmtTok(s.cacheReadTokens) + ' · 写 ' + fmtTok(s.cacheWriteTokens)],
      ['输出', fmtTok(s.outputTokens), '平均每次 ' + fmtTok(s.requests ? Math.round(s.outputTokens / s.requests) : 0)],
      ['credits', s.credits.toFixed(2), '平均每次 ' + (s.requests ? (s.credits / s.requests).toFixed(3) : '0')],
      ['冷启动', s.coldRequests.toLocaleString(), '花掉 ' + s.coldCredits.toFixed(2) + ' credits（' + pct(s.coldCredits, s.credits) + '）'],
      ['平均耗时', fmtMs(s.avgDurationMs), '平均首字 ' + fmtMs(s.avgTtftMs)]
    ];
    $('lCards').innerHTML = cards.map(function (c) {
      return '<div class="card"><div class="k">' + c[0] + '</div><div class="v">' + c[1] + '</div><div class="s">' + (c[2] || '&nbsp;') + '</div></div>';
    }).join('');
  }

  function statusCell(l) {
    if (failed(l)) {
      return '<span class="chip bad">' + (l.status >= 400 ? l.status : '出错') + '</span><div class="sub">'
        + esc(ERR[l.errorType] || l.errorType || '') + '</div>';
    }
    if (l.clientDisconnected) return '<span class="chip cooling">' + l.status + '</span><div class="sub">客户端断开</div>';
    if (l.stopReason === 'max_tokens' || l.stopReason === 'model_context_window_exceeded') {
      return '<span class="chip cooling">' + l.status + '</span><div class="sub">' + esc(stopOf(l)) + '</div>';
    }
    return '<span class="chip ok">' + l.status + '</span><div class="sub">' + esc(stopOf(l)) + '</div>';
  }

  function detailRow(l) {
    var acct = esc(l.accountName || '-');
    if (l.accountsTried) acct += ' <span class="sub">（先后用过 ' + esc(l.accountsTried.join(' → ')) + '）</span>';
    var err = '无';
    if (l.errorType) {
      err = '<span class="err">' + esc(l.errorType) + (l.errorMessage ? '：' + esc(l.errorMessage) : '')
        + (l.errorDetail ? '\\n' + esc(l.errorDetail) : '') + '</span>';
    }
    var credits = fmtCredits(l.credits, 4);
    if (l.meteringLost) credits += ' <span class="err">计量帧丢失：上游可能已扣费但没有记账</span>';
    var tokens = [l.inputTokens == null ? null : promptOf(l), l.cacheReadTokens, l.cacheWriteTokens, l.outputTokens].map(function (n) {
      return n == null ? '-' : n.toLocaleString();
    }).join(' / ');
    var source = { exact: '精确计数（输出 = 上下文 − 精确 prompt，缓存按 credits 拆）', local: '网关本地记账（缓存按本地模型估）', derived: '按 credits 反推（旧记录）', raw: '未拆分（整段算输入）' }[l.accounting || 'derived'];
    var kv = [
      ['请求 ID', '<span class="mono">' + esc(l.reqId) + '</span>'],
      ['时间', dfFull.format(l.ts)],
      ['账号', acct],
      ['接口', esc(protoOf(l.path)) + ' · ' + (l.stream ? '流式' : '非流式')],
      ['路径', '<span class="mono">' + esc(l.method + ' ' + l.path) + '</span>'],
      ['模型', '<span class="mono">' + esc(l.model || '-') + '</span>'],
      ['思考 / 推理', esc(reasoningOf(l) || '-')],
      ['结束原因', l.stopReason ? esc(stopOf(l)) + ' <span class="sub">(' + esc(l.stopReason) + ')</span>' : '-'],
      ['总耗时 / 首字', fmtMs(l.durationMs) + ' / ' + fmtMs(l.ttftMs)],
      ['错误', err],
      ['上游报告的上下文', l.contextTokens == null ? '-' : l.contextTokens.toLocaleString()],
      ['总输入 / 缓存读 / 缓存写 / 输出', tokens + ' <span class="sub">' + esc(source) + '</span>'],
      ['credits', credits],
      ['空流重试', l.emptyAttempts + ' 次'],
      ['限速等待', (l.throttleRetries || 0) + ' 次重试，共等 ' + fmtMs(l.throttleWaitMs || 0)],
      ['调用的工具', l.toolNames ? esc(l.toolNames.join('、')) : '-'],
      ['客户端断开', l.clientDisconnected ? '是' : '否'],
      ['客户端 IP', '<span class="mono">' + esc(l.clientIp || '-') + '</span>'],
      ['User-Agent', '<span class="mono">' + esc(l.userAgent || '-') + '</span>']
    ];
    return '<tr class="detail"><td colspan="12"><div class="kv">' + kv.map(function (p) {
      return '<div class="k">' + p[0] + '</div><div class="v">' + p[1] + '</div>';
    }).join('') + '</div></td></tr>';
  }

  function renderLogRows() {
    var pages = Math.max(1, Math.ceil(lTotal / L_PAGE));
    $('lPageInfo').textContent = '共 ' + lTotal + ' 条 · 第 ' + (lPage + 1) + ' / ' + pages + ' 页';
    $('lPrev').disabled = lPage === 0;
    $('lNext').disabled = lPage >= pages - 1;
    if (!lItems.length) { $('lRows').innerHTML = '<tr><td colspan="12" class="empty">没有符合条件的请求</td></tr>'; return; }
    $('lRows').innerHTML = lItems.map(function (l) {
      var sub = [protoOf(l.path), l.stream ? '流式' : '非流式', reasoningOf(l)].filter(Boolean).join(' · ');
      var est = l.accounting === 'exact' || l.accounting === 'local' ? '' : ' est';
      var row = '<tr class="r' + (lOpenId === l.id ? ' open' : '') + '" data-id="' + l.id + '">'
        + '<td>' + fmtLogTime(l.ts) + '</td>'
        + '<td>' + esc(l.accountName || '-') + '</td>'
        + '<td><span class="mono">' + esc(l.model || '-') + '</span><div class="sub">' + esc(sub) + '</div></td>'
        + '<td>' + statusCell(l) + '</td>'
        + '<td class="n' + (l.durationMs > 60000 ? ' slow' : '') + '">' + fmtMs(l.durationMs) + '</td>'
        + '<td class="n' + (l.ttftMs > 5000 ? ' slow' : '') + '">' + fmtMs(l.ttftMs) + '</td>'
        + '<td class="n">' + fmtTok(l.inputTokens == null ? null : promptOf(l)) + '</td>'
        + '<td class="n' + est + '">' + fmtTok(l.cacheReadTokens) + '</td>'
        + '<td class="n' + est + '">' + fmtTok(l.cacheWriteTokens) + '</td>'
        + '<td class="n">' + fmtTok(l.outputTokens) + '</td>'
        + '<td class="n">' + fmtCredits(l.credits, 3) + '</td>'
        + '<td>' + esc(clientOf(l.userAgent)) + '<div class="sub mono">' + esc(l.clientIp || '') + '</div></td>'
        + '</tr>';
      return lOpenId === l.id ? row + detailRow(l) : row;
    }).join('');
  }

  var lBucketMs = 3600000;
  function renderChart(buckets, bucket) {
    var b = rangeBounds();
    var tz = -new Date().getTimezoneOffset() * 60000;
    var end = b.until || Date.now();
    var byStart = {};
    buckets.forEach(function (x) { byStart[x.start] = x; });
    var cols = [];
    for (var t = Math.floor((b.since + tz) / bucket.ms) * bucket.ms - tz; t < end && cols.length < 400; t += bucket.ms) {
      cols.push(byStart[t] || { start: t, requests: 0, credits: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, failed: 0 });
    }
    lBucketMs = bucket.ms;
    var max = 0;
    cols.forEach(function (c) { if (c.credits > max) max = c.credits; });
    var label = function (ts) {
      if (bucket.name === 'day') return dfDay.format(ts);
      return end - b.since > DAY ? dfMinute.format(ts) : dfHour.format(ts);
    };
    $('lChart').innerHTML = cols.length ? cols.map(function (c) {
      var total = promptOf(c);
      var tip = label(c.start) + '\\n' + c.requests + ' 次请求' + (c.failed ? '（失败 ' + c.failed + '）' : '')
        + '\\ncredits ' + c.credits.toFixed(2) + '\\n缓存命中 ' + pct(c.cacheReadTokens, total) + '\\n总输入 ' + fmtTok(total) + ' · 输出 ' + fmtTok(c.outputTokens);
      var h = max > 0 ? Math.max(c.credits / max * 100, c.requests ? 1 : 0) : 0;
      var hit = total ? '<b style="bottom:calc(' + (c.cacheReadTokens / total * 100).toFixed(1) + '% - 2px)"></b>' : '';
      return '<div class="col" data-start="' + c.start + '" title="' + esc(tip) + '"><i style="height:' + h.toFixed(1) + '%"></i>' + hit + '</div>';
    }).join('') : '<div class="empty" style="width:100%">没有数据</div>';
    var marks = cols.length ? [cols[0], cols[Math.floor((cols.length - 1) / 2)], cols[cols.length - 1]] : [];
    $('lAxis').innerHTML = marks.map(function (c) { return '<span>' + esc(label(c.start)) + '</span>'; }).join('');
  }
  function renderAccounts(rows) {
    $('lAccts').innerHTML = rows.length ? rows.map(function (a) {
      var total = promptOf(a);
      return '<tr><td>' + esc(a.accountName) + '</td>'
        + '<td class="n">' + a.requests.toLocaleString() + '</td>'
        + '<td class="n">' + a.failed + '</td>'
        + '<td class="n">' + fmtTok(total) + '</td>'
        + '<td class="n">' + pct(a.cacheReadTokens, total) + '</td>'
        + '<td class="n">' + fmtTok(a.outputTokens) + '</td>'
        + '<td class="n">' + a.credits.toFixed(2) + '</td>'
        + '<td class="n">' + a.coldRequests + '</td>'
        + '<td class="n">' + fmtMs(a.avgTtftMs) + '</td></tr>';
    }).join('') : '<tr><td colspan="9" class="empty">这个范围里没有请求</td></tr>';
  }
  function loadSummary() {
    renderWindow();
    var bucket = bucketOf(rangeBounds());
    return Promise.all([
      api('GET', '/logs/summary' + logQuery(false)).then(renderCards),
      api('GET', '/logs/series' + logQuery(false, { bucket: bucket.name, tz: -new Date().getTimezoneOffset() }))
        .then(function (r) { renderChart(r.buckets, bucket); }),
      api('GET', '/logs/accounts' + logQuery(false)).then(function (r) { renderAccounts(r.accounts); })
    ]);
  }
  function setRange(r) {
    lRange = r;
    document.querySelectorAll('#lRange button').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-range') === r); });
    $('lCustom').classList.toggle('hidden', r !== 'custom');
    if (r === 'custom') {
      $('lFrom').value = toLocalInput(lCustom.since);
      $('lTo').value = lCustom.until ? toLocalInput(lCustom.until) : '';
    }
    lPage = 0; lOpenId = null;
    loadLogs();
  }
  function loadLogRows() {
    return api('GET', '/logs' + logQuery(true)).then(function (r) {
      var pages = Math.max(1, Math.ceil(r.total / L_PAGE));
      if (lPage > pages - 1) { lPage = pages - 1; return loadLogRows(); }
      lItems = r.items;
      lTotal = r.total;
      renderLogRows();
    });
  }
  function logError(e) {
    if (e.message !== 'unauthorized') $('lRows').innerHTML = '<tr><td colspan="12" class="empty">加载失败：' + esc(e.message) + '</td></tr>';
  }
  function loadLogs() {
    var p = lFacetsLoaded ? Promise.resolve() : loadFacets();
    return p.then(function () { return Promise.all([loadSummary(), loadLogRows()]); }).catch(logError);
  }

  function setView(v) {
    view = v;
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === v); });
    $('poolView').classList.toggle('hidden', v !== 'pool');
    $('logsView').classList.toggle('hidden', v !== 'logs');
    // visibility, not display: the header keeps its size, so nothing in it moves between views.
    $('stats').style.visibility = v === 'pool' ? '' : 'hidden';
    try { history.replaceState(null, '', v === 'logs' ? '#logs' : location.pathname); } catch (e) {}
    if (v === 'logs') { lFacetsLoaded = false; loadLogs(); } else load();
  }
  document.querySelectorAll('#nav button').forEach(function (b) {
    b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
  });
  renderCards();
  $('lRows').innerHTML = '<tr><td colspan="12" class="empty">加载中…</td></tr>';
  $('lRange').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var r = b.getAttribute('data-range');
    if (r === 'custom' && lRange !== 'custom') {
      var cur = rangeBounds();
      lCustom = { since: cur.since, until: cur.until };
    }
    setRange(r);
  });
  $('lApply').onclick = function () {
    var from = $('lFrom').value ? new Date($('lFrom').value).getTime() : NaN;
    var to = $('lTo').value ? new Date($('lTo').value).getTime() : undefined;
    if (!isFinite(from)) { toast('请填开始时间'); return; }
    if (to !== undefined && !(to > from)) { toast('结束时间要晚于开始时间'); return; }
    lCustom = { since: from, until: to };
    setRange('custom');
  };
  $('lChart').addEventListener('click', function (ev) {
    var col = ev.target.closest('.col'); if (!col) return;
    var start = Number(col.getAttribute('data-start'));
    lCustom = { since: start, until: start + lBucketMs };
    setRange('custom');
  });
  ['lAccount', 'lModel'].forEach(function (id) {
    $(id).addEventListener('change', function () { lPage = 0; lOpenId = null; loadLogs(); });
  });
  $('lStatus').addEventListener('change', function () { lPage = 0; lOpenId = null; loadLogRows().catch(logError); });
  var searchTimer = null;
  $('lSearch').addEventListener('input', function () {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { lPage = 0; lOpenId = null; loadLogRows().catch(logError); }, 300);
  });
  $('lPrev').onclick = function () { if (lPage > 0) { lPage--; lOpenId = null; loadLogRows().catch(logError); } };
  $('lNext').onclick = function () { lPage++; lOpenId = null; loadLogRows().catch(logError); };
  $('lRefresh').onclick = function () { lFacetsLoaded = false; loadLogs(); };
  $('lRows').addEventListener('click', function (ev) {
    var tr = ev.target.closest('tr.r'); if (!tr) return;
    var id = Number(tr.getAttribute('data-id'));
    lOpenId = lOpenId === id ? null : id;
    renderLogRows();
  });

  setInterval(function () {
    if (!key || $('app').classList.contains('hidden')) return;
    if (view === 'logs') { if ($('lAuto').checked && lOpenId === null) loadLogs(); }
    else if (!menuFor && $('exportMask').classList.contains('hidden')
      && !(document.activeElement && document.activeElement.tagName === 'SELECT')) load();
  }, 15000);
  if (key) showApp(); else showAuth('');
})();
</script>
</body>
</html>
`;
