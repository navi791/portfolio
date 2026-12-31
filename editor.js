const paths={terminal:'M4 5l7 7-7 7M13 19h8',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',moon:'M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',share:'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',school:'M1 9l11-6 11 6-11 6zM6 12v5q6 5 12 0v-5M22 10v7',network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',book:'M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5q-6-2-10 1v14',case:'M2 7h20v14H2zM8 7V3h8v4M2 12q10 4 20 0M12 13v3',user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',close:'M6 6l12 12M18 6 6 18',link:'M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const $=id=>document.getElementById(id), feed=$('feed'),modal=$('modal'),content=$('content'),theme=$('theme')
document.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
function paint(){document.querySelectorAll('[data-art]').forEach(e=>e.classList.contains('thumb')?drawCover(e,e.dataset.art):art(e,e.dataset.art))}
function mode(d){document.body.classList.toggle('dark',d);theme.innerHTML=icon(d?'sun':'moon')}
mode(localStorage.mode==='dark');theme.onclick=()=>{mode(!document.body.classList.contains('dark'));localStorage.mode=document.body.className}
paint()
async function copyLink(hash,b){alert('ローカル編集用です。共有リンクは公開サイトからコピーしてください。');return;let url=location.href.split('#')[0]+hash;try{await navigator.clipboard.writeText(url);let prev=b.innerHTML;b.innerHTML='コピー済み';setTimeout(()=>b.innerHTML=prev,1300)}catch{prompt('リンクをコピー',url)}}
const draft=()=>JSON.parse(localStorage.naviDrafts||'[]')
const all=()=>[...draft(),...posts.filter(p=>!draft().some(x=>x.id===p.id))].sort((a,b)=>b.date.localeCompare(a.date))
const topics=p=>'<div class="tags">'+p.tags.map(t=>'<button onclick="search(this.textContent.slice(2))"># '+esc(t)+'</button>').join('')+'</div>'
const by=p=>'<div class="by"><canvas class="mini" width="29" height="29" data-art="fox"></canvas><strong>navi</strong> @navi_net · '+esc(p.date.replaceAll('-','.'))+(draft().some(x=>x.id===p.id)?'（下書き）':'')+'</div>'
function summaryLine(p){
  const text=cardSummary(p)
  return text?'<p>'+esc(text)+'</p>':''
}
function list(arr){feed.innerHTML=arr.map(p=>`<article class="post"><div class="row" style="margin:0;gap:0">${by(p)}<button class="ico" aria-label="記事リンクをコピー" onclick="copyLink('#post-${p.id}',this)">${icon('link')}</button></div><div class="row"><div><h2><a href="#post-${p.id}">${esc(p.title)}</a></h2>${summaryLine(p)}${topics(p)}</div><canvas class="thumb" width="96" height="68" data-art="${p.art}"></canvas></div></article>`).join('');paint()}
function openModal(title,html){$('label').textContent=title;content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function search(q=''){openModal('記事を検索','<div class="edit"><input id="query" aria-label="検索キーワード" placeholder="タイトル・本文・タグから検索"><div id="hits"></div></div>')
let input=$('query');input.value=q;input.oninput=()=>{$('hits').innerHTML=all().filter(p=>[p.title,...p.tags,p.summary||'',p.body].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).map(p=>'<a href="#post-'+p.id+'" onclick="if(location.hash===this.hash)route()">'+esc(p.title)+'</a>').join('')||'該当する記事はありません。'};input.oninput();input.focus()}
function readNote(source, filename){
  let body=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  const meta=Object.create(null)
  if(body.startsWith('---\n')){
    const match=body.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
    if(!match) throw Error('先頭の設定を --- で閉じてね')
    for(const row of match[1].split('\n')){
      if(!row.trim()) continue
      const pair=row.match(/^(id|date|title|tags|art|slug|summary):\s*(.*)$/)
      if(!pair || pair[1] in meta) throw Error('設定を確認してね → '+row)
      const [,key,raw]=pair, value=raw.trim()
      meta[key]=/^["\[]/.test(value)?JSON.parse(value):value
      if(key==='tags' && Array.isArray(meta[key]) && meta[key].every(t=>typeof t==='string')) meta[key]=meta[key].join(', ')
      if(typeof meta[key]!=='string' || /[\r\n]/.test(meta[key])) throw Error(key+' の形式を確認してね')
    }
    body=body.slice(match[0].length)
  }
  const name=filename.replace(/\.md$/i,'')
  meta.id??=/^[a-zA-Z0-9_-]+$/.test(name)?name:'post-'+Date.now()
  if(!/^[a-zA-Z0-9_-]+$/.test(meta.id)) throw Error('ID は半角英数字、-、_ を使ってね')
  if(!meta.title) {
    meta.title=body.match(/^# (.+)/)?.[1]||name
    body=body.replace(/^# .+\n?/,'')
  }
  meta.date??=new Date().toLocaleDateString('sv-SE')
  if(!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)||!Number.isFinite(Date.parse(meta.date))||new Date(meta.date).toISOString().slice(0,10)!==meta.date) throw Error('日付は YYYY-MM-DD 形式で指定してね')
  meta.tags??=''
  meta.art??='cli'
  if(!Object.hasOwn(covers,meta.art)) throw Error('art を確認してね → '+Object.keys(covers).join(', '))
  return {...meta,body}
}
function noteText(p){
  return ['---','id: '+p.id,'slug: '+p.slug,'title: '+JSON.stringify(p.title),'date: '+p.date,'tags: '+JSON.stringify(p.tags),'art: '+p.art,...(p.summary?['summary: '+JSON.stringify(p.summary)]:[]),'---',p.body].join('\n')
}
function downloadBlog(name,text){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function currentSlug(p){
  const saved=window.naviRoutes?.slugs?.[p.id]
  return p.slug || (typeof saved==='string'?saved:p.id.toLowerCase().replaceAll('_','-'))
}
function slugError(p){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)||p.slug.length>80)
    return '半角小文字・数字をハイフンでつないでね（80文字以内）'
  if([...posts,...draft()].some(x=>x.id!==p.id && currentSlug(x)===p.slug))
    return '別の記事で使用中のURLだよ'
  return ''
}
function rememberEdit(id){
  try{
    const recent=JSON.parse(localStorage.naviRecent||'{}')
    recent[id]=Date.now()
    localStorage.naviRecent=JSON.stringify(recent)
  }catch{}
}
function editor(id){
  const current=all().find(x=>x.id===id)||{id:'post-'+Date.now(),title:'',date:new Date().toLocaleDateString('sv-SE'),tags:[],body:'',art:'cli'}
  openModal('記事を書く',`<form id="writer">
    <div class="tools"><input type="file" id="mdFile" accept=".md,text/markdown" hidden>
    <button type="button" class="outline" id="importMD">.md を開く</button>
    <button type="button" class="outline" id="saveMD">.md を保存</button>
    <span class="sub" id="fileName"></span></div>
    <label>タイトル<input required name="title" maxlength="120" placeholder="記事のタイトル"></label>
    <label>公開URL（slug）<input name="slug" required maxlength="80" placeholder="macbook-air-3months" autocapitalize="off" spellcheck="false" aria-describedby="slugPreview"></label>
    <div class="sub" id="slugPreview" style="overflow-wrap:anywhere;margin:4px 0 16px"></div>
    <div class="summary-tools"><label for="summary">一覧の紹介文（任意）</label>
      <button class="outline" type="button" id="useSelection">本文の選択範囲を使う</button>
      <button class="outline" type="button" id="autoSummary">自動に戻す</button></div>
    <input id="summary" name="summary" placeholder="空欄なら見出しを飛ばして本文から自動で抜粋" aria-describedby="summaryPreview">
    <div id="summaryPreview"></div>
    <div class="fields"><label>タグ（カンマ区切り）<input name="tags" placeholder="OSPF, Cisco"></label>
    <label>日付<input required type="date" name="date"></label>
    <label>記事 ID<input required pattern="[a-zA-Z0-9_\\-]+" name="id"></label></div>
    <details class="cover-picker">
      <summary><canvas id="chosen" width="96" height="68" aria-hidden="true"></canvas>サムネイル <strong id="coverName"></strong><span>選び直す</span></summary>
      <fieldset><legend>記事一覧に表示する絵</legend>
      ${Object.entries(covers).map(([key,[label]])=>`<label><input type="radio" name="art" value="${key}"><span><canvas width="96" height="68" data-cover="${key}" aria-hidden="true"></canvas>${label}</span></label>`).join('')}
      </fieldset>
    </details>
    <div class="tools md-tools" role="group" aria-label="本文の装飾">
      <button type="button" class="outline" id="mdMajor">見出し</button>
      <button type="button" class="outline" id="mdMinor">小見出し</button>
      <button type="button" class="outline" id="mdStrong">太字</button>
      <button type="button" class="outline" id="mdTable" title="カーソル位置に2列の表を挿入">表を挿入</button>
      <button type="button" class="outline" id="mdImage">画像を挿入</button>
      <input type="file" id="imageFiles" hidden multiple accept="image/png,image/jpeg,image/webp,image/gif">
      <button type="button" class="outline" id="mdNote">💡 補足</button>
      <span class="sub">本文を選択して使えます</span>
    </div>
    <div class="sub" id="imageNotice" role="status">本文に画像をペースト・ドロップできます。下書き中も画像は docs/images/ に保存されます。</div>
    <div class="split"><label>本文 · Markdown<textarea aria-describedby="imageNotice" required name="body" placeholder="見出しから書き始めても大丈夫だよ。"></textarea></label>
    <div>プレビュー<span class="sub" id="count"></span><article class="prose" id="live"></article></div></div>
    <div class="tools"><button class="outline primary">下書きを保存</button>
    <button id="studioSave" class="outline primary" type="button">公開用に保存</button>
    <button id="publishJS" type="button" class="outline">この1本を反映した posts.js を出力</button>
    <output id="status" role="status"></output></div>
    <p class="sub">下書きはこのブラウザに保存。記事 ID が同じなら更新、別の ID なら新規追加。公開にはファイルの反映と push が必要だよ。</p>
    <details><summary>記事を選ぶ</summary><a href="#write" id="newPost">＋ 新規作成</a>
    ${all().map(x=>'<a href="#write-'+x.id+'">'+esc(x.title)+(draft().some(d=>d.id===x.id)?'（下書き）':'')+'</a>').join('')}
    </details>
    <details><summary>従来の一括出力</summary><button class="outline" type="button" id="export">全下書きを含めて posts.js を出力</button></details>
    </form>`)
  const form=$('writer'), fields=form.elements, status=$('status')
  form.querySelectorAll('[data-cover]').forEach(c=>drawCover(c,c.dataset.cover))
  let dirty=false
  function data(){
    const p=Object.fromEntries(new FormData(form))
    p.summary=(p.summary||'').trim()
    if(!p.summary)delete p.summary
    p.tags=p.tags.split(/[,、，]/).map(t=>t.trim()).filter(Boolean)
    p.art=p.art||'cli'
    return p
  }
  function preview(){
    const p=data()
    const error=slugError(p)
    fields.namedItem('slug').setCustomValidity(error)
    $('slugPreview').textContent=error || (window.naviRoutes?.root||'/')+'blog/'+p.slug+'/'
    if($('chosen').dataset.key!==p.art){
      drawCover($('chosen'),p.art)
      $('chosen').dataset.key=p.art
      $('coverName').textContent=covers[p.art][0]
    }
    $('fileName').textContent=p.id+'.md'
    $('summaryPreview').textContent=(p.summary?'一覧 · ':'自動 · ')+(cardSummary(p)||'本文を入力するとここに表示されます')
    $('count').textContent='  ·  '+p.body.length+' 文字'
    $('live').innerHTML='<h2>'+esc(p.title||'無題')+'</h2><div class="sub">'+esc([p.date,...p.tags].join('  ·  '))+'</div>'+blogHTML(p.body)
  }
  function fill(p){
    fields.namedItem('slug').value=p.slug || (posts.some(x=>x.id===p.id)?currentSlug(p):'')
    fields.namedItem('summary').value=p.summary||''
    fields.namedItem('art').value=Object.hasOwn(covers,p.art)?p.art:'cli'
    for(const key of ['title','id','date','body','tags']) fields.namedItem(key).value=Array.isArray(p[key])?p[key].join(', '):p[key]
    preview()
  }
  function setSummary(value){
    const field=fields.namedItem('summary')
    if(field.value && value!==field.value && !confirm('今の紹介文を'+(value?'選択した文章に置き換える？':'消して自動表示に戻す？')))return
    field.value=value
    dirty=true
    status.textContent='未保存'
    preview()
    field.focus()
  }
  $('useSelection').onclick=()=>{
    const body=fields.namedItem('body')
    const selected=body.value.slice(body.selectionStart,body.selectionEnd).trim()
    if(!selected){alert('本文の入力欄で、使いたい文章を選択してね。');body.focus();return}
    setSummary(selected.replace(/\s*\n\s*/g,' '))
  }
  $('autoSummary').onclick=()=>setSummary('')
  fill(current)
  form.oninput=e=>{if(e.target.id!=='mdFile'){dirty=true;status.textContent='未保存';preview()}}
  function formatBody(kind){
    const box=fields.namedItem('body'), text=box.value
    let a=box.selectionStart,b=box.selectionEnd
    if(kind==='strong'){
      if(a===b || text.slice(a,b).includes('\n')){
        box.focus()
        status.textContent='太字にする箇所を1行の中で選んでね'
        return
      }
    }else{
      a=text.slice(0,a).lastIndexOf('\n')+1
      if(b>a && text[b-1]==='\n')b--
      const end=text.indexOf('\n',b)
      b=end<0?text.length:end
    }
    const old=text.slice(a,b)
    let value
    if(kind==='strong'){
      value=old.startsWith('**')&&old.endsWith('**')?old.slice(2,-2):'**'+old+'**'
    }else if(kind==='note'){
      value='> [!NOTE] 補足\n'+(old||'ここに補足を書く').split('\n').map(t=>'> '+t.replace(/^　/,'')).join('\n')
    }else{
      if(old.includes('\n')){status.textContent='見出しにする行を1つだけ選んでね';box.focus();return}
      value=(kind==='major'?'## ':'### ')+(old.trim().replace(/^(?:#{1,3}|[-*]) +/,'')||'見出し')
    }
    box.focus()
    box.setRangeText(value,a,b,'end')
    if(!old)box.setSelectionRange(a+value.lastIndexOf(' ')+1,a+value.length)
    box.dispatchEvent(new Event('input',{bubbles:true}))
  }
  $('mdMajor').onclick=()=>formatBody('major')
  $('mdMinor').onclick=()=>formatBody('minor')
  $('mdStrong').onclick=()=>formatBody('strong')
  $('mdTable').onclick=()=>{
    const box=fields.namedItem('body'), pos=box.selectionEnd
    const prefix=box.value.slice(0,pos)
    const pad=!prefix||prefix.endsWith('\n\n')?'':prefix.endsWith('\n')?'\n':'\n\n'
    const sample='| 項目 | 内容 |\n| --- | --- |\n| 項目1 | 値1 |\n| 項目2 | 値2 |'
    box.focus()
    box.setRangeText(pad+sample+'\n\n',pos,pos,'end')
    const first=pos+pad.length+2
    box.setSelectionRange(first,first+2)
    box.dispatchEvent(new Event('input',{bubbles:true}))
  }
  // Keep the editor selection and let the normal input event refresh the preview.
  const body=fields.namedItem('body'), picker=$('imageFiles'), notice=$('imageNotice')
  const imageButton=$('mdImage')
  let inserting=false
  async function insertImages(files){
    if(!files.length || inserting || body.disabled)return
    const start=body.selectionEnd, original=body.value
    const controls=Array.from(form.elements).filter(x=>!x.disabled && x!==body)
    inserting=true
    body.readOnly=true
    controls.forEach(x=>x.disabled=true)
    const blocks=[]
    let error=''
    try{
      for(const file of files){
        notice.textContent='画像を保存中… '+(blocks.length+1)+' / '+files.length
        if(file.size>32*1024*1024)throw Error('画像は1枚32 MiB以内にしてね。')
        if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.type))throw Error('PNG・JPEG・WebP・GIF に対応しているよ。')
        const url=URL.createObjectURL(file)
        try{
          const img=new Image()
          img.src=url
          await img.decode()
        }catch{throw Error('画像を読み込めなかったよ。')}
        finally{URL.revokeObjectURL(url)}
        const res=await fetch('/_studio/image',{method:'POST',headers:{'X-Navi-Studio':'1'},body:file})
        if(!res.headers.get('content-type')?.includes('json'))throw Error('python3 navi.py でStudioを再起動してね。')
        const result=await res.json()
        if(!res.ok)throw Error(res.status===404?'Studioを再起動してね。':result.error)
        if(!/^images\/article-[a-f0-9]{24}\.(png|jpg|webp|gif)$/.test(result.src))throw Error('画像の保存先を確認してね。')
        blocks.push('![画像の説明]('+result.src+')')
      }
    }catch(e){error=e instanceof TypeError?'Studioとの通信に失敗したよ。python3 navi.py の起動を確認してね。':e.message}
    finally{
      inserting=false
      body.readOnly=false
      controls.forEach(x=>x.disabled=false)
    }
    if(!body.isConnected)return
    if(blocks.length){
      const pos=body.value===original?start:body.selectionEnd
      const left=body.value.slice(0,pos),right=body.value.slice(pos)
      const before=!left||left.endsWith('\n\n')?'':left.endsWith('\n')?'\n':'\n\n'
      const after=right.startsWith('\n\n')?'':right.startsWith('\n')?'\n':'\n\n'
      body.focus()
      body.setRangeText(before+blocks.join('\n\n')+after,pos,pos,'end')
      body.dispatchEvent(new Event('input',{bubbles:true}))
    }
    notice.textContent=(blocks.length?blocks.length+'枚を docs/images/ に保存。「画像の説明」を書き換えてね。 ':'')+error
  }
  imageButton.onclick=()=>picker.click()
  picker.onchange=()=>{
    const files=Array.from(picker.files)
    picker.value=''
    insertImages(files)
  }
  body.onpaste=e=>{
    const files=Array.from(e.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'))
    if(!files.length)return
    e.preventDefault()
    insertImages(files)
  }
  body.ondragover=e=>{
    if(!Array.from(e.dataTransfer.types).includes('Files'))return
    e.preventDefault()
    e.dataTransfer.dropEffect='copy'
    body.classList.add('image-hover')
  }
  body.ondragleave=()=>body.classList.remove('image-hover')
  body.ondrop=e=>{
    body.classList.remove('image-hover')
    if(!e.dataTransfer.files.length)return
    e.preventDefault()
    insertImages(Array.from(e.dataTransfer.files))
  }
  $('mdNote').onclick=()=>formatBody('note')
  $('importMD').onclick=()=>$('mdFile').click()
  $('mdFile').onchange=async e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(!file) return
    try {
      const p=readNote(await file.text(),file.name)
      if(dirty&&!confirm('未保存の入力を置き換える？')) return
      fill(p)
      dirty=true
      status.textContent='読み込み完了 · 未保存'
    } catch(err){alert(err.message)}
  }
  function check(){
    preview()
    if(inserting)return false
    if(!form.reportValidity()) return false
    const p=data()
    if(!p.title.trim()||!p.body.trim()){alert('タイトルと本文を入力してね');return false}
    return true
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(!check()) return
    const p=data()
    if(draft().some(d=>d.id===p.id)&&!confirm('同じ ID の下書きを更新する？')) return
    try{localStorage.naviDrafts=JSON.stringify([p,...draft().filter(x=>x.id!==p.id)])}
    catch{alert('保存できなかったよ。.md を保存してね');return}
    rememberEdit(p.id)
    dirty=false
    location.hash='post-'+p.id
  }
  $('saveMD').onclick=()=>{if(check()){const p=data();downloadBlog(p.id+'.md',noteText(p));status.textContent='.md をダウンロード中'}}
  const output=arr=>{
    const ready=arr.map(p=>({...p,slug:currentSlug(p)}))
    for(const p of ready){
      const error=slugError(p)
      if(error){alert(p.title+' · '+error);return}
    }
    arr=ready
    downloadBlog('posts.js','window.posts='+JSON.stringify(arr,null,2)+';\n')
  }
  $('studioSave').onclick=async()=>{
    if(!check())return
    const p=data(),old=posts.find(x=>x.id===p.id)
    const warn=old&&currentSlug(old)!==p.slug?'（以前の slug のページは削除されます）':''
    if(!confirm('「'+p.title+'」を公開用に保存して記事ページを更新する？'+warn+' 同じ ID の下書きは保存後に一覧から外れるよ。GitHub には送信しないよ。'))return
    const before=localStorage.naviDrafts
    const locked=modal.oncancel
    modal.oncancel=e=>e.preventDefault()
    const controls=Array.from(form.elements).filter(x=>!x.disabled)
    controls.forEach(x=>x.disabled=true)
    status.textContent='保存中…'
    try{
      const res=await fetch('/_studio/save',{method:'POST',headers:{'Content-Type':'application/json','X-Navi-Studio':'1'},body:JSON.stringify({post:p,expected:posts})})
      if(!res.headers.get('content-type')?.includes('json'))throw Error('python3 navi.py でサーバーを起動してね。')
      const result=await res.json()
      if(!res.ok)throw Error(result.error)
      posts.splice(0,posts.length,p,...posts.filter(x=>x.id!==p.id))
      if(window.naviRoutes)window.naviRoutes.slugs=result.slugs
      rememberEdit(p.id)
      dirty=false
      let note='保存完了。'
      try{
        if(before===localStorage.naviDrafts){
          const keep=draft().filter(x=>x.id!==p.id)
          if(keep.length!==draft().length)localStorage.naviDrafts=JSON.stringify(keep)
        }else note+='別タブの下書きは残したよ。'
      }catch{note+='下書きは残っているよ。'}
      status.textContent=note
      const link=document.createElement('a')
      link.textContent='プレビュー ↗';link.href='/docs/blog/'+p.slug+'/';link.target='_blank';link.rel='noopener'
      status.append(link)
    }catch(err){status.textContent=err.message}
    finally{modal.oncancel=locked;controls.forEach(x=>x.disabled=false)}
  }
  $('publishJS').onclick=()=>{
    if(!check())return
    const p=data(), old=posts.find(x=>x.id===p.id)
    if(old&&!confirm('「'+old.title+'」を更新した posts.js を出力する？')) return
    output([p,...posts.filter(x=>x.id!==p.id)])
  }
  $('export').onclick=()=>{if(confirm('保存済みの全下書きを含むよ。未保存の入力は含まれないよ。出力する？'))output(all())}
  form.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#write"]')
    if(!link)return
    if(dirty&&!confirm('未保存の入力を破棄する？')){e.preventDefault();return}
    if(location.hash===link.hash){e.preventDefault();route()}
  })
}
function route(){
if(window.readerPage(location.hash.slice(1)||'blog',all(),true))return
let hash=location.hash.slice(1)||'blog',tab=['about','work'].includes(hash)?hash:'blog'
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+tab))
if(tab==='work')feed.innerHTML='<section class="prose"><h2>学園祭のWi-Fi運用</h2><p>来場者向けの無線LANを構築・運用しました。ArubaのアクセスポイントとCiscoのスイッチを使い、VLANによるネットワークの分離や端末からの速度測定に取り組みました。</p><h2>ChuNOG8 でのネットワーク構築</h2><p>イベントの通信環境を支えるNOCチームに参加しました。VyOSを使い、BGPの経路交換やDHCPリレー、IPv6のルータ広告を扱いました。</p><h2>ConvivialNet での技術教育</h2><p>大学のネットワーク部でサブリーダーと教育係を務めています。15人が参加した体験会では、LANケーブルを実際に作るプログラムを運営しました。</p></section>'
else if(tab==='about')feed.innerHTML='<section class="prose"><h2>ConvivialNet</h2><p>中京大学の学生が運営するプロジェクトで、ネットワーク部のサブリーダーと教育係を務めています。体験会では、参加者と一緒にLANケーブルを作りました。</p><div class="by"><a class="outline" href="https://www.convivial.ne.jp/index.php" target="_blank" rel="noopener noreferrer">公式サイト</a><a class="outline" href="https://x.com/ConvivialNet" target="_blank" rel="noopener noreferrer">公式X（@ConvivialNet）</a></div><h2>ネットワークを学ぶ理由</h2><p>中京大学 工学部 情報工学科で学んでいます。イベント会場で利用者の端末が通信できるまでに、無線LANやスイッチ、ルータがどう連携するのかに興味があります。将来は通信事業者のネットワーク設計・構築に携わりたいです。</p><h3>検証や運用で使った技術</h3><p>Cisco IOS、VyOS、Aruba AP、VLAN、OSPF、BGP、IPv6、Linux、Docker</p><h3>研究テーマ</h3><p>機能安全通信における暗号方式の誤り伝搬特性を調べています。通信中に生じたビット誤りが復号後のデータにどう現れるかを、方式ごとに整理しています。</p><h3>取得資格</h3><p>ITパスポート、情報セキュリティマネジメント、生成AIパスポート</p></section>'
else list(all())
if(hash==='write'||hash.startsWith('write-'))return editor(hash.slice(6))
if(modal.open)modal.close()
}
modal.onclose=()=>{if(/^#write/.test(location.hash))history.replaceState(null,'','#blog')}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
window.onhashchange=route;route()
window.addEventListener('DOMContentLoaded',()=>{
  if(location.hash==='#manage')$('manage-open')?.click()
})
