const kinds = { human: '疑似真人', agent: 'AI Agent', bot: '其他自动化', unknown: '未知' }
const pages = { home: '首页', publications: '论文', experience: '经历' }
const names = new Intl.DisplayNames('zh-CN', { type: 'region' })
const place = code => /^[A-Z]{2}$/.test(code) && code !== 'XX' ? names.of(code) : '未知'
const date = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'America/New_York', month: '2-digit', day: '2-digit', hour: '2-digit',
  minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})
const time = t => date.format(t * 1000)
const num = n => n.toLocaleString('en-US')

function shell(content, refresh = false) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${refresh ? '<meta http-equiv="refresh" content="60">' : ''}
  <title>访问统计 · Li Zhang’s Desk</title>
  <style>
  *{box-sizing:border-box}body{margin:0;background:#fafaf8;color:#222934;font:15px/1.6 system-ui,sans-serif}
  main{max-width:980px;margin:auto;padding:26px 24px 60px}header,.row,footer{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
  header{border-bottom:1px solid #ced6da;padding-bottom:14px}h1{font-size:29px;margin:24px 0 2px}h2{font-size:17px;margin:0 0 14px}p,small,footer,.muted{color:#576574;font-size:13px;margin:0}
  button,input{font:inherit;padding:6px 14px;border-radius:6px;border:1px solid #cbd1dc;background:white;color:#225a97}button{cursor:pointer}button:hover{background:#e4f0fb}
  input{display:block;width:100%;margin:10px 0 16px}a{color:#155e9f}
  .summary,.breakdown{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin:22px 0}
  .breakdown{grid-template-columns:1fr 1fr}.summary>div,section{border:1px solid #dfe3e6;border-radius:10px;background:white;padding:18px}
  .summary strong{display:block;font-size:26px;font-variant-numeric:tabular-nums}
  .human{--tone:#3275bd}.agent{--tone:#198575}.bot{--tone:#b36627}.unknown{--tone:#747d92}
  .dot:before{content:"";display:inline-block;width:8px;height:8px;background:var(--tone);border-radius:50%;margin-right:6px}
  .chart{height:136px;display:flex;align-items:end;gap:1.2%;border-bottom:1px solid #ccd6dd;margin:12px 0 5px}
  .bar{flex:1;display:flex;flex-direction:column-reverse;height:100%;justify-content:flex-start;position:relative}
  .bar i{background:var(--tone);min-height:1px}.bar:hover{background:#edf3fa}.bar b{font-size:11px;font-weight:500;text-align:center}
  .rank{margin-top:12px}.track{height:5px;background:#edf0f4;margin:4px 0}.track div{height:5px;background:#6b94c1}
  .breakdown section:first-child .track div{background:#4c9c8b}
  table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}th,td{padding:9px 2px;border-bottom:1px solid #ecedf0;font-variant-numeric:tabular-nums}th{color:#536173;font-weight:500}
  footer{margin-top:22px}.login{max-width:425px;margin:12vh auto 0}.login h1{margin-top:0}
  @media(max-width:700px){main{padding:16px 12px}.summary{grid-template-columns:1fr 1fr;gap:8px}.summary>div{padding:12px}.summary>div:first-child{grid-column:1/-1}.breakdown{grid-template-columns:1fr}.bar b{display:none}section{padding:12px}table{font-size:12px}td:first-child{width:78px}.dot:before{margin-right:3px;width:6px;height:6px}}
  </style></head><body><main>${content}</main></body></html>`
}

export function login(error = false) {
  return shell(`<section class="login"><h1>私人访问统计</h1><p>${error ? '密钥不正确，请使用本机保存的入口。' : 'Li Zhang’s Desk · 仅限站点所有者'}</p>
  <form method="post" action="/login"><label>访问密钥<input type="password" name="key" autocomplete="current-password" required></label><button>登录</button></form></section>`)
}

function rank(title, rows, field, name) {
  const byKey = new Map()
  for (const row of rows) byKey.set(row[field], (byKey.get(row[field]) || 0) + row.views)
  const sorted = [...byKey].sort((a,b) => b[1]-a[1])
  return `<section><h2>${title}</h2>${sorted.slice(0,6).map(([key,count]) =>
    `<div class="rank"><div class="row">${name(key)}<b>${num(count)}</b></div><div class="track"><div style="width:${100*count/sorted[0][1]}%"></div></div></div>`).join('') || '<p>暂无浏览记录</p>'}
    ${sorted.length>6 ? '<p>显示前 6 个地区，共 '+sorted.length+' 个。</p>' : ''}</section>`
}

export function dashboard({ totals, hours, recent, now }) {
  const counts = { all: 0, human: 0, agent: 0, bot: 0, unknown: 0 }
  for (const row of totals) { counts.all += row.views; counts[row.kind] += row.views }
  const columns = Array.from({length:24}, (_,i) => {
    const hour = (Math.floor(now/3600)-23+i)*3600
    const items = hours.filter(row=>row.hour===hour)
    return { hour, items, sum: items.reduce((s,row)=>s+row.views,0) }
  })
  const max = Math.max(1, ...columns.map(c=>c.sum))
  return shell(`<header><strong>Li Zhang’s Desk / 私人统计</strong><form action="/logout" method="post"><button>退出</button></form></header>
  <h1>访问概览</h1><div class="row"><p>纽约时间 · ${time(now)} 更新 · 每分钟刷新</p><a href="/">立即刷新</a></div>
  <div class="summary">${Object.entries(counts).map(([key,n])=>`<div><small class="${key} ${key==='all'?'':'dot'}">${kinds[key]||'累计浏览量'}</small><strong>${num(n)}</strong></div>`).join('')}</div>
  <section><div class="row"><h2>最近 24 个小时</h2><small>含当前小时 · ${num(columns.reduce((s,c)=>s+c.sum,0))} 次浏览</small></div>
  <div class="chart">${columns.map(c=>`<div class="bar" title="${time(c.hour)} · ${c.sum} 次 ${c.items.map(r=>kinds[r.kind]+' '+r.views).join(' / ')}">${c.items.map(r=>`<i class="${r.kind}" style="height:${r.views/max*80}%"></i>`).join('')}${c.sum?'<b>'+num(c.sum)+'</b>':''}</div>`).join('')}</div>
  <div class="row muted"><span>${time(columns[0].hour).slice(0,-3)}</span><span>当前小时</span></div></section>
  <div class="breakdown">${rank('国家或地区 · 累计',totals,'country',place)}${rank('页面 · 累计',totals,'page',key=>pages[key])}</div>
  <section><h2>最近访问</h2>${recent.length ? `<table><thead><tr><th>时间</th><th>国家或地区</th><th>页面</th><th>访问类型</th></tr></thead><tbody>${recent.map(r=>`<tr><td>${time(r.seen)}</td><td>${place(r.country)}</td><td>${pages[r.page]}</td><td class="dot ${r.kind}">${kinds[r.kind]}</td></tr>`).join('')}</tbody></table>` : '<p>最近七天暂无浏览记录。</p>'}</section>
  <footer>统计可见页面的浏览次数，同一人多次打开会重复计数。地区来自网络出口，可能受 VPN 影响。<br>类型按浏览器与自动化标识估计。未执行脚本的抓取、已选择不跟踪的浏览器或被拦截的请求可能漏记。<br>这里显示七天内最近 20 条，明细最多保留 100 条，每日清理。累计和小时汇总持续保留。</footer>`, true)
}
