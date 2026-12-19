(function(){
  var menu=document.getElementById('menu'),side=document.getElementById('side');
  function setMenu(o){menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');side.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''}
  menu.addEventListener('click',function(){setMenu(!side.classList.contains('open'))});
  side.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

  // highlight the paragraph that states "the one rule"
  document.querySelectorAll('.doc p').forEach(function(p){if(/^the one rule/i.test(p.textContent.trim()))p.classList.add('rule')});

  // scroll spy for both the right-hand list and the sidebar sub-list
  var heads=[].slice.call(document.querySelectorAll('.doc h2[id],.doc h3[id]'));
  var links=[].slice.call(document.querySelectorAll('.toc a,.side .sub a'));
  function spy(){
    var cur=null,y=innerHeight*0.25;
    heads.forEach(function(h){if(h.getBoundingClientRect().top<y)cur=h.id});
    var h2=cur;if(cur){var el=document.getElementById(cur);while(el&&el.tagName!=='H2'){el=el.previousElementSibling}if(el)h2=el.id}
    links.forEach(function(a){var id=a.getAttribute('href').slice(1);a.classList.toggle('on',a.closest('.side')?id===h2:id===cur)});
  }
  addEventListener('scroll',spy,{passive:true});spy();

  // search: highlight matches, dim blocks without one, jump to the first
  var q=document.getElementById('q'),doc=document.getElementById('doc'),nohit=document.getElementById('nohit');
  var blocks=[].slice.call(doc.querySelectorAll(':scope > p, :scope > ul, :scope > ol, :scope > .tbl, :scope > h2, :scope > h3, :scope > h4'));
  function clear(){doc.querySelectorAll('mark').forEach(function(m){m.replaceWith(document.createTextNode(m.textContent))});doc.normalize();blocks.forEach(function(b){b.classList.remove('dim')})}
  function run(){
    clear();var t=q.value.trim().toLowerCase();nohit.hidden=true;if(t.length<2)return;
    var first=null,any=false;
    blocks.forEach(function(b){
      if(b.textContent.toLowerCase().indexOf(t)<0){b.classList.add('dim');return}
      any=true;var w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),n,list=[];
      while(n=w.nextNode())list.push(n);
      list.forEach(function(n){var s=n.nodeValue,i=s.toLowerCase().indexOf(t);if(i<0)return;var f=document.createDocumentFragment(),p=0;
        while(i>=0){f.appendChild(document.createTextNode(s.slice(p,i)));var m=document.createElement('mark');m.textContent=s.slice(i,i+t.length);f.appendChild(m);if(!first)first=m;p=i+t.length;i=s.toLowerCase().indexOf(t,p)}
        f.appendChild(document.createTextNode(s.slice(p)));n.parentNode.replaceChild(f,n)});
    });
    nohit.hidden=any;if(first)first.scrollIntoView({block:'center'});
  }
  var tm;q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,180)});
  q.addEventListener('keydown',function(e){if(e.key==='Escape'){q.value='';run();q.blur()}});
  addEventListener('keydown',function(e){if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus()}});
})();
