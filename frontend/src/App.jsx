import React,{useEffect,useState}from'react';import axios from'axios';import ReactMarkdown from'react-markdown';import{LayoutDashboard,FolderOpen,Database,Bot,Building2,ChartNoAxesCombined,Upload,Search,LogOut,Send,FileText,CheckCircle2,ThumbsUp,ThumbsDown}from'lucide-react';
const api=axios.create({baseURL:'/api'});api.interceptors.request.use(c=>{let t=localStorage.getItem('wvn_token');if(t)c.headers.Authorization=`Bearer ${t}`;return c});
const nav=[['Dashboard',LayoutDashboard],['SOP Repository',FolderOpen],['Knowledge Database',Database],['AI Knowledge Chat',Bot],['Departments',Building2],['AI Analytics',ChartNoAxesCombined]];
function Login({done}){let[u,U]=useState(''),[p,P]=useState(''),[err,E]=useState('');async function go(e){e.preventDefault();try{let r=await api.post('/auth/login',{username:u,password:p});localStorage.setItem('wvn_token',r.data.access_token);done(r.data.user)}catch{E('Login failed. Check your WVN AD credentials.')}}return <div className="login"><form onSubmit={go}><div className="logo">WVN <b>IT</b></div><h1>Knowledge Base</h1><p>Internal IT knowledge and SOP assistant</p><label>AD username<input value={u} onChange={e=>U(e.target.value)} required/></label><label>Password<input type="password" value={p} onChange={e=>P(e.target.value)} required/></label>{err&&<p className="err">{err}</p>}<button className="primary">Sign in</button><small>Use your WVN Active Directory account</small></form></div>}
function Badge({v}){return <span className={'badge '+(v==='approved'?'green':v==='processed'?'blue':'amber')}>{v}</span>}
function Empty({children}){return <div className="empty"><FileText/>{children}</div>}
function Table({docs}){return <div className="tablewrap"><table><thead><tr><th>Document</th><th>Department</th><th>Type</th><th>Version</th><th>Status</th></tr></thead><tbody>{docs.map(d=><tr key={d.id}><td><b>{d.title}</b><small>{d.filename}</small></td><td>{d.department||'—'}</td><td>{d.knowledge_type||'—'}</td><td>{d.current_version}</td><td><Badge v={d.status}/></td></tr>)}</tbody></table>{!docs.length&&<Empty>No SOP documents found</Empty>}</div>}
export default function App(){let[user,U]=useState(null),[page,P]=useState('Dashboard'),[meta,M]=useState({departments:[],knowledge_types:[]}),[dash,D]=useState({}),[docs,S]=useState([]),[records,R]=useState([]),[notice,N]=useState(''),[msgs,Msgs]=useState([]),[q,Q]=useState(''),[sid,Sid]=useState(null),[busy,B]=useState(false);
useEffect(()=>{if(localStorage.getItem('wvn_token'))api.get('/me').then(r=>U(r.data)).catch(()=>localStorage.removeItem('wvn_token'))},[]);
useEffect(()=>{if(user)refresh()},[user,page]);
async function refresh(){
 const endpoints=[
  {name:'Metadata',run:()=>api.get('/meta'),set:M},
  {name:'Dashboard',run:()=>api.get('/dashboard'),set:D},
  {name:'SOP documents',run:()=>api.get('/documents'),set:S},
  {name:'Knowledge records',run:()=>api.get('/knowledge'),set:R}
 ];
 const results=await Promise.allSettled(endpoints.map(x=>x.run()));
 const errors=[];
 results.forEach((result,index)=>{
  const item=endpoints[index];
  if(result.status==='fulfilled') item.set(result.value.data);
  else {
   const status=result.reason?.response?.status;
   const detail=result.reason?.response?.data?.detail||result.reason?.message||'Unknown error';
   errors.push(item.name+': '+(status?'HTTP '+status+' - ':'')+detail);
  }
 });
 N(errors.length?errors.join(' | '):'');
}
function logout(){localStorage.removeItem('wvn_token');U(null)}
if(!user)return <Login done={U}/>;
return <div className="shell"><aside><div className="logo">WVN <b>IT</b><small>KNOWLEDGE BASE</small></div><p className="muted">WORKSPACE</p>{nav.map(([n,I])=><button className={'nav '+(page===n?'active':'')} onClick={()=>P(n)}><I size={18}/>{n}</button>)}<div className="bottom"><b>{user.username}</b><button className="nav" onClick={logout}><LogOut size={17}/>Sign out</button></div></aside><main><header><div><small>WVN / IT SERVICES</small><h2>{page}</h2></div><span>● Internal system</span></header>{notice&&<div className="notice" onClick={()=>N('')}>{notice} ×</div>}
{page==='Dashboard'&&<><div className="welcome"><div><h1>Good day, {user.username}</h1><p>Your centralized source for IT procedures and operational knowledge.</p></div><button className="primary" onClick={()=>P('SOP Repository')}><Upload size={16}/> Upload SOP</button></div><div className="stats">{[['Total SOP documents',dash.documents],['Processed documents',dash.processed],['Knowledge records',dash.knowledge_records],['Indexed chunks',dash.knowledge_chunks]].map(([n,v])=><div className="stat"><small>{n}</small><strong>{v??'—'}</strong></div>)}</div><div className="cols"><section className="panel"><h3>Documents by department</h3>{(dash.by_department||[]).map(x=><p className="deptline">{x.name}<b>{x.total}</b></p>)}</section><section className="panel promo"><Bot size={30}/><h3>Ask WVN IT Assistant</h3><p>Find answers from approved SOPs and troubleshooting guides.</p><button className="primary" onClick={()=>P('AI Knowledge Chat')}>Start conversation</button></section></div><section className="panel"><h3>Recently uploaded SOPs</h3><Table docs={docs.slice(0,6)}/></section></>}
{page==='SOP Repository'&&<Repository docs={docs} meta={meta} refresh={refresh} notice={N}/>}
{page==='Knowledge Database'&&<section className="panel"><h3>Structured knowledge records</h3><p className="muted">Records remain pending review until approved.</p><div className="tablewrap"><table><thead><tr><th>Code</th><th>Title</th><th>Department</th><th>Type</th><th>Source</th><th>Status</th><th/></tr></thead><tbody>{records.map(k=><tr key={k.id}><td>{k.record_code}</td><td><b>{k.title}</b><details className="analysis-details"><summary>View AI analysis</summary><pre>{JSON.stringify(k.extracted_json||{},null,2)}</pre></details></td><td>{k.department}</td><td>{k.knowledge_type}</td><td>{k.source_filename} · p.{k.source_page||'—'}</td><td><Badge v={k.status}/></td><td>{k.status!=='approved'&&<button className="small" onClick={async()=>{await api.post(`/knowledge/${k.id}/approve`);refresh()}}>Approve</button>}</td></tr>)}</tbody></table></div></section>}
{page==='AI Knowledge Chat'&&<Chat msgs={msgs} setMsgs={Msgs} q={q} setQ={Q} sid={sid} setSid={Sid} busy={busy} setBusy={B}/>}
{page==='Departments'&&<section className="panel"><h3>Department directory</h3><div className="deptgrid">{meta.departments.map(d=><div className="deptcard"><Building2/><b>{d.name}</b><small>{d.code}</small></div>)}</div><p className="muted">Master data is seeded in PostgreSQL.</p></section>}
{page==='AI Analytics'&&<section className="panel"><h3>AI usage analytics</h3><p className="muted">Feedback and chat data are stored. Usage charts can be added after operational telemetry requirements are confirmed.</p></section>}
<footer>WVN IT Knowledge Base <span>Internal Use Only · v1.0</span></footer></main></div>}
function Repository({docs,meta,refresh,notice}){
 let[open,O]=useState(false),[file,F]=useState(null),[title,T]=useState(''),[dep,D]=useState(''),[typ,Y]=useState(''),[code,C]=useState(''),[desc,X]=useState(''),[search,Q]=useState('');
 let[preview,V]=useState(null),[previewUrl,PU]=useState(''),[previewBusy,PB]=useState(false),[analyzing,AN]=useState('');
 async function upload(e){e.preventDefault();if(!file)return;let f=new FormData();f.append('file',file);f.append('title',title);f.append('department_id',dep);f.append('knowledge_type_id',typ);f.append('document_code',code);f.append('description',desc);try{let r=await api.post('/documents/upload',f);O(false);F(null);T('');C('');X('');notice(r.data.conversion?.status==='failed'?'SOP uploaded, but PowerPoint to PDF conversion failed: '+r.data.conversion.message:r.data.conversion?.status==='converted'?'SOP uploaded and PDF preview created successfully':'SOP uploaded successfully');refresh()}catch(e){notice(e.response?.data?.detail||'Upload failed')}}
 async function process(id){try{let r=await api.post('/documents/'+id+'/process');notice('Extracted '+r.data.chunks+' chunks. Knowledge record pending review.');refresh()}catch(e){notice(e.response?.data?.detail||'Processing failed')}}
 async function analyze(id){AN(id);try{let r=await api.post('/documents/'+id+'/analyze');notice('SOP analysis completed. Review the structured knowledge record.');refresh();}catch(e){notice(e.response?.data?.detail||'SOP analysis failed')}finally{AN('')}}
 async function openPreview(d){
  const ext=(d.filename||'').toLowerCase().split('.').pop();
  PB(true);
  V({id:d.id,title:d.title,filename:d.filename,pages:[],loading:true});
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  PU('');
  try{
   if(['pdf','ppt','pptx'].includes(ext)){
    const response=await api.get('/documents/'+d.id+'/render',{responseType:'blob'});
    const pdfBlob=new Blob([response.data],{type:'application/pdf'});
    const pdfUrl=URL.createObjectURL(pdfBlob);
    PU(pdfUrl);
    V({id:d.id,title:d.title,filename:d.filename});
   }else{
    const response=await api.get('/documents/'+d.id+'/preview');
    V({...response.data,id:d.id,title:d.title,filename:d.filename});
   }
  }catch(e){
   V({id:d.id,title:d.title,filename:d.filename,error:e.response?.data?.detail||e.message||'Cannot load document preview'});
  }finally{PB(false)}
 }
 function closePreview(){if(previewUrl)URL.revokeObjectURL(previewUrl);PU('');V(null)}
 async function removeSop(d){
  const ok=window.confirm('Delete SOP "'+d.title+'" and its converted PDF and related knowledge data? This action cannot be undone.');
  if(!ok)return;
  try{await api.delete('/documents/'+d.id);if(preview?.id===d.id)closePreview();notice('SOP deleted successfully');refresh()}
  catch(e){notice(e.response?.data?.detail||'Cannot delete SOP')}
 }
 let list=docs.filter(d=>(d.title+d.filename+(d.department||'')).toLowerCase().includes(search.toLowerCase()));
 return <><div className="toolbar"><div className="search"><Search/><input placeholder="Search SOP documents..." value={search} onChange={e=>Q(e.target.value)}/></div><button className="primary" onClick={()=>O(!open)}><Upload size={16}/> Upload SOP</button></div>
 {open&&<section className="panel"><h3>Upload new SOP</h3><form className="upload" onSubmit={upload}><label>Document title<input required value={title} onChange={e=>T(e.target.value)}/></label><div className="twocol"><label>Department<select required value={dep} onChange={e=>D(e.target.value)}><option value="">Select</option>{meta.departments.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>Knowledge type<select required value={typ} onChange={e=>Y(e.target.value)}><option value="">Select</option>{meta.knowledge_types.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label></div><div className="twocol"><label>Document code<input value={code} onChange={e=>C(e.target.value)}/></label><label>Description<input value={desc} onChange={e=>X(e.target.value)}/></label></div><label className="filepick"><Upload/>{file?.name||'Choose PDF, DOCX, XLSX, PPT, PPTX or TXT'}<input type="file" accept=".pdf,.docx,.xlsx,.ppt,.pptx,.txt" onChange={e=>F(e.target.files[0])} required/></label><button className="primary">Upload document</button></form></section>}
 <section className="panel"><h3>SOP Library · {list.length} documents</h3><div className="tablewrap"><table><thead><tr><th>Document</th><th>Department</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>{list.map(d=><tr key={d.id}><td><b>{d.title}</b><small>{d.filename}</small></td><td>{d.department||'—'}</td><td>{d.knowledge_type||'—'}</td><td><Badge v={d.status}/></td><td className="sop-actions"><button className="small" onClick={()=>openPreview(d)}>View SOP</button><button className="small" disabled={!['processed','approved'].includes(d.status)} onClick={()=>analyze(d.id)}>{analyzing===d.id?'Analyzing…':'Analyze SOP'}</button><button className="small" disabled={['processed','approved'].includes(d.status)} onClick={()=>process(d.id)}>Extract text</button><button className="small danger" onClick={()=>removeSop(d)}>Delete</button></td></tr>)}</tbody></table>{!list.length&&<Empty>No SOP uploaded</Empty>}</div></section>
 {preview&&<div className="preview-backdrop" onClick={closePreview}><section className="preview-modal" onClick={e=>e.stopPropagation()}><header className="preview-head"><div><b>{preview.title||'SOP Preview'}</b><small>{preview.filename||''}</small></div><button className="small" onClick={closePreview}>Close ×</button></header>{previewBusy||preview.loading?<div className="empty">Loading document preview…</div>:preview.error?<div className="notice">{preview.error}</div>:previewUrl?<iframe className="pdf-preview" title="SOP PDF preview" src={previewUrl}/>:<div className="text-preview">{(preview.pages||[]).map((p,i)=><article key={i}><h4>{p.title||('Page '+(p.page||i+1))}</h4><pre>{p.text}</pre></article>)}</div>}</section></div>}
 </>}
function Chat({msgs,setMsgs,q,setQ,sid,setSid,busy,setBusy}){async function send(e){e.preventDefault();if(!q.trim()||busy)return;let question=q;setQ('');setMsgs(m=>[...m,{role:'user',content:question}]);setBusy(true);try{let r=await api.post('/chat',{question,session_id:sid});setSid(r.data.session_id);setMsgs(m=>[...m,{role:'assistant',content:r.data.answer,sources:r.data.sources,message_id:r.data.message_id}])}catch(e){setMsgs(m=>[...m,{role:'assistant',content:e.response?.data?.detail||'Columbus request failed'}])}finally{setBusy(false)}}return <div className="chat"><div className="chathead"><Bot/><div><b>WVN IT Knowledge Assistant</b><small>Grounded in approved SOP documents</small></div><span>● Ready</span></div><div className="messages">{!msgs.length&&<div className="intro"><Bot size={40}/><h2>How can I help you today?</h2><p>Ask about IT procedures, infrastructure or troubleshooting.</p>{['How do I troubleshoot a network issue?','What is the server maintenance procedure?','How do I report a security incident?'].map(x=><button onClick={()=>setQ(x)}>{x} ↗</button>)}</div>}{msgs.map(m=><div className={'msg '+m.role}><b>{m.role==='assistant'?'WVN AI':'You'}</b><ReactMarkdown>{m.content}</ReactMarkdown>{m.sources?.map(s=><div className="source"><FileText size={14}/>{s.filename} · {s.department} · v{s.version} · p.{s.page||'—'}</div>)}{m.message_id&&<div className="feedback"><button onClick={()=>api.post('/feedback',{message_id:m.message_id,rating:1})}><ThumbsUp size={14}/></button><button onClick={()=>api.post('/feedback',{message_id:m.message_id,rating:-1})}><ThumbsDown size={14}/></button></div>}</div>)}{busy&&<p className="muted">Searching SOPs and contacting Columbus...</p>}</div><form className="ask" onSubmit={send}><textarea value={q} onChange={e=>setQ(e.target.value)} placeholder="Ask a question about WVN IT knowledge..." onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(e)}}}/><button className="primary" disabled={busy||!q.trim()}><Send/></button></form><small className="disclaimer">AI responses are based on approved SOP content. Follow official WVN procedures.</small></div>}
