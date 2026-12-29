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
  window.blogHTML = body => {
    const lines=body.replace(/\r\n?/g,'\n').split('\n'), out=[], toc=[]
    let paragraph=[]
    function flush(){
      if(paragraph.length) out.push('<p>'+inline(paragraph.join('\n'))+'</p>')
      paragraph=[]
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
      } else if((m=line.match(/^(#{1,3}) +(.+)/))){
        flush()
        const level=m[1].length===3?'h4':'h3'
        toc.push('<button type="button" data-section="'+toc.length+'">'+escape(m[2])+'</button>')
        out.push('<'+level+'>'+inline(m[2])+'</'+level+'>')
      } else if(/^([-*]|\d+\.) +/.test(line)){
        flush()
        const ordered=/^\d/.test(line), tag=ordered?'ol':'ul', prefix=ordered?/^\d+\. +/:/^[-*] +/
        const items=[line]
        while(i<lines.length && prefix.test(lines[i])) items.push(lines[i++])
        out.push('<'+tag+'>'+items.map(s=>'<li>'+inline(s.replace(prefix,''))+'</li>').join('')+'</'+tag+'>')
      } else paragraph.push(line)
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
    if(!s || /^(?:#{1,6}|---+$|___+$|\*\*\*+$|!\[|\|)/.test(s) || /^(?:    |\t)/.test(line)){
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
