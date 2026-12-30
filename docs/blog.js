(() => {
  const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  function inline(text) {
    return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|!?\[[^\]\n]+\]\([^\s()]+\))/g).map((part,i)=>{
      const s = escape(part)
      if (!(i%2)) return s
      if (part.startsWith('`')) return '<code>'+s.slice(1,-1)+'</code>'
      if (part.startsWith('**')) return '<strong>'+s.slice(2,-2)+'</strong>'
      const [,img,label,url] = part.match(/^(!?)\[([^\]]+)\]\((.+)\)$/)
      if (img && /^images\/(?:[\w-]+\/)*[\w.-]+\.(png|jpe?g|webp|gif)$/i.test(url))
        return '<img loading="lazy" src="'+(location.pathname.endsWith('/editor.html')?'docs/':'')+url+'" alt="'+escape(label)+'">'
      if (!img && /^https?:\/\//i.test(url))
        return '<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(label)+'</a>'
      return s
    }).join('')
  }
  function block(lines,lang='') {
    return '<section class="snippet"><div><span>'+escape(lang||'Code')+'</span><button type="button">コピー</button></div><pre><code>'+escape(lines.join('\n'))+'</code></pre></section>'
  }
  function cells(line){
    const s=line.trim()
    if(!s.includes('|'))return null
    const parts=[]
    let field=''
    for(let i=s.startsWith('|')?1:0;i<s.length;i++){
      if(s[i]==='\\' && s[i+1]==='|'){field+='|';i++}
      else if(s[i]==='|'){parts.push(field.trim());field=''}
      else field+=s[i]
    }
    if(field||!s.endsWith('|'))parts.push(field.trim())
    return parts.length>1 || (s.startsWith('|')&&parts.length)?parts:null
  }
  function readTable(lines,start){
    const divider=lines[start+1]
    if(!divider || !divider.includes('|') || !/^ {0,3}[:| -]+$/.test(divider))return null
    const headers=cells(lines[start]), marks=cells(divider)
    if(!headers||!marks||headers.length!==marks.length||!marks.every(s=>/^:?-{3,}:?$/.test(s)))return null
    const align=marks.map(m=>m.endsWith(':')?(m.startsWith(':')?'center':'right'):'left')
    function row(values,header){
      const tag=header?'th':'td'
      return '<tr>'+align.map((a,k)=>'<'+tag+(header?' scope="col"':'')+' class="col-'+a+'">'+inline(values[k]??'')+'</'+tag+'>').join('')+'</tr>'
    }
    let end=start+2,rows=[]
    while(end<lines.length && !/^(?:    |```|#{1,3} |[-*] |> )/.test(lines[end])){
      const values=cells(lines[end])
      if(!values || values.length>headers.length)break
      rows.push(row(values,false))
      end++
    }
    return {end,html:'<div class="md-table" tabindex="0" role="region" aria-label="表"><table><thead>'+row(headers,true)+'</thead><tbody>'+rows.join('')+'</tbody></table></div>'}
  }
  window.blogHTML = body => {
    const lines=body.replace(/\r\n?/g,'\n').split('\n'), out=[], toc=[]
    let paragraph=[]
    function flush(){
      if(paragraph.length) out.push('<p>'+inline(paragraph.join('\n'))+'</p>')
      paragraph=[]
    }
    function heading(level,label){
      const text=escape(label.replace(/\*\*([^*]+)\*\*|`([^`]+)`/g,'$1$2'))
      const cls=level==='h4'?' class="subsection"':''
      toc.push('<button type="button"'+cls+' data-section="'+toc.length+'">'+text+'</button>')
      out.push('<'+level+'>'+inline(label)+'</'+level+'>')
    }
    for(let i=0;i<lines.length;){
      let line=lines[i++], m
      if(!line.trim()) {flush();continue}
      if(line.startsWith('```')){
        flush()
        const code=[]
        while(i<lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++])
        i++
        out.push(block(code,line.slice(3).trim()))
      } else if(line.startsWith('    ')){
        flush()
        const code=[line.slice(4)]
        while(i<lines.length && lines[i].startsWith('    ')) code.push(lines[i++].slice(4))
        out.push(block(code))
      } else if(line.includes('|') && (m=readTable(lines,i-1))){
        flush()
        out.push(m.html)
        i=m.end
      } else if((m=line.match(/^(#{1,3}) +(.+)/))){
        flush()
        heading(m[1].length===3?'h4':'h3',m[2])
      } else if(/^>($| )/.test(line)){
        flush()
        const quote=[line.replace(/^> ?/,'')]
        while(i<lines.length && /^>($| )/.test(lines[i]))quote.push(lines[i++].replace(/^> ?/,''))
        const note=quote[0].match(/^\[!NOTE\](?:\s+(.+))?$/i)
        if(note)quote.shift()
        const copy=quote.join('\n').split(/\n\s*\n/).filter(Boolean).map(t=>'<p>'+inline(t)+'</p>').join('')
        out.push(note?'<div class="article-note" role="note"><div class="note-label"><span aria-hidden="true">💡</span>'+escape(note[1]||'補足')+'</div>'+copy+'</div>':'<blockquote>'+copy+'</blockquote>')
      } else if(/^([-*]|\d+\.) +/.test(line)){
        flush()
        const ordered=/^\d/.test(line), tag=ordered?'ol':'ul', prefix=ordered?/^\d+\. +/:/^[-*] +/
        const items=[line]
        while(i<lines.length && prefix.test(lines[i])) items.push(lines[i++])
        // A standalone topic followed immediately by full-width indented prose.
        const topic=line.slice(2).trim()
        if(!ordered && items.length===1 && /^- /.test(line) && /^　\S/.test(lines[i]||'') &&
           topic.length>0 && topic.length<=36 && !/[。！？]$/.test(topic) && !/^\[/.test(topic)){
          heading('h4',topic)
          continue
        }
        out.push('<'+tag+'>'+items.map(s=>'<li>'+inline(s.replace(prefix,''))+'</li>').join('')+'</'+tag+'>')
      } else {
        if(paragraph.length && /^(?:　|（)/.test(line))flush()
        paragraph.push(line.replace(/^　/,''))
      }
    }
    flush()
    return '<div class="blog-body">'+(toc.length>=2?'<details><summary>目次</summary>'+toc.join('')+'</details>':'')+out.join('')+'</div>'
  }
  document.addEventListener('click',async e=>{
    const btn=e.target.closest('.blog-body button')
    if(!btn) return
    if(btn.hasAttribute('data-section')){
      btn.closest('.blog-body').querySelectorAll('h3,h4')[Number(btn.dataset.section)]?.scrollIntoView({block:'start'})
      return
    }
    const code=btn.closest('.snippet').querySelector('code').textContent
    try {await navigator.clipboard.writeText(code);btn.textContent='コピー済み'}
    catch {prompt('コードをコピー',code);return}
    setTimeout(()=>btn.textContent='コピー',1500)
  })
})()

// A custom summary is plain text. Otherwise use the first prose paragraph.
function cardSummary(post){
  const custom=post.summary?.trim()
  if(custom)return custom
  let fence='', paragraph=[]
  for(const line of post.body.split(/\r?\n/)){
    const s=line.trim()
    if(fence){
      if(s.startsWith(fence))fence=''
      continue
    }
    if(/^(?:```|~~~)/.test(s)){
      if(paragraph.length)break
      fence=s.slice(0,3)
      continue
    }
    if(!s || /^(?:> ?\[!NOTE\]|#{1,6}|---+$|___+$|\*\*\*+$|!\[|\|)/.test(s) || /^(?:    |\t)/.test(line)){
      if(paragraph.length)break
      continue
    }
    const text=s.replace(/^>\s*|^(?:[-*+] |\d+\. )/,'')
      .replace(/!\[[^\]]*\]\([^)]*\)/g,'')
      .replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
      .replace(/(\*\*|__|`|~~)(.+?)\1/g,'$2').trim()
    if(text)paragraph.push(text)
    if(paragraph.join(' ').length>300)break
  }
  return paragraph.join(' ')
}
