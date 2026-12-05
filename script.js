(function(){
  var DAYS=["Isnin","Selasa","Rabu","Khamis","Jumaat"];
  var LABS=["Lab 1","Lab 2","Lab 3","Lab 4"];
  // P = [start,end] of each period; B = breaks that sit after these period numbers.
  var SESSIONS={
    pagi:{P:[["7:00","7:30"],["7:30","8:00"],["8:00","8:30"],["8:30","9:00"],["9:20","9:50"],["9:50","10:20"],["10:20","10:50"],["10:50","11:20"],["11:20","11:50"],["11:50","12:20"],["12:20","12:50"],["13:10","13:40"],["13:40","14:10"],["14:10","14:40"],["14:40","15:10"]],B:[4,11]},
    petang:{P:[["12:50","13:30"],["13:30","14:10"],["14:10","14:50"],["14:50","15:30"],["16:00","16:40"],["16:40","17:20"],["17:20","18:00"],["18:00","18:30"]],B:[4]}
  };
  var PALETTE=[["#f1edfa","#7b00ff","#6500d4"],["#e6f7f4","#0d9488","#0f766e"],["#fff1f2","#e11d48","#be123c"],
               ["#eff6ff","#2563eb","#1d4ed8"],["#fefce8","#ca8a04","#a16207"],["#fdf4ff","#c026d3","#a21caf"]];
  var KEY="labsync-v3", entries=[], session="pagi", mode="lab", value=LABS[0], editing=null, lastDeleted=null, tt=0;
  try{var s=localStorage.getItem(KEY);if(s)entries=JSON.parse(s)}catch(e){}
  if(!entries.length)entries=[
    {id:uid(),session:"pagi",lab:"Lab 1",day:0,start:2,len:2,teacher:"Cikgu Aina",cls:"4 Alpha",subject:"Sains"},
    {id:uid(),session:"pagi",lab:"Lab 1",day:0,start:5,len:3,teacher:"Cikgu Hafiz",cls:"5 Beta",subject:"Kimia"},
    {id:uid(),session:"pagi",lab:"Lab 1",day:1,start:8,len:2,teacher:"Puan Salmah",cls:"3 Cemerlang",subject:"Biologi"},
    {id:uid(),session:"pagi",lab:"Lab 2",day:2,start:3,len:2,teacher:"Cikgu Hafiz",cls:"2 Beta",subject:"Sains Komputer"},
    {id:uid(),session:"petang",lab:"Lab 1",day:0,start:1,len:2,teacher:"Puan Salmah",cls:"1 Alpha",subject:"Sains"}
  ];

  var $=function(id){return document.getElementById(id)};
  function uid(){return Math.random().toString(36).slice(2,10)}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(entries))}catch(e){}}
  function el(t,c,x){var d=document.createElement(t);if(c)d.className=c;if(x!=null)d.textContent=x;return d}
  function opt(sel,v,t){var o=document.createElement("option");o.value=v;o.textContent=t;sel.appendChild(o)}
  function same(a,b){return String(a).trim().toLowerCase()===String(b).trim().toLowerCase()}
  function S(){return SESSIONS[session]}
  function seg(p){var n=0;S().B.forEach(function(b){if(b<p)n++});return n}
  function col(p){return 1+p+seg(p)}
  function place(d,row,c,span){d.style.gridRow=row;d.style.gridColumn=c+(span?" / span "+span:"")}
  function canon(field,v){for(var i=0;i<entries.length;i++)if(same(entries[i][field],v))return entries[i][field];return v}
  function theme(name){var h=0,n=String(name).trim().toLowerCase();for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return PALETTE[h%PALETTE.length]}

  function toast(t,bad,undo){
    var d=$("toast");d.className="toast on"+(bad?" bad":"");d.textContent=t;
    if(undo){var b=el("button",null,"Undo");b.type="button";b.onclick=function(){d.className="toast";undo()};d.appendChild(b)}
    clearTimeout(tt);tt=setTimeout(function(){d.className="toast"},5000);
  }

  // Returns a message if the session can't go there, else "".
  function conflict(e,ignoreId){
    var end=e.start+e.len-1, n=SESSIONS[e.session].P.length;
    if(e.start<1||end>n||seg(e.start)!==seg(end))
      return "A session can't run through a break or past the last period. Shorten it or pick another start.";
    for(var i=0;i<entries.length;i++){
      var o=entries[i];
      if(o.id===ignoreId||o.session!==e.session||o.day!==e.day)continue;
      if(e.start>o.start+o.len-1||o.start>end)continue;
      if(o.lab===e.lab)return e.lab+" is already booked then ("+o.cls+", "+o.teacher+").";
      if(same(o.teacher,e.teacher))return e.teacher+" is already teaching "+o.cls+" in "+o.lab+" at that time.";
      if(same(o.cls,e.cls))return e.cls+" already has a session in "+o.lab+" at that time.";
    }
    return "";
  }

  function field(){return mode}
  function refreshValues(){
    var items=mode==="lab"?LABS:entries.map(function(e){return e[mode]}).filter(function(v,i,a){return a.indexOf(v)===i}).sort();
    var sel=$("vValue");sel.innerHTML="";
    items.forEach(function(v){opt(sel,v,v)});
    if(items.indexOf(value)<0)value=items[0]||"";
    sel.value=value;
    $("empty").textContent=items.length?"":"Nothing here yet. Use + Add Session to create the first one.";
    var dt=$("dlT"),dc=$("dlC");dt.innerHTML="";dc.innerHTML="";
    entries.map(function(e){return e.teacher}).filter(function(v,i,a){return a.indexOf(v)===i}).forEach(function(v){opt(dt,v,"")});
    entries.map(function(e){return e.cls}).filter(function(v,i,a){return a.indexOf(v)===i}).forEach(function(v){opt(dc,v,"")});
  }

  function render(){
    var s=S(),n=s.P.length;
    $("title").textContent=value||"Timetable";
    var cols=["96px"],g=$("grid");
    for(var p=1;p<=n;p++){cols.push("minmax(66px,1fr)");if(s.B.indexOf(p)>-1)cols.push("34px")}
    g.style.gridTemplateColumns=cols.join(" ");
    g.style.minWidth=(96+n*66+s.B.length*34)+"px";
    g.innerHTML="";

    var c=el("div","hc");place(c,1,1);g.appendChild(c);
    s.P.forEach(function(t,i){
      var h=el("div","hc");place(h,1,col(i+1));
      h.appendChild(el("div",null,t[0]));h.appendChild(el("div",null,t[1]));h.appendChild(el("b",null,i+1));
      g.appendChild(h);
    });
    s.B.forEach(function(b,i){
      var cn=1+b+i+1,h=el("div","hc rh","");place(h,1,cn);h.appendChild(el("b",null,"·"));g.appendChild(h);
      var r=el("div","rehat","REHAT");r.style.gridColumn=cn;g.appendChild(r);
    });

    DAYS.forEach(function(dn,di){
      var dl=el("div","dl",dn);place(dl,2+di,1);g.appendChild(dl);
      for(var p=1;p<=n;p++)(function(p){
        var cell=el("div","cell");place(cell,2+di,col(p));
        cell.onclick=function(){openModal(null,{day:di,start:p})};
        cell.addEventListener("dragover",function(ev){ev.preventDefault();cell.classList.add("over")});
        cell.addEventListener("dragleave",function(){cell.classList.remove("over")});
        cell.addEventListener("drop",function(ev){
          ev.preventDefault();cell.classList.remove("over");
          move(ev.dataTransfer.getData("text/plain"),di,p);
        });
        g.appendChild(cell);
      })(p);
    });

    entries.filter(function(e){return e.session===session&&e[mode]===value}).forEach(function(e){g.appendChild(card(e))});
  }

  function card(e){
    var d=el("div","entry"),t=theme(e.teacher);
    d.tabIndex=0;d.draggable=true;d.dataset.len=Math.min(e.len,3);d.title="Click to edit";
    d.style.setProperty("--bg-c",t[0]);d.style.setProperty("--bd-c",t[1]);d.style.setProperty("--tx-c",t[2]);
    place(d,2+e.day,col(e.start),e.len);
    d.appendChild(el("div","cls",mode==="cls"?e.lab:e.cls));
    d.appendChild(el("div","tch",(mode==="teacher"?e.lab:e.teacher)+(e.subject?" · "+e.subject:"")));
    var x=el("button","del","×");x.type="button";x.setAttribute("aria-label","Delete "+e.cls);
    x.onclick=function(ev){ev.stopPropagation();remove(e.id)};
    d.appendChild(x);
    d.onclick=function(){openModal(e)};
    d.onkeydown=function(ev){if(ev.key==="Enter"&&ev.target===d)openModal(e)};
    d.addEventListener("dragstart",function(ev){
      ev.dataTransfer.setData("text/plain",e.id);ev.dataTransfer.effectAllowed="move";
      setTimeout(function(){d.classList.add("dragging");$("grid").classList.add("drag")},0);
    });
    d.addEventListener("dragend",function(){d.classList.remove("dragging");$("grid").classList.remove("drag")});
    return d;
  }

  function move(id,day,start){
    var e=entries.filter(function(o){return o.id===id})[0];
    if(!e||(e.day===day&&e.start===start))return;
    var next={id:e.id,session:e.session,lab:e.lab,day:day,start:start,len:e.len,teacher:e.teacher,cls:e.cls};
    var err=conflict(next,e.id);
    if(err){toast(err,true);return}
    e.day=day;e.start=start;save();render();
    toast("Moved "+e.cls+" to "+DAYS[day]+", period "+start+".");
  }

  function remove(id){
    var e=entries.filter(function(o){return o.id===id})[0];if(!e)return;
    entries=entries.filter(function(o){return o.id!==id});
    lastDeleted=e;save();refreshValues();render();
    toast("Deleted "+e.cls+".",false,function(){
      if(lastDeleted&&!conflict(lastDeleted)){
        entries.push(lastDeleted);value=lastDeleted[mode];save();refreshValues();render();toast("Restored "+lastDeleted.cls+".");lastDeleted=null;
      }else toast("Can't restore: that slot is taken now.",true);
    });
  }

  function openModal(e,pre){
    pre=pre||{};editing=e?e.id:null;
    $("mTitle").textContent=(e?"Edit session":"Add session")+" · "+(session==="pagi"?"Sesi Pagi":"Sesi Petang");
    var st=$("mStart");st.innerHTML="";
    S().P.forEach(function(t,i){opt(st,i+1,"Period "+(i+1)+" ("+t[0]+")")});
    $("mLab").value=e?e.lab:(mode==="lab"&&value?value:LABS[0]);
    $("mDay").value=e?e.day:(pre.day||0);
    st.value=e?e.start:(pre.start||1);
    $("mLen").value=e?e.len:1;
    $("mTeacher").value=e?e.teacher:(mode==="teacher"?value:"");
    $("mCls").value=e?e.cls:(mode==="cls"?value:"");
    $("mSubject").value=e?(e.subject||""):"";
    $("mErr").textContent="";
    $("mDel").style.display=e?"":"none";
    $("modal").classList.add("on");
    (e?$("mTeacher"):($("mTeacher").value?$("mCls"):$("mTeacher"))).focus();
  }
  function closeModal(){$("modal").classList.remove("on");editing=null}

  $("f").addEventListener("submit",function(ev){
    ev.preventDefault();
    var teacher=$("mTeacher").value.trim(),cls=$("mCls").value.trim();
    if(!teacher||!cls)return;
    var e={id:editing||uid(),session:session,lab:$("mLab").value,day:+$("mDay").value,start:+$("mStart").value,len:+$("mLen").value,
      teacher:canon("teacher",teacher),cls:canon("cls",cls),subject:$("mSubject").value.trim()};
    var err=conflict(e,editing);
    if(err){$("mErr").textContent=err;return}
    if(editing)entries=entries.map(function(o){return o.id===editing?e:o});else entries.push(e);
    save();value=e[mode];refreshValues();render();closeModal();
    toast((editing?"Updated ":"Added ")+e.cls+" · "+e.lab+", "+DAYS[e.day]+", period "+e.start+".");
  });
  $("mDel").onclick=function(){var id=editing;closeModal();remove(id)};
  $("mCancel").onclick=closeModal;
  $("modal").addEventListener("mousedown",function(ev){if(ev.target===$("modal"))closeModal()});
  document.addEventListener("keydown",function(ev){if(ev.key==="Escape")closeModal()});

  LABS.forEach(function(l){opt($("mLab"),l,l)});
  DAYS.forEach(function(d,i){opt($("mDay"),i,d)});
  [1,2,3,4].forEach(function(n){opt($("mLen"),n,n+(n===1?" period":" periods"))});

  document.querySelectorAll(".stab").forEach(function(b){
    b.onclick=function(){
      session=b.dataset.s;
      document.querySelectorAll(".stab").forEach(function(x){x.classList.toggle("on",x===b)});
      render();
    };
  });
  $("vMode").onchange=function(){mode=this.value;refreshValues();render()};
  $("vValue").onchange=function(){value=this.value;render()};
  $("addBtn").onclick=function(){openModal(null)};
  $("printBtn").onclick=function(){window.print()};

  var n=new Date();
  $("gen").textContent="Timetable generated: "+n.getDate()+"/"+(n.getMonth()+1)+"/"+n.getFullYear();
  refreshValues();render();
})();
