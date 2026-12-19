import React, { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Boxes, CheckCircle2, ChevronDown, CircleHelp, Clock3, Cloud, Command, GitBranch, LayoutDashboard, LogOut, Plus, Search, Server, ShieldCheck, Zap, X } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "./api";

const demoChart = [
  { day: "Mon", success: 8, failed: 1 }, { day: "Tue", success: 12, failed: 0 },
  { day: "Wed", success: 9, failed: 2 }, { day: "Thu", success: 15, failed: 1 },
  { day: "Fri", success: 11, failed: 0 }, { day: "Sat", success: 17, failed: 1 },
  { day: "Sun", success: 14, failed: 0 }
];
const nav = [{ id: "overview", label: "Overview", icon: LayoutDashboard }, { id: "services", label: "Services", icon: Server }, { id: "deployments", label: "Deployments", icon: GitBranch }, { id: "incidents", label: "Incidents", icon: AlertTriangle }];
const titleCase = s => s ? s[0].toUpperCase() + s.slice(1) : "";
function App() {
  const [token, setToken] = useState(localStorage.getItem("deploydesk_token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("deploydesk_user") || "null"));
  const [page, setPage] = useState("overview");
  const [data, setData] = useState({ services: [], deployments: [], incidents: [] });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState("");
  const [authMode, setAuthMode] = useState("login");

  const load = async () => {
    if (!token) return;
    setLoading(true); setError("");
    try {
      const [s, d, i, dashboard] = await Promise.all([
        api.get("/services"), api.get("/deployments"), api.get("/incidents"), api.get("/dashboard")
      ]);
      setData({ services: s.data.data, deployments: d.data.data, incidents: i.data.data });
      setStats(dashboard.data.data);
    } catch (e) { setError(e.response?.data?.message || "Could not load data. Check the API connection."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [token]);
  const logout = () => { localStorage.removeItem("deploydesk_token"); localStorage.removeItem("deploydesk_user"); setToken(null); setUser(null); };
  const filtered = useMemo(() => (data[page] || []).filter(x => JSON.stringify(x).toLowerCase().includes(search.toLowerCase())), [data, page, search]);
  const create = async form => {
    try { await api.post(`/${page}`, form); setModal(false); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not save record."); }
  };
  const updateIncident = async item => {
    const status = item.status === "Open" ? "Investigating" : item.status === "Investigating" ? "Resolved" : "Open";
    try { await api.patch(`/incidents/${item._id}`, { status }); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not update incident."); }
  };
  const remove = async (type, id) => {
    if (!window.confirm("Delete this record? This action cannot be undone.")) return;
    try { await api.delete(`/${type}/${id}`); await load(); }
    catch (e) { setError(e.response?.data?.message || "Could not delete record."); }
  };

  if (!token) return <AuthScreen mode={authMode} setMode={setAuthMode} onSuccess={(result) => {
    localStorage.setItem("deploydesk_token", result.token); localStorage.setItem("deploydesk_user", JSON.stringify(result.user));
    setToken(result.token); setUser(result.user);
  }} />;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Command size={19}/></div><span>deploy<span className="brand-light">desk</span></span><span className="brand-beta">BETA</span></div>
      <div className="workspace"><div className="workspace-icon"><Cloud size={17}/></div><div><b>Workspace</b><small>Personal environment</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(n => <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => { setPage(n.id); setSearch(""); }}><n.icon size={18}/><span>{n.label}</span>{n.id === "incidents" && stats?.openIncidents > 0 && <em>{stats.openIncidents}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Keep your releases reliable and your team in sync.</p><span>Deployment guide ↗</span></div><div className="profile"><div className="avatar">{(user?.name || "A").slice(0,1).toUpperCase()}</div><div className="profile-info"><b>{user?.name || "Developer"}</b><small>{user?.email}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{nav.find(n => n.id === page)?.label}</b></div><div className="top-actions"><div className="live"><i/> All systems operational</div><button className="icon-btn" title="Refresh" onClick={load}><Activity size={17}/></button><div className="avatar small">{(user?.name || "A").slice(0,1).toUpperCase()}</div></div></header>
      <section className="content">
        {error && <div className="alert"><AlertTriangle size={17}/>{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
        {page === "overview" ? <Overview stats={stats} data={data} loading={loading} setPage={setPage} /> :
          <><div className="page-heading"><div><div className="eyebrow">MANAGE YOUR WORKSPACE</div><h1>{nav.find(n => n.id === page)?.label}</h1><p>{page === "services" ? "Manage the applications and environments your team owns." : page === "deployments" ? "Track release history and deployment outcomes." : "Monitor, triage and resolve service incidents."}</p></div><button className="primary-btn" onClick={() => setModal(true)}><Plus size={17}/> New {page.slice(0,-1)}</button></div>
          <div className="toolbar"><div className="searchbox"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${page}...`}/></div><span className="muted">{filtered.length} records</span></div>
          <div className="table-card">{loading ? <div className="empty">Loading records...</div> : filtered.length === 0 ? <div className="empty"><Boxes size={30}/><b>No {page} yet</b><span>Create your first record to get started.</span><button className="primary-btn" onClick={() => setModal(true)}><Plus size={16}/> Create {page.slice(0,-1)}</button></div> :
            <div className="table-wrap"><table><thead><tr>{(page === "services" ? ["Service","Environment","URL","Status","Created"] : page === "deployments" ? ["Service","Version","Environment","Status","Created"] : ["Incident","Service","Severity","Status","Created"]).map(h => <th key={h}>{h}</th>)}<th></th></tr></thead><tbody>{filtered.map(item => <tr key={item._id}>
              {page === "services" ? <><td><div className="primary-cell"><span className="service-dot"/>{item.name}</div></td><td>{item.environment}</td><td className="muted">{item.url || "—"}</td><td><Status value={item.status}/></td></> :
              page === "deployments" ? <><td>{item.service?.name || "Unknown service"}</td><td><b>{item.version}</b></td><td>{item.environment}</td><td><Status value={item.status}/></td></> :
              <><td><b>{item.title}</b><small className="cell-sub">{item.description}</small></td><td>{item.service?.name || "Unknown service"}</td><td><Severity value={item.severity}/></td><td><Status value={item.status}/></td></>}
              <td className="muted">{new Date(item.createdAt).toLocaleDateString()}</td><td className="row-actions">{page === "incidents" && item.status !== "Resolved" && <button className="text-btn" onClick={() => updateIncident(item)}>Next status</button>}<button className="delete-btn" onClick={() => remove(page,item._id)} title="Delete"><X size={15}/></button></td>
            </tr>)}</tbody></table></div>}
          </div></>}
      </section>
    </main>
    {modal && <CreateModal page={page} services={data.services} onClose={() => setModal(false)} onCreate={create}/>}
  </div>;
}
function AuthScreen({ mode, setMode, onSuccess }) {
  const [form,setForm] = useState({name:"",email:"",password:""}); const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  const submit = async e => { e.preventDefault(); setError(""); setBusy(true); try { const r = await api.post(`/auth/${mode}`,form); onSuccess(r.data); } catch(err) { setError(err.response?.data?.message || "Unable to authenticate. Is the API running?"); } finally { setBusy(false); } };
  return <div className="auth-page"><div className="auth-glow"/><div className="auth-brand"><div className="brand-mark"><Command size={19}/></div>deploy<span>desk</span></div><div className="auth-card"><div className="auth-icon"><ShieldCheck size={23}/></div><div className="eyebrow">DEPLOYMENT INTELLIGENCE</div><h1>{mode === "login" ? "Welcome back." : "Build with confidence."}</h1><p>{mode === "login" ? "Sign in to your workspace and pick up where you left off." : "Create your workspace to start tracking releases and incidents."}</p>{error && <div className="form-error">{error}</div>}<form onSubmit={submit}>{mode === "register" && <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Alex Morgan"/></label>}<label>Work email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@company.com"/></label><label>Password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></label><button className="primary-btn full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"} <ArrowUpRight size={17}/></button></form><div className="auth-switch">{mode === "login" ? "New to DeployDesk?" : "Already have an account?"} <button onClick={()=>{setError("");setMode(mode === "login" ? "register" : "login");}}> {mode === "login" ? "Create an account" : "Sign in"}</button></div></div><div className="auth-foot">SECURE WORKSPACE · BUILT FOR ENGINEERING TEAMS</div></div>;
}
function Overview({ stats, data, loading, setPage }) {
  const cards = [{label:"Total services",value:stats?.services ?? "—",sub:"Registered applications",icon:Server,trend:"Your service inventory"},{label:"Deployments",value:stats?.deployments ?? "—",sub:"All recorded releases",icon:GitBranch,trend:"Release activity"},{label:"Success rate",value:stats ? `${stats.successRate}%` : "—",sub:"Successful deployments",icon:CheckCircle2,trend:"Based on recorded releases"},{label:"Open incidents",value:stats?.openIncidents ?? "—",sub:"Require attention",icon:AlertTriangle,trend:"Unresolved incidents"}];
  return <><div className="welcome-row"><div><div className="eyebrow">YOUR ENGINEERING COMMAND CENTER</div><h1>Good to see you<span className="accent">.</span></h1><p>Here's what's happening across your services today.</p></div><div className="date-pill"><Clock3 size={15}/>{new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</div></div>
    <div className="stats-grid">{cards.map(c=><div className="stat-card" key={c.label}><div className="stat-top"><span>{c.label}</span><div className="stat-icon"><c.icon size={18}/></div></div><div className="stat-value">{loading ? "…" : c.value}</div><div className="stat-foot"><span>{c.sub}</span></div></div>)}</div>
    <div className="middle-grid"><div className="panel chart-panel"><div className="panel-heading"><div><h3>Deployment activity</h3><p>Illustrative weekly activity</p></div><span className="chart-legend"><i/> Successful <i className="red-dot"/> Failed</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={demoChart} margin={{top:10,right:10,left:-22,bottom:0}}><defs><linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38d99b" stopOpacity={.2}/><stop offset="100%" stopColor="#38d99b" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#202a3d" vertical={false}/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:"#77849b",fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#77849b",fontSize:11}}/><Tooltip contentStyle={{background:"#111a2b",border:"1px solid #29364b",borderRadius:10,color:"#fff"}}/><Area type="monotone" dataKey="success" stroke="#38d99b" fill="url(#greenFill)" strokeWidth={2.5}/><Area type="monotone" dataKey="failed" stroke="#f07878" fill="transparent" strokeWidth={2}/></AreaChart></ResponsiveContainer></div></div>
    <div className="panel health-panel"><div className="panel-heading"><div><h3>Workspace health</h3><p>Current service status</p></div><span className="health-pulse"><i/> LIVE</span></div><div className="health-number">{data.services.filter(s=>s.status==="Operational").length}<span> / {data.services.length}</span></div><div className="health-label">services operational</div><div className="health-bar"><i style={{width:`${data.services.length ? data.services.filter(s=>s.status==="Operational").length/data.services.length*100 : 0}%`}}/></div><div className="health-breakdown"><span><i className="green-dot"/> Operational <b>{data.services.filter(s=>s.status==="Operational").length}</b></span><span><i className="yellow-dot"/> Degraded <b>{data.services.filter(s=>s.status==="Degraded").length}</b></span><span><i className="red-dot"/> Down <b>{data.services.filter(s=>s.status==="Down").length}</b></span></div><button className="outline-btn" onClick={()=>setPage("services")}>View services <ArrowUpRight size={15}/></button></div></div>
    <div className="bottom-grid"><div className="panel"><div className="panel-heading"><div><h3>Recent deployments</h3><p>Latest release activity</p></div><button className="link-btn" onClick={()=>setPage("deployments")}>View all ↗</button></div>{stats?.recent?.length ? stats.recent.slice(0,4).map(d=><div className="activity-row" key={d._id}><div className="activity-icon"><GitBranch size={16}/></div><div className="activity-main"><b>{d.service?.name || "Service"} <span>{d.version}</span></b><small>{new Date(d.createdAt).toLocaleString()}</small></div><Status value={d.status}/></div>) : <div className="mini-empty">No deployments recorded yet.</div>}</div>
    <div className="panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your workspace up to date</p></div><Zap size={18} className="quick-zap"/></div><button onClick={()=>setPage("services")}><span className="quick-icon"><Plus size={16}/></span><span><b>Manage services</b><small>Register an application</small></span><ArrowUpRight size={16}/></button><button onClick={()=>setPage("deployments")}><span className="quick-icon"><GitBranch size={16}/></span><span><b>Record deployment</b><small>Log a new release</small></span><ArrowUpRight size={16}/></button><button onClick={()=>setPage("incidents")}><span className="quick-icon"><AlertTriangle size={16}/></span><span><b>Review incidents</b><small>Investigate open issues</small></span><ArrowUpRight size={16}/></button></div></div>
    <div className="disclaimer">DeployDesk tracks deployment and incident records entered by your team. The dashboard chart is illustrative; service status is manually maintained.</div>
  </>;
}
function Status({value}) { const cls = value === "Successful" || value === "Operational" || value === "Resolved" ? "success" : value === "Failed" || value === "Down" ? "danger" : value === "In Progress" || value === "Investigating" || value === "Degraded" ? "warning" : "neutral"; return <span className={`status ${cls}`}><i/>{value}</span>; }
function Severity({value}) { return <span className={`severity ${value.toLowerCase()}`}>{value}</span>; }
function CreateModal({page,services,onClose,onCreate}) {
  const [form,setForm] = useState(() => page === "deployments" ? {status:"Successful",environment:"Production"} : {}); const [busy,setBusy] = useState(false);
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const submit = async e => { e.preventDefault(); setBusy(true); await onCreate(form); setBusy(false); };
  const title = page === "services" ? "Add a service" : page === "deployments" ? "Record a deployment" : "Create an incident";
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><div><div className="eyebrow">WORKSPACE RECORD</div><h2>{title}</h2></div><button className="icon-btn" onClick={onClose}><X size={18}/></button></div><form onSubmit={submit}>
    {page === "services" ? <><label>Service name<input required maxLength="80" placeholder="e.g. Payments API" onChange={e=>set("name",e.target.value)}/></label><label>Environment<select onChange={e=>set("environment",e.target.value)}><option>Production</option><option>Staging</option><option>Development</option></select></label><label>Service URL<input type="url" placeholder="https://api.example.com" onChange={e=>set("url",e.target.value)}/></label><label>Current status<select onChange={e=>set("status",e.target.value)}><option>Operational</option><option>Degraded</option><option>Down</option></select></label></> :
    <><label>Service<select required value={form.service||""} onChange={e=>set("service",e.target.value)}><option value="">Select a service</option>{services.map(s=><option key={s._id} value={s._id}>{s.name}</option>)}</select></label>
    {page === "deployments" ? <><label>Version<input required placeholder="v1.2.0" maxLength="40" onChange={e=>set("version",e.target.value)}/></label><label>Environment<select onChange={e=>set("environment",e.target.value)}><option>Production</option><option>Staging</option><option>Development</option></select></label><label>Status<select onChange={e=>set("status",e.target.value)}><option>Successful</option><option>Failed</option><option>In Progress</option></select></label><label>Commit / build reference<input placeholder="a1b2c3d" maxLength="100" onChange={e=>set("commit",e.target.value)}/></label><label>Release notes<textarea maxLength="500" placeholder="What changed in this release?" onChange={e=>set("notes",e.target.value)}/></label></> :
    <><label>Incident title<input required maxLength="120" placeholder="e.g. Elevated API latency" onChange={e=>set("title",e.target.value)}/></label><label>Description<textarea maxLength="1000" placeholder="Describe the impact and symptoms..." onChange={e=>set("description",e.target.value)}/></label><label>Severity<select onChange={e=>set("severity",e.target.value)}><option>Medium</option><option>Low</option><option>High</option><option>Critical</option></select></label></>}</>}
    <div className="modal-actions"><button type="button" className="outline-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy || ((page !== "services") && !services.length)}>{busy ? "Saving..." : "Save record"}</button></div>{page !== "services" && !services.length && <small className="form-hint">Add a service before creating deployments or incidents.</small>}
  </form></div></div>;
}
export default App;
