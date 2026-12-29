// Only loaded by the local editor.
(() => {
  const records=window.posts
  const key='naviDrafts'
  const read=()=>JSON.parse(localStorage.getItem(key)||'[]')
  const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const serialize=items=>'window.posts='+JSON.stringify(items,null,2)+';\n'
  function matches(raw){
    const text=raw.trim().replace(/;$/,'').trim().replace(/\r\n/g,'\n')
    if(!text.startsWith('window.posts=')) return false
    try{return JSON.stringify(JSON.parse(text.slice(13)))===JSON.stringify(records)}
    catch{
      const legacy=records.map(p=>"{id:'"+p.id+"',title:'"+p.title+"',date:'"+p.date+"',tags:['"+p.tags.join("','")+"'],art:'"+p.art+"',body:`"+p.body+"`}")
      return text==='window.posts=[\n'+legacy.join(',\n')+']'
    }
  }
  const dialog=document.createElement('dialog')
  dialog.id='post-manager'
  dialog.setAttribute('aria-label','記事管理')
  document.body.append(dialog)
  const style=document.createElement('style')
  style.textContent=`
  #post-manager{padding:clamp(14px,4vw,28px);width:min(660px,96%)}
  #post-manager .actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin:12px 0}
  #post-manager b{margin-right:auto}
  #post-manager label{display:flex;align-items:center;gap:14px;border-bottom:1px solid var(--line);padding:15px 6px;cursor:pointer;overflow-wrap:anywhere}
  #post-manager input{width:19px;height:19px;margin:0;flex:none;accent-color:var(--accent)}
  #post-manager label:has(:checked){background:var(--tag)}
  #post-manager small{display:block;color:var(--sub)}
  #post-manager button[aria-pressed=true]{background:var(--tag);color:var(--accent)}
  #post-manager button:disabled{opacity:.48;cursor:default}
  #post-manager .remove{color:#b02d4b;border-color:#d9758c}
  .dark #post-manager .remove{color:#ffa7bb}
  #post-manager output{display:block;color:var(--accent);font-size:14px}
  @media(max-width:530px){header .bar:has(#manage-open){height:auto;padding:8px 0;flex-wrap:wrap}header .bar:has(#manage-open) .outline{padding:5px 9px;font-size:13px}}`
  document.head.append(style)
  const open=document.createElement('button')
  open.id='manage-open'
  open.className='outline'
  open.textContent='記事管理'
  document.querySelector('header a[href="#write"]').before(open)
  const get=id=>dialog.querySelector('#'+id)
  function show(drafts=false){
    const data=drafts?read():records
    const direct=!drafts&&typeof window.showOpenFilePicker==='function'
    dialog.innerHTML=`<div class="actions"><b>記事管理</b><button class="outline" id="done">閉じる</button></div>
      <div class="actions"><button class="outline" id="pub" aria-pressed="${!drafts}">公開用（${records.length}）</button>
      <button class="outline" id="local" aria-pressed="${drafts}">下書き（${read().length}）</button></div>
      <p class="sub">${drafts?'このブラウザ内の下書きだけを削除します。公開用の記事は残ります。':'取り下げる記事を選んでください。下書きは残ります。公開サイトへの反映には GitHub への push が必要です。'}</p>
      ${data.map((p,i)=>`<label><input type="checkbox" value="${i}"><span>${escape(p.title)}<small>${escape(p.date)} · ${escape(p.id)}</small></span></label>`).join('')||'<p>記事はありません。</p>'}
      <div class="actions">
      ${drafts?'<button class="outline remove" id="erase">下書きを削除</button>':(direct?'<button class="outline remove" id="writeFile">選んだ記事を取り下げる</button>':'')+'<button class="outline" id="saveFile">選択分を除いてダウンロード</button>'}
      <button class="outline" id="reset">選択解除</button></div>
      <output role="status" id="notice"></output>`
    const notice=get('notice')
    const checked=()=>Array.from(dialog.querySelectorAll('input:checked'),e=>Number(e.value))
    function update(){
      const n=checked().length
      dialog.querySelectorAll('button:is(#reset,#erase,#saveFile,#writeFile)').forEach(b=>b.disabled=!n)
      notice.textContent=n?n+'件選択中 · 残り'+(data.length-n)+'件':''
    }
    dialog.onchange=update
    get('done').onclick=()=>dialog.close()
    get('pub').onclick=()=>show(false)
    get('local').onclick=()=>show(true)
    get('reset').onclick=()=>show(drafts)
    update()
    async function apply(mode){
      const indices=checked()
      if(!indices.length)return
      const kept=data.filter((p,i)=>!indices.includes(i))
      const action=drafts?'下書きを削除します。元には戻せません。':mode==='disk'?'次に選ぶ docs/posts.js を更新して、以下の記事を取り下げます。':'以下の記事を除いた posts.js をダウンロードします。'
      if(!confirm(action+'\n\n'+indices.map(i=>'・'+data[i].title+' ('+data[i].id+')').join('\n')+'\n\n残り '+kept.length+'件。続けますか？'))return
      try{
        if(drafts){
          if(JSON.stringify(read())!==JSON.stringify(data))throw Error('下書きが変更されたよ。一度閉じて開き直してね。')
          localStorage.setItem(key,JSON.stringify(kept))
          show(true)
          get('notice').textContent=indices.length+'件の下書きを削除したよ。'
          if(typeof route==='function') route()
          return
        }
        const result=serialize(kept)
        if(mode==='disk'){
          const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'portfolio/docs/posts.js',accept:{'text/javascript':['.js']}}]})
          const file=await handle.getFile()
          if(file.name!=='posts.js'||!matches(await file.text()))throw Error('ファイルが一致しないので中止したよ。再読み込みして portfolio/docs/posts.js を選んでね。')
          const writer=await handle.createWritable()
          try{await writer.write(result);await writer.close()}catch(e){await writer.abort().catch(()=>{});throw e}
          records.splice(0,records.length,...kept)
          show()
          get('notice').textContent='ローカルの posts.js を更新したよ。公開画面を確認してから push してね。'
          if(typeof route==='function')route()
        }else{
          const a=document.createElement('a')
          a.href=URL.createObjectURL(new Blob([result],{type:'text/javascript'}))
          a.download='posts.js'
          a.click()
          setTimeout(()=>URL.revokeObjectURL(a.href),3000)
          notice.textContent='ダウンロードしたファイルで docs/posts.js を置き換えて、編集画面を再読み込みしてね。'
        }
      }catch(e){notice.textContent=e.name==='AbortError'?'キャンセルしたよ。':e.message}
    }
    if(drafts)get('erase').onclick=()=>apply('draft')
    else{
      if(direct)get('writeFile').onclick=()=>apply('disk')
      get('saveFile').onclick=()=>apply('download')
    }
  }
  open.onclick=()=>{show();dialog.showModal()}
})()
