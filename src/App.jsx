import { createContext, useContext, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom'

// ─── DATA ─────────────────────────────────────────────────────────────────────
const USERS = [
  { id:1, name:'Айбек Маматов',     email:'aibek@mail.kg',   password:'aibek123',  av:'AM' },
  { id:2, name:'Зарина Асанова',    email:'zarina@mail.kg',  password:'zarina456', av:'ZA' },
  { id:3, name:'Тимур Бакытов',     email:'timur@gmail.com', password:'timur789',  av:'TB' },
  { id:4, name:'Нурия Сейткалиева', email:'nuria@mail.kg',   password:'nuria321',  av:'NS' },
]
const CITIES = ['Стамбул','Дубай','Москва','Бангкок','Алматы','Бишкек','Берлин','Барселона','Токио','Париж']
const HOTELS = [
  { id:1,  name:'Grand Palace Hotel',    city:'Стамбул',   stars:5, price:180, rating:4.8, ico:'🏰', am:['WiFi','Бассейн','SPA','Ресторан'] },
  { id:2,  name:'Бутик Отель Босфор',   city:'Стамбул',   stars:4, price:95,  rating:4.5, ico:'🏩', am:['WiFi','Ресторан','Деңиз виды'] },
  { id:3,  name:'Burj Al Arab',          city:'Дубай',     stars:5, price:900, rating:4.9, ico:'🏗️', am:['WiFi','Бассейн','SPA'] },
  { id:4,  name:'Dubai Marina Hotel',    city:'Дубай',     stars:4, price:220, rating:4.4, ico:'🌇', am:['WiFi','Бассейн','Паркинг'] },
  { id:5,  name:'Москва Премиум',        city:'Москва',    stars:5, price:250, rating:4.7, ico:'⛪', am:['WiFi','SPA','Ресторан'] },
  { id:6,  name:'Mandarin Oriental',     city:'Бангкок',   stars:5, price:320, rating:4.9, ico:'🌸', am:['WiFi','Бассейн','SPA'] },
  { id:7,  name:'Алматы Гранд',          city:'Алматы',    stars:4, price:85,  rating:4.3, ico:'🏨', am:['WiFi','Ресторан'] },
  { id:8,  name:'Hyatt Regency Bishkek', city:'Бишкек',    stars:5, price:120, rating:4.6, ico:'🦅', am:['WiFi','Бассейн','SPA'] },
  { id:9,  name:'Hotel Adlon',           city:'Берлин',    stars:5, price:380, rating:4.8, ico:'🏰', am:['WiFi','SPA','Бар'] },
  { id:10, name:'W Barcelona',           city:'Барселона', stars:5, price:350, rating:4.7, ico:'⛵', am:['WiFi','Бассейн'] },
]
const FLIGHTS = [
  { id:1, from:'Бишкек',fC:'FRU', to:'Стамбул',  tC:'IST', al:'Air Manas',       dep:'08:30',arr:'13:45',dur:'7ч 15м',price:450,seats:12 },
  { id:2, from:'Бишкек',fC:'FRU', to:'Дубай',    tC:'DXB', al:'FlyDubai',        dep:'22:00',arr:'02:30',dur:'5ч 30м',price:380,seats:5  },
  { id:3, from:'Бишкек',fC:'FRU', to:'Москва',   tC:'SVO', al:'Aeroflot',        dep:'06:15',arr:'09:30',dur:'5ч 15м',price:280,seats:24 },
  { id:4, from:'Бишкек',fC:'FRU', to:'Алматы',   tC:'ALA', al:'Air Manas',       dep:'10:00',arr:'11:00',dur:'1ч 00м',price:80, seats:30 },
  { id:5, from:'Алматы',fC:'ALA', to:'Бангкок',  tC:'BKK', al:'Turkish Airlines',dep:'14:20',arr:'05:50',dur:'8ч 30м',price:520,seats:8  },
  { id:6, from:'Бишкек',fC:'FRU', to:'Берлин',   tC:'BER', al:'Lufthansa',       dep:'11:30',arr:'16:45',dur:'9ч 15м',price:680,seats:15 },
  { id:7, from:'Бишкек',fC:'FRU', to:'Барселона',tC:'BCN', al:'Turkish Airlines',dep:'09:00',arr:'15:30',dur:'9ч 30м',price:720,seats:7  },
]
const BAG_RULES = {
  economy:  { cabin:{kg:10,dim:'55x40x20'}, hold:{kg:23}, fee:15 },
  business: { cabin:{kg:15,dim:'55x40x25'}, hold:{kg:32}, fee:0  },
  first:    { cabin:{kg:20,dim:'55x40x25'}, hold:{kg:40}, fee:0  },
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const calcDays = (a,b) => (!a||!b) ? 0 : Math.max(0,Math.ceil((new Date(b)-new Date(a))/86400000))
const fmtDate  = d => !d ? '—' : new Date(d).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'})
const lsGet    = (k,d) => { try { const v=localStorage.getItem(k); return v?JSON.parse(v):d } catch(e){return d} }
const lsSet    = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)) } catch(e){} }

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  inp:     { width:'100%', padding:'.65rem .9rem', background:'#f8fafc', border:'2px solid #e2e8f0', borderRadius:12, fontSize:14, fontFamily:"'Inter',sans-serif", color:'#0f172a', outline:'none', boxSizing:'border-box' },
  card:    { background:'#fff', borderRadius:16, border:'1px solid #e2e8f0', boxShadow:'0 1px 4px rgba(0,0,0,.06)' },
  blue:    { padding:'10px 20px', background:'linear-gradient(135deg,#0369a1,#0284c7)', color:'#fff', border:'none', borderRadius:12, fontSize:14, fontWeight:700, cursor:'pointer' },
  gray:    { padding:'10px 20px', background:'#f1f5f9', color:'#475569', border:'none', borderRadius:12, fontSize:14, fontWeight:600, cursor:'pointer' },
  lbl:     { display:'block', fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:6 },
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:16 },
}
const onFocus = e => e.target.style.borderColor='#0369a1'
const onBlur  = e => e.target.style.borderColor='#e2e8f0'
const hoverCard = { onMouseOver:e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'}, onMouseOut:e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'} }

// ─── AUTH ─────────────────────────────────────────────────────────────────────
const AuthCtx = createContext(null)
function AuthProvider({ children }) {
  const [user,setUser]   = useState(null)
  const [ready,setReady] = useState(false)
  useEffect(() => {
    try { const u=localStorage.getItem('tkg_u'); if(u)setUser(JSON.parse(u)) } catch(e){}
    setReady(true)
  }, [])
  const login = (email,pw) => {
    let found = USERS.find(u=>u.email===email&&u.password===pw)
    if (!found) { try { const r=JSON.parse(localStorage.getItem('tkg_regs')||'[]'); found=r.find(u=>u.email===email&&u.password===pw) } catch(e){} }
    if (!found) return {ok:false,err:'Email же сырсөз туура эмес'}
    const safe = Object.fromEntries(Object.entries(found).filter(([k])=>k!=='password'))
    setUser(safe); lsSet('tkg_u',safe); return {ok:true}
  }
  const register = (name,email,pw) => {
    let regs=[]; try { regs=JSON.parse(localStorage.getItem('tkg_regs')||'[]') } catch(e){}
    if ([...USERS,...regs].find(u=>u.email===email)) return {ok:false,err:'Бул email мурунтан катталган'}
    const nu = {id:Date.now(),name,email,password:pw,av:name.trim().split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)}
    regs.push(nu); lsSet('tkg_regs',regs)
    const safe = Object.fromEntries(Object.entries(nu).filter(([k])=>k!=='password'))
    setUser(safe); lsSet('tkg_u',safe); return {ok:true}
  }
  const logout = () => { setUser(null); localStorage.removeItem('tkg_u') }
  return <AuthCtx.Provider value={{user,ready,login,register,logout}}>{children}</AuthCtx.Provider>
}
const useAuth = () => useContext(AuthCtx)

// ─── TRAVEL ───────────────────────────────────────────────────────────────────
const TravelCtx = createContext(null)
function TravelProvider({ children }) {
  const {user} = useAuth()
  const uid = user?.id||'g'
  const [trips,setT]    = useState([])
  const [bookings,setB] = useState([])
  const [baggage,setG]  = useState([])
  useEffect(() => {
    if(!user) return
    setT(lsGet(`tkg_t_${user.id}`,[]))
    setB(lsGet(`tkg_b_${user.id}`,[]))
    setG(lsGet(`tkg_g_${user.id}`,[]))
  },[user?.id]) // eslint-disable-line
  const sT=v=>{setT(v);lsSet(`tkg_t_${uid}`,v)}
  const sB=v=>{setB(v);lsSet(`tkg_b_${uid}`,v)}
  const sG=v=>{setG(v);lsSet(`tkg_g_${uid}`,v)}
  const addTrip    = d => { const t={...d,id:Date.now(),status:d.status||'planned'}; sT([...trips,t]); return t }
  const editTrip   = (id,d) => sT(trips.map(t=>t.id===id?{...t,...d}:t))
  const delTrip    = id => sT(trips.filter(t=>t.id!==id))
  const addBook    = d => { const b={...d,id:Date.now(),status:'confirmed',code:'TKG'+Math.random().toString(36).substr(2,6).toUpperCase()}; sB([...bookings,b]); return b }
  const cancelBook = id => sB(bookings.map(b=>b.id===id?{...b,status:'cancelled'}:b))
  const addBag     = d => { const i={...d,id:Date.now()}; sG([...baggage,i]); return i }
  const delBag     = id => sG(baggage.filter(i=>i.id!==id))
  const editBag    = (id,d) => sG(baggage.map(i=>i.id===id?{...i,...d}:i))
  const totalKg    = +baggage.reduce((s,i)=>s+(parseFloat(i.weight)||0),0).toFixed(1)
  return <TravelCtx.Provider value={{trips,addTrip,editTrip,delTrip,bookings,addBook,cancelBook,baggage,addBag,delBag,editBag,totalKg}}>{children}</TravelCtx.Provider>
}
const useTravel = () => useContext(TravelCtx)

// ─── GUARD ────────────────────────────────────────────────────────────────────
function Guard({children}) {
  const {user,ready} = useAuth()
  if (!ready) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#0c4a6e,#0369a1)'}}>
      <div style={{textAlign:'center'}}>
        <div className="sp" style={{width:48,height:48,border:'4px solid rgba(255,255,255,.2)',borderTopColor:'#fff',borderRadius:'50%',margin:'0 auto 12px'}}/>
        <p style={{color:'rgba(255,255,255,.7)',fontSize:14}}>Жүктөлүүдө...</p>
      </div>
    </div>
  )
  return user ? children : <Navigate to="/login" replace/>
}

// ─── LAYOUT ───────────────────────────────────────────────────────────────────
const NAV = [{to:'/dashboard',ico:'🏠',l:'Башкы бет'},{to:'/trips',ico:'🗺️',l:'Сапарларым'},{to:'/route',ico:'📍',l:'Маршрут'},{to:'/baggage',ico:'🧳',l:'Багаж'},{to:'/flights',ico:'✈️',l:'Учуулар'},{to:'/hotels',ico:'🏨',l:'Отелдер'},{to:'/bookings',ico:'🎫',l:'Брондоолор'}]
function Layout({children}) {
  const nav = useNavigate()
  const {user,logout} = useAuth()
  const {trips,bookings} = useTravel()
  const [open,setOpen] = useState(false)
  const confirmed = bookings.filter(b=>b.status==='confirmed').length
  return (
    <div style={{minHeight:'100vh',display:'flex'}}>
      {open&&<div className="ai" onClick={()=>setOpen(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.4)',zIndex:20}}/>}
      <aside id="sb" style={{position:'fixed',top:0,left:0,bottom:0,width:256,background:'#fff',borderRight:'1px solid #e2e8f0',display:'flex',flexDirection:'column',zIndex:30,boxShadow:'4px 0 20px rgba(0,0,0,.07)',transform:open?'translateX(0)':'translateX(-100%)',transition:'transform .3s'}}>
        <style>{`@media(min-width:1024px){#sb{transform:translateX(0)!important}#mw{margin-left:256px!important}#mb{display:none!important}}`}</style>
        <div style={{padding:20,background:'linear-gradient(135deg,#0c4a6e,#0369a1)'}}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:44,height:44,background:'rgba(255,255,255,.2)',borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24}}>✈️</div>
            <div>
              <div style={{color:'#fff',fontWeight:700,fontSize:20,fontFamily:"'Playfair Display',serif"}}>TravelKG</div>
              <div style={{color:'#bfdbfe',fontSize:12}}>Саякат Пландаштыргыч</div>
            </div>
          </div>
        </div>
        <div style={{padding:16,borderBottom:'1px solid #f1f5f9',background:'#f8fafc'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:40,height:40,borderRadius:'50%',background:'linear-gradient(135deg,#0369a1,#d97706)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:14,flexShrink:0}}>{user?.av}</div>
            <div style={{minWidth:0}}>
              <div style={{fontSize:14,fontWeight:600,color:'#1e293b',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.name}</div>
              <div style={{fontSize:12,color:'#94a3b8',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.email}</div>
            </div>
          </div>
          <div style={{display:'flex',gap:8,marginTop:10}}>
            <span style={{fontSize:11,fontWeight:700,padding:'2px 10px',borderRadius:99,background:'#eff6ff',color:'#1d4ed8'}}>{trips.length} сапар</span>
            <span style={{fontSize:11,fontWeight:700,padding:'2px 10px',borderRadius:99,background:'#f0fdf4',color:'#15803d'}}>{confirmed} броно</span>
          </div>
        </div>
        <nav style={{flex:1,padding:12,overflowY:'auto'}}>
          {NAV.map(n=>(
            <NavLink key={n.to} to={n.to} onClick={()=>setOpen(false)}
              style={({isActive})=>({display:'flex',alignItems:'center',gap:12,padding:'10px 16px',borderRadius:12,fontSize:14,fontWeight:isActive?700:500,color:isActive?'#0369a1':'#64748b',textDecoration:'none',background:isActive?'#eff6ff':'transparent',borderLeft:`3px solid ${isActive?'#0369a1':'transparent'}`,marginBottom:2,transition:'all .15s'})}>
              <span style={{width:20,textAlign:'center'}}>{n.ico}</span>{n.l}
            </NavLink>
          ))}
        </nav>
        <div style={{padding:12,borderTop:'1px solid #f1f5f9'}}>
          <button onClick={()=>{logout();nav('/login')}} style={{width:'100%',display:'flex',alignItems:'center',gap:12,padding:'10px 16px',borderRadius:12,fontSize:14,color:'#f87171',background:'transparent',border:'none',cursor:'pointer'}}>
            <svg width={16} height={16} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            Чыгуу
          </button>
        </div>
      </aside>
      <div id="mw" style={{flex:1,display:'flex',flexDirection:'column',marginLeft:0,minWidth:0}}>
        <header style={{position:'sticky',top:0,zIndex:10,background:'#fff',borderBottom:'1px solid #e2e8f0',height:56,display:'flex',alignItems:'center',gap:16,padding:'0 20px',boxShadow:'0 1px 4px rgba(0,0,0,.06)'}}>
          <button id="mb" onClick={()=>setOpen(true)} style={{padding:8,borderRadius:8,border:'none',background:'transparent',cursor:'pointer'}}>
            <svg width={20} height={20} fill="none" stroke="#64748b" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <h2 style={{flex:1,fontWeight:700,fontSize:18,color:'#1e293b',fontFamily:"'Playfair Display',serif"}}>TravelKG</h2>
          <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,#0369a1,#d97706)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:12,fontWeight:700}}>{user?.av}</div>
        </header>
        <main style={{flex:1,padding:24,overflowY:'auto'}}>{children}</main>
      </div>
    </div>
  )
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const DEMOS=[{n:'Айбек',e:'aibek@mail.kg',p:'aibek123'},{n:'Зарина',e:'zarina@mail.kg',p:'zarina456'},{n:'Тимур',e:'timur@gmail.com',p:'timur789'}]
function Login() {
  const {login}=useAuth(); const nav=useNavigate()
  const [f,setF]=useState({email:'',pw:''}); const [err,setE]=useState(''); const [busy,setBusy]=useState(false)
  const submit=async e=>{e.preventDefault();setE('');setBusy(true);await new Promise(r=>setTimeout(r,400));const res=login(f.email,f.pw);if(res.ok)nav('/dashboard');else{setE(res.err);setBusy(false)}}
  return (
    <div className="ai" style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:16,background:'linear-gradient(135deg,#0c4a6e,#0369a1,#0284c7)',overflow:'hidden',position:'relative'}}>
      <div className="fl" style={{position:'absolute',top:60,left:60,fontSize:72,opacity:.2}}>✈️</div>
      <div className="fl d3" style={{position:'absolute',bottom:80,right:80,fontSize:60,opacity:.15}}>🌍</div>
      <div className="au" style={{position:'relative',width:'100%',maxWidth:420}}>
        <div style={{textAlign:'center',marginBottom:32}}>
          <div style={{display:'inline-flex',width:80,height:80,background:'rgba(255,255,255,.2)',borderRadius:24,alignItems:'center',justifyContent:'center',fontSize:40,marginBottom:16}}>✈️</div>
          <h1 style={{color:'#fff',fontSize:36,fontWeight:700,fontFamily:"'Playfair Display',serif",margin:0}}>TravelKG</h1>
          <p style={{color:'#bfdbfe',fontSize:14,marginTop:4}}>Саякат Пландаштыргыч</p>
        </div>
        <div style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',overflow:'hidden'}}>
          <div style={{padding:32}}>
            <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',marginBottom:4}}>Кирүү</h2>
            <p style={{color:'#94a3b8',fontSize:14,marginBottom:24}}>Аккаунтуңузга кириңиз</p>
            {err&&<div style={{padding:12,marginBottom:16,background:'#fef2f2',border:'1px solid #fecaca',borderRadius:12,fontSize:14,color:'#dc2626'}}>⚠️ {err}</div>}
            <form onSubmit={submit}>
              <div style={{marginBottom:16}}>
                <label style={S.lbl}>Email</label>
                <div style={{position:'relative'}}><span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>📧</span><input type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="email@mail.kg" style={{...S.inp,paddingLeft:40}} onFocus={onFocus} onBlur={onBlur}/></div>
              </div>
              <div style={{marginBottom:24}}>
                <label style={S.lbl}>Сырсөз</label>
                <div style={{position:'relative'}}><span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>🔒</span><input type="password" required value={f.pw} onChange={e=>setF({...f,pw:e.target.value})} placeholder="••••••••" style={{...S.inp,paddingLeft:40}} onFocus={onFocus} onBlur={onBlur}/></div>
              </div>
              <button type="submit" disabled={busy} style={{...S.blue,width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:8,opacity:busy?.7:1}}>
                {busy?<><span className="sp" style={{width:16,height:16,border:'2px solid rgba(255,255,255,.3)',borderTopColor:'#fff',borderRadius:'50%',display:'inline-block'}}/>Кирүүдө...</>:'Кирүү →'}
              </button>
            </form>
          </div>
          <div style={{padding:'0 32px 24px'}}>
            <div style={{padding:16,background:'#eff6ff',border:'1px dashed #bfdbfe',borderRadius:16}}>
              <p style={{fontSize:12,fontWeight:700,color:'#1d4ed8',marginBottom:12}}>🔑 Демо аккаунттар</p>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
                {DEMOS.map(d=><button key={d.e} onClick={()=>setF({email:d.e,pw:d.p})} style={{padding:'8px 6px',background:'#fff',borderRadius:12,border:'1px solid #bfdbfe',cursor:'pointer',textAlign:'left'}}><p style={{fontSize:12,fontWeight:700,color:'#1e293b',margin:0}}>{d.n}</p><p style={{fontSize:11,color:'#94a3b8',margin:0}}>{d.p}</p></button>)}
              </div>
            </div>
          </div>
          <div style={{paddingBottom:28,textAlign:'center',fontSize:14,color:'#94a3b8'}}>Аккаунт жокпу? <span onClick={()=>nav('/register')} style={{color:'#0369a1',fontWeight:700,cursor:'pointer'}}>Катталуу</span></div>
        </div>
      </div>
    </div>
  )
}

// ─── REGISTER ────────────────────────────────────────────────────────────────
function Register() {
  const {register}=useAuth(); const nav=useNavigate()
  const [f,setF]=useState({name:'',email:'',pw:'',pw2:''}); const [err,setE]=useState(''); const [busy,setBusy]=useState(false)
  const submit=async e=>{e.preventDefault();setE('');if(f.name.trim().length<2)return setE('Аты-жөнүңүздү жазыңыз');if(f.pw.length<6)return setE('Сырсөз кеминде 6 символ');if(f.pw!==f.pw2)return setE('Сырсөздөр дал келбейт');setBusy(true);await new Promise(r=>setTimeout(r,400));const res=register(f.name.trim(),f.email,f.pw);if(res.ok)nav('/dashboard');else{setE(res.err);setBusy(false)}}
  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:16,background:'linear-gradient(135deg,#0c4a6e,#0369a1,#0284c7)'}}>
      <div className="au" style={{width:'100%',maxWidth:420}}>
        <div style={{textAlign:'center',marginBottom:32}}><div style={{display:'inline-flex',width:80,height:80,background:'rgba(255,255,255,.2)',borderRadius:24,alignItems:'center',justifyContent:'center',fontSize:40,marginBottom:16}}>✈️</div><h1 style={{color:'#fff',fontSize:36,fontWeight:700,fontFamily:"'Playfair Display',serif",margin:0}}>TravelKG</h1></div>
        <div style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',overflow:'hidden'}}>
          <div style={{padding:32}}>
            <h2 style={{fontSize:22,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',marginBottom:4}}>Катталуу</h2>
            <p style={{color:'#94a3b8',fontSize:14,marginBottom:24}}>Саякатыңызды баштаңыз!</p>
            {err&&<div style={{padding:12,marginBottom:16,background:'#fef2f2',border:'1px solid #fecaca',borderRadius:12,fontSize:14,color:'#dc2626'}}>⚠️ {err}</div>}
            <form onSubmit={submit}>
              {[{l:'Аты-жөнү',k:'name',t:'text',ph:'Айбек Маматов'},{l:'Email',k:'email',t:'email',ph:'email@mail.kg'},{l:'Сырсөз',k:'pw',t:'password',ph:'••••••••'},{l:'Ырастоо',k:'pw2',t:'password',ph:'••••••••'}].map(fi=>(
                <div key={fi.k} style={{marginBottom:16}}>
                  <label style={S.lbl}>{fi.l}</label>
                  <input type={fi.t} required value={f[fi.k]} onChange={e=>setF({...f,[fi.k]:e.target.value})} placeholder={fi.ph} style={{...S.inp,borderColor:fi.k==='pw2'&&f.pw2?(f.pw2===f.pw?'#4ade80':'#f87171'):'#e2e8f0'}} onFocus={onFocus} onBlur={onBlur}/>
                </div>
              ))}
              <button type="submit" disabled={busy} style={{...S.blue,width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:8,marginTop:8,opacity:busy?.7:1}}>
                {busy?<><span className="sp" style={{width:16,height:16,border:'2px solid rgba(255,255,255,.3)',borderTopColor:'#fff',borderRadius:'50%',display:'inline-block'}}/>Катталууда...</>:'Катталуу →'}
              </button>
            </form>
          </div>
          <div style={{paddingBottom:28,textAlign:'center',fontSize:14,color:'#94a3b8'}}>Аккаунт барбы? <span onClick={()=>nav('/login')} style={{color:'#0369a1',fontWeight:700,cursor:'pointer'}}>Кирүү</span></div>
        </div>
      </div>
    </div>
  )
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
const QUICK=[{to:'/trips',ico:'➕',l:'Сапар кошуу',bg:'#eff6ff',fg:'#1d4ed8'},{to:'/route',ico:'📍',l:'Маршрут',bg:'#f0fdf4',fg:'#15803d'},{to:'/baggage',ico:'🧳',l:'Багаж',bg:'#faf5ff',fg:'#7c3aed'},{to:'/flights',ico:'✈️',l:'Учуулар',bg:'#fff7ed',fg:'#c2410c'},{to:'/hotels',ico:'🏨',l:'Отелдер',bg:'#fdf2f8',fg:'#9d174d'},{to:'/bookings',ico:'🎫',l:'Брондоолор',bg:'#ecfeff',fg:'#0e7490'}]
function Dashboard() {
  const {user}=useAuth(); const {trips,bookings,totalKg}=useTravel(); const nav=useNavigate()
  const planned=trips.filter(t=>t.status==='planned').length
  const confirmed=bookings.filter(b=>b.status==='confirmed').length
  const next=[...trips].filter(t=>t.startDate&&new Date(t.startDate)>=new Date()).sort((a,b)=>new Date(a.startDate)-new Date(b.startDate))[0]
  const h=new Date().getHours(); const greet=h<12?'Кут болсун таң':h<18?'Кут болсун күн':'Кут болсун кеч'
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{borderRadius:24,padding:28,marginBottom:20,position:'relative',overflow:'hidden',background:'linear-gradient(135deg,#0c4a6e,#0369a1,#0284c7)'}}>
        <div style={{position:'absolute',inset:0,opacity:.1,backgroundImage:'radial-gradient(circle,white 1px,transparent 1px)',backgroundSize:'28px 28px',pointerEvents:'none'}}/>
        <div style={{position:'absolute',right:-16,top:-16,fontSize:120,opacity:.1,pointerEvents:'none'}}>✈️</div>
        <div style={{position:'relative'}}>
          <p style={{color:'#bfdbfe',fontSize:14,margin:0}}>{greet},</p>
          <h1 style={{color:'#fff',fontSize:28,fontWeight:700,fontFamily:"'Playfair Display',serif",margin:'4px 0 8px'}}>{user?.name}!</h1>
          <p style={{color:'#bfdbfe',fontSize:14,margin:'0 0 16px'}}>{planned>0?`${planned} сапар пландалган 🌟`:'Жаңы саякатты пландаштыра баштаңыз 🌍'}</p>
          {next&&<div style={{display:'inline-flex',alignItems:'center',gap:12,background:'rgba(255,255,255,.15)',borderRadius:16,padding:'10px 16px'}}><span style={{fontSize:20}}>🗓️</span><div><div style={{color:'#bfdbfe',fontSize:11}}>Кийинки сапар</div><div style={{color:'#fff',fontWeight:600,fontSize:14}}>{next.destination} · {fmtDate(next.startDate)}</div></div></div>}
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>
        {[{ico:'🗺️',v:trips.length,l:'Жалпы сапарлар',c:'#0369a1',to:'/trips'},{ico:'✅',v:planned,l:'Пландалган',c:'#059669',to:'/trips'},{ico:'🎫',v:confirmed,l:'Брондоолор',c:'#d97706',to:'/bookings'},{ico:'🧳',v:`${totalKg} кг`,l:'Багаж',c:'#7c3aed',to:'/baggage'}].map((s,i)=>(
          <div key={i} className={`au d${i+1}`} onClick={()=>nav(s.to)} style={{...S.card,padding:20,cursor:'pointer',transition:'all .3s'}} onMouseOver={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'}} onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}>
            <div style={{fontSize:24,marginBottom:12}}>{s.ico}</div>
            <div style={{fontSize:22,fontWeight:700,color:s.c}}>{s.v}</div>
            <div style={{fontSize:12,color:'#94a3b8',marginTop:2}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'3fr 2fr',gap:16}}>
        <div style={{...S.card,padding:20}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}><h3 style={{fontWeight:700,fontSize:16,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Акыркы сапарлар</h3><span onClick={()=>nav('/trips')} style={{fontSize:12,color:'#0369a1',fontWeight:700,cursor:'pointer'}}>Баары →</span></div>
          {trips.length===0?(<div style={{textAlign:'center',padding:'40px 0'}}><div style={{fontSize:48,opacity:.3,marginBottom:12}}>🗺️</div><p style={{color:'#94a3b8',fontSize:14,marginBottom:16}}>Сапарлар жок</p><button onClick={()=>nav('/trips')} style={S.blue}>Сапар кошуу</button></div>)
          :(trips.slice(0,5).map((t,i)=>(<div key={t.id} className={`au d${i+1}`} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',borderRadius:12,marginBottom:4}} onMouseOver={e=>e.currentTarget.style.background='#f8fafc'} onMouseOut={e=>e.currentTarget.style.background='transparent'}><div style={{width:40,height:40,borderRadius:12,background:'linear-gradient(135deg,#e0f2fe,#bae6fd)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0}}>🌍</div><div style={{flex:1,minWidth:0}}><p style={{fontWeight:600,fontSize:14,color:'#1e293b',margin:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{t.destination}</p><p style={{fontSize:12,color:'#94a3b8',margin:0}}>{fmtDate(t.startDate)}</p></div><span style={{fontSize:11,fontWeight:700,padding:'3px 10px',borderRadius:99,background:t.status==='planned'?'#eff6ff':'#f0fdf4',color:t.status==='planned'?'#1d4ed8':'#15803d'}}>{t.status==='planned'?'Планда':'Активдүү'}</span></div>)))}
        </div>
        <div style={{...S.card,padding:20}}>
          <h3 style={{fontWeight:700,fontSize:16,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:'0 0 16px'}}>Тез кирүү</h3>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
            {QUICK.map(q=><div key={q.to} onClick={()=>nav(q.to)} style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,padding:'14px 8px',borderRadius:12,background:q.bg,cursor:'pointer',transition:'transform .15s'}} onMouseOver={e=>e.currentTarget.style.transform='scale(1.05)'} onMouseOut={e=>e.currentTarget.style.transform='scale(1)'}><span style={{fontSize:24}}>{q.ico}</span><span style={{fontSize:11,fontWeight:700,color:q.fg,textAlign:'center'}}>{q.l}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── TRIPS ────────────────────────────────────────────────────────────────────
function TripModal({trip,onClose,onSave}) {
  const [f,setF]=useState(trip?{dest:trip.destination,s:trip.startDate||'',e:trip.endDate||'',budget:trip.budget||'',notes:trip.notes||'',status:trip.status}:{dest:'',s:'',e:'',budget:'',notes:'',status:'planned'})
  return (
    <div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',width:'100%',maxWidth:480}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #f1f5f9'}}><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>{trip?'✏️ Өзгөртүү':'➕ Жаңы Сапар'}</h3><button onClick={onClose} style={{width:32,height:32,borderRadius:'50%',background:'#f1f5f9',border:'none',cursor:'pointer',fontSize:16}}>✕</button></div>
      <form onSubmit={e=>{e.preventDefault();onSave(f)}} style={{padding:24}}>
        <div style={{marginBottom:14}}><label style={S.lbl}>Багыт</label><input list="cl" required value={f.dest} onChange={e=>setF({...f,dest:e.target.value})} placeholder="Стамбул, Дубай..." style={S.inp} onFocus={onFocus} onBlur={onBlur}/><datalist id="cl">{CITIES.map(c=><option key={c} value={c}/>)}</datalist></div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>{[['s','Башталат'],['e','Аяктайт']].map(([k,l])=><div key={k}><label style={S.lbl}>{l}</label><input type="date" value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>)}</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
          <div><label style={S.lbl}>Бюджет ($)</label><input type="number" min="0" value={f.budget} onChange={e=>setF({...f,budget:e.target.value})} placeholder="1000" style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>
          <div><label style={S.lbl}>Статус</label><select value={f.status} onChange={e=>setF({...f,status:e.target.value})} style={S.inp}><option value="planned">Пландалган</option><option value="active">Активдүү</option><option value="completed">Аяктады</option></select></div>
        </div>
        <div style={{marginBottom:20}}><label style={S.lbl}>Эскертме</label><textarea rows={2} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})} placeholder="Маалымат..." style={{...S.inp,resize:'none'}} onFocus={onFocus} onBlur={onBlur}/></div>
        <div style={{display:'flex',gap:12}}><button type="button" onClick={onClose} style={{...S.gray,flex:1}}>Жок кылуу</button><button type="submit" style={{...S.blue,flex:1}}>{trip?'Сактоо':'Кошуу'}</button></div>
      </form>
    </div></div>
  )
}
function Trips() {
  const {trips,addTrip,editTrip,delTrip}=useTravel()
  const [modal,setM]=useState(null); const [del,setD]=useState(null); const [filter,setF]=useState('all')
  const save=f=>{const d={destination:f.dest,startDate:f.s,endDate:f.e,budget:f.budget,notes:f.notes,status:f.status};modal==='new'?addTrip(d):editTrip(modal.id,d);setM(null)}
  const list=filter==='all'?trips:trips.filter(t=>t.status===filter)
  const bs=a=>({padding:'6px 16px',borderRadius:99,fontSize:12,fontWeight:700,border:'none',cursor:'pointer',background:a?'linear-gradient(135deg,#0369a1,#0284c7)':'#fff',color:a?'#fff':'#64748b',boxShadow:a?'none':'0 0 0 1px #e2e8f0'})
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}><div><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Менин Сапарларым</h1><p style={{fontSize:14,color:'#94a3b8',margin:'4px 0 0'}}>{trips.length} сапар</p></div><button onClick={()=>setM('new')} style={S.blue}>+ Сапар кошуу</button></div>
      <div style={{display:'flex',gap:8,marginBottom:20,flexWrap:'wrap'}}>{[['all','Баары'],['planned','Пландалган'],['active','Активдүү'],['completed','Аяктады']].map(([v,l])=><button key={v} onClick={()=>setF(v)} style={bs(filter===v)}>{l}</button>)}</div>
      {list.length===0?(<div style={{...S.card,textAlign:'center',padding:'64px 24px'}}><div style={{fontSize:56,opacity:.3,marginBottom:16}}>🗺️</div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#475569',marginBottom:8}}>Сапарлар жок</h3><button onClick={()=>setM('new')} style={S.blue}>Сапар кошуу</button></div>)
      :(<div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16}}>{list.map((t,i)=>{const d=calcDays(t.startDate,t.endDate);return(
        <div key={t.id} className={`au d${(i%4)+1}`}
          style={{...S.card,overflow:'hidden',transition:'all .3s'}}
          onMouseOver={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'}}
          onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}>
          <div style={{height:6,background:'linear-gradient(90deg,#0369a1,#38bdf8)'}}/>
          <div style={{padding:20}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:48,height:48,borderRadius:16,background:'linear-gradient(135deg,#e0f2fe,#bae6fd)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24}}>🌍</div>
                <div>
                  <div style={{fontWeight:700,fontSize:15,fontFamily:"'Playfair Display',serif",color:'#1e293b'}}>{t.destination}</div>
                  <span style={{fontSize:11,fontWeight:700,padding:'3px 10px',borderRadius:99,marginTop:4,display:'inline-block',background:t.status==='planned'?'#eff6ff':t.status==='active'?'#f0fdf4':'#f1f5f9',color:t.status==='planned'?'#1d4ed8':t.status==='active'?'#15803d':'#64748b'}}>
                    {t.status==='planned'?'Пландалган':t.status==='active'?'Активдүү':'Аяктады'}
                  </span>
                </div>
              </div>
              <div style={{display:'flex',gap:4}}>
                <button onClick={()=>setM(t)} style={{width:32,height:32,borderRadius:8,background:'transparent',border:'none',cursor:'pointer',fontSize:16}} onMouseOver={e=>e.currentTarget.style.background='#eff6ff'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>✏️</button>
                <button onClick={()=>setD(t)} style={{width:32,height:32,borderRadius:8,background:'transparent',border:'none',cursor:'pointer',fontSize:16}} onMouseOver={e=>e.currentTarget.style.background='#fef2f2'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>🗑️</button>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
              {[{l:'Башталат',v:fmtDate(t.startDate)},{l:'Күн',v:d>0?`${d}к`:'—',a:true},{l:'Бюджет',v:t.budget?`$${t.budget}`:'—'}].map(c=>(
                <div key={c.l} style={{background:'#f8fafc',borderRadius:12,padding:'8px 10px',textAlign:'center'}}>
                  <p style={{fontSize:11,color:'#94a3b8',margin:0}}>{c.l}</p>
                  <p style={{fontSize:13,fontWeight:700,margin:'2px 0 0',color:c.a?'#0369a1':'#1e293b'}}>{c.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )})}</div>)}
      {modal&&<TripModal trip={modal==='new'?null:modal} onClose={()=>setM(null)} onSave={save}/>}
      {del&&(<div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,padding:28,width:'100%',maxWidth:360,textAlign:'center',boxShadow:'0 25px 60px rgba(0,0,0,.25)'}}><div style={{fontSize:48,marginBottom:12}}>🗑️</div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',marginBottom:8}}>Жок кылабызбы?</h3><p style={{color:'#94a3b8',fontSize:14,marginBottom:24}}>«{del.destination}» биротола жок болот.</p><div style={{display:'flex',gap:12}}><button onClick={()=>setD(null)} style={{...S.gray,flex:1}}>Жок</button><button onClick={()=>{delTrip(del.id);setD(null)}} style={{flex:1,padding:'10px',background:'#ef4444',border:'none',borderRadius:12,fontSize:14,fontWeight:700,color:'#fff',cursor:'pointer'}}>Жок кыл</button></div></div></div>)}
    </div>
  )
}

// ─── ROUTE ────────────────────────────────────────────────────────────────────
function RoutePage() {
  const {addTrip}=useTravel()
  const [stops,setSt]=useState([{id:1,city:'',arrive:'',depart:'',tr:'✈️ Учак',note:''}])
  const [saved,setSaved]=useState(false)
  const add=()=>setSt([...stops,{id:Date.now(),city:'',arrive:'',depart:'',tr:'✈️ Учак',note:''}])
  const rem=id=>stops.length>1&&setSt(stops.filter(s=>s.id!==id))
  const upd=(id,k,v)=>setSt(stops.map(s=>s.id===id?{...s,[k]:v}:s))
  const save=()=>{if(!stops.some(s=>s.city))return;addTrip({destination:stops.map(s=>s.city).filter(Boolean).join(' → '),startDate:stops[0].arrive,endDate:stops[stops.length-1].depart,notes:`Маршрут: ${stops.filter(s=>s.city).map(s=>s.city).join(' → ')}`});setSaved(true);setTimeout(()=>setSaved(false),3000)}
  return (
    <div className="au" style={{maxWidth:800,margin:'0 auto'}}>
      <div style={{marginBottom:20}}><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Маршрут Пландаштыруу</h1></div>
      {saved&&<div className="as" style={{display:'flex',gap:12,padding:16,marginBottom:20,background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16}}><span>✅</span><p style={{color:'#15803d',fontWeight:700,fontSize:14,margin:0}}>Маршрут сапарларга сакталды!</p></div>}
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {stops.map((st,idx)=>(
          <div key={st.id} style={{...S.card,overflow:'hidden'}}>
            <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 20px',borderBottom:'1px solid #f1f5f9',background:'#f8fafc'}}>
              <div style={{width:28,height:28,borderRadius:'50%',background:'linear-gradient(135deg,#0369a1,#0284c7)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700}}>{idx+1}</div>
              <span style={{fontWeight:700,color:'#1e293b',fontSize:14,fontFamily:"'Playfair Display',serif"}}>{idx===0?'🛫 Жолго чыгуу':idx===stops.length-1?'🛬 Жетиш':`📍 ${idx+1}-аялдама`}</span>
              {stops.length>1&&<button onClick={()=>rem(st.id)} style={{marginLeft:'auto',width:24,height:24,borderRadius:'50%',background:'transparent',border:'none',cursor:'pointer',color:'#94a3b8',fontSize:12}}>✕</button>}
            </div>
            <div style={{padding:20,display:'grid',gridTemplateColumns:'2fr 1fr 1fr',gap:12}}>
              <div><label style={S.lbl}>Шаар</label><input list={`d${st.id}`} value={st.city} onChange={e=>upd(st.id,'city',e.target.value)} placeholder="Шаарды тандаңыз..." style={S.inp} onFocus={onFocus} onBlur={onBlur}/><datalist id={`d${st.id}`}>{CITIES.map(c=><option key={c} value={c}/>)}</datalist></div>
              <div><label style={S.lbl}>Келиш</label><input type="date" value={st.arrive} onChange={e=>upd(st.id,'arrive',e.target.value)} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>
              <div><label style={S.lbl}>Кетиш</label><input type="date" value={st.depart} onChange={e=>upd(st.id,'depart',e.target.value)} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>
              <div><label style={S.lbl}>Транспорт</label><select value={st.tr} onChange={e=>upd(st.id,'tr',e.target.value)} style={S.inp}>{['✈️ Учак','🚂 Поезд','🚌 Автобус','🚗 Машина','🚢 Кеме'].map(t=><option key={t}>{t}</option>)}</select></div>
              <div style={{gridColumn:'span 2'}}><label style={S.lbl}>Эскертме</label><input type="text" value={st.note} onChange={e=>upd(st.id,'note',e.target.value)} placeholder="Билет №..." style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>
            </div>
          </div>
        ))}
      </div>
      <div style={{display:'flex',gap:12,marginTop:20}}>
        <button onClick={add} style={{padding:'10px 20px',background:'#fff',border:'2px dashed #93c5fd',borderRadius:12,fontSize:14,fontWeight:700,color:'#0369a1',cursor:'pointer'}}>+ Аялдама кошуу</button>
        <button onClick={save} disabled={!stops.some(s=>s.city)} style={{...S.blue,opacity:stops.some(s=>s.city)?1:.5}}>✓ Сапарга сактоо</button>
      </div>
    </div>
  )
}

// ─── BAGGAGE ─────────────────────────────────────────────────────────────────
const BCATS=['Кийим','Электроника','Тамак-аш','Дары','Китептер','Спорт','Косметика','Башкалар']
const BICOS={Кийим:'👕',Электроника:'💻','Тамак-аш':'🍎',Дары:'💊',Китептер:'📚',Спорт:'⚽',Косметика:'💄',Башкалар:'📦'}
function Baggage() {
  const {baggage,addBag,delBag,editBag}=useTravel()
  const [cls,setCls]=useState('economy'); const [modal,setModal]=useState(false); const [eid,setEid]=useState(null)
  const [f,setF]=useState({name:'',weight:'',category:'Кийим',type:'hold',qty:1})
  const r=BAG_RULES[cls]
  const cW=+baggage.filter(i=>i.type==='cabin').reduce((s,i)=>s+(parseFloat(i.weight)||0),0).toFixed(1)
  const hW=+baggage.filter(i=>i.type==='hold').reduce((s,i)=>s+(parseFloat(i.weight)||0),0).toFixed(1)
  const fee=+(Math.max(0,cW-r.cabin.kg)+Math.max(0,hW-r.hold.kg)).toFixed(1)*r.fee
  const openNew=()=>{setEid(null);setF({name:'',weight:'',category:'Кийим',type:'hold',qty:1});setModal(true)}
  const openEdit=item=>{setEid(item.id);setF({name:item.name,weight:item.weight,category:item.category,type:item.type,qty:item.qty||1});setModal(true)}
  const save=e=>{e.preventDefault();if(eid)editBag(eid,f);else addBag(f);setModal(false)}
  const Bar=({cur,lim,label})=>{const p=Math.min(100,(cur/lim)*100);const c=p>90?'#ef4444':p>70?'#f59e0b':'#22c55e';return(<div style={{marginBottom:14}}><div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{fontSize:12,color:'#64748b'}}>{label}</span><span style={{fontSize:12,fontWeight:700,color:c}}>{cur}/{lim} кг</span></div><div style={{height:8,background:'#f1f5f9',borderRadius:99,overflow:'hidden'}}><div style={{height:'100%',width:`${p}%`,background:c,borderRadius:99,transition:'width .5s'}}/></div></div>)}
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Багаж Эсептегич</h1><button onClick={openNew} style={S.blue}>+ Буюм кошуу</button></div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:20}}>
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div style={{...S.card,padding:20}}>
            <p style={{fontSize:11,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'.05em',marginBottom:12}}>✈️ Учуу классы</p>
            {[{v:'economy',l:'Эконом'},{v:'business',l:'Бизнес'},{v:'first',l:'Биринчи'}].map(c=><label key={c.v} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:12,cursor:'pointer',marginBottom:6,border:`2px solid ${cls===c.v?'#bfdbfe':'transparent'}`,background:cls===c.v?'#eff6ff':'transparent'}}><input type="radio" name="cls" checked={cls===c.v} onChange={()=>setCls(c.v)}/><span style={{fontSize:14,flex:1,color:'#1e293b'}}>{c.l}</span><span style={{fontSize:12,color:'#94a3b8'}}>{BAG_RULES[c.v].hold.kg}кг</span></label>)}
          </div>
          <div style={{...S.card,padding:20}}><p style={{fontSize:11,fontWeight:700,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'.05em',marginBottom:16}}>📊 Салмак</p><Bar cur={hW} lim={r.hold.kg} label="🧳 Туткага"/><Bar cur={cW} lim={r.cabin.kg} label="🎒 Кабина"/><div style={{borderTop:'1px solid #f1f5f9',paddingTop:12}}><div style={{display:'flex',justifyContent:'space-between',fontSize:14}}><span style={{color:'#94a3b8'}}>Буюмдар</span><span style={{fontWeight:700}}>{baggage.length} даана</span></div></div></div>
          {fee>0?<div style={{...S.card,padding:20,background:'#fef2f2',borderColor:'#fecaca'}}><p style={{fontSize:14,fontWeight:700,color:'#dc2626',marginBottom:8}}>⚠️ Кошумча акы</p><p style={{fontSize:28,fontWeight:700,color:'#dc2626',margin:0}}>${fee}</p></div>:baggage.length>0?<div style={{...S.card,padding:20,background:'#f0fdf4',borderColor:'#bbf7d0'}}><p style={{fontSize:14,fontWeight:700,color:'#15803d',margin:0}}>✅ Нормада!</p></div>:null}
        </div>
        <div>
          {baggage.length===0?(<div style={{...S.card,textAlign:'center',padding:'56px 24px'}}><div style={{fontSize:48,opacity:.3,marginBottom:12}}>🧳</div><p style={{color:'#94a3b8',fontSize:14,marginBottom:12}}>Буюмдар жок</p><button onClick={openNew} style={{color:'#0369a1',fontSize:14,fontWeight:700,background:'none',border:'none',cursor:'pointer'}}>Буюм кошуу →</button></div>)
          :(<div style={{display:'flex',flexDirection:'column',gap:10}}>{baggage.map((item,i)=>(<div key={item.id} className="au" style={{...S.card,display:'flex',alignItems:'center',gap:16,padding:16,animationDelay:`${i*40}ms`,transition:'all .3s'}} onMouseOver={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.08)'}} onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}><div style={{fontSize:24,width:40,textAlign:'center',flexShrink:0}}>{BICOS[item.category]||'📦'}</div><div style={{flex:1,minWidth:0}}><div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><span style={{fontWeight:700,fontSize:14,color:'#1e293b'}}>{item.name}</span><span style={{fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:99,background:item.type==='cabin'?'#eff6ff':'#faf5ff',color:item.type==='cabin'?'#1d4ed8':'#7c3aed'}}>{item.type==='cabin'?'🎒 Кабина':'🧳 Туткага'}</span></div><p style={{fontSize:12,color:'#94a3b8',margin:'2px 0 0'}}>{item.category} · ×{item.qty||1}</p></div><span style={{fontWeight:700,fontSize:16,color:'#1e293b',flexShrink:0}}>{item.weight}<span style={{fontSize:12,color:'#94a3b8',fontWeight:400}}> кг</span></span><div style={{display:'flex',gap:4,flexShrink:0}}><button onClick={()=>openEdit(item)} style={{width:32,height:32,borderRadius:8,background:'transparent',border:'none',cursor:'pointer',fontSize:16}} onMouseOver={e=>e.currentTarget.style.background='#eff6ff'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>✏️</button><button onClick={()=>delBag(item.id)} style={{width:32,height:32,borderRadius:8,background:'transparent',border:'none',cursor:'pointer',fontSize:16}} onMouseOver={e=>e.currentTarget.style.background='#fef2f2'} onMouseOut={e=>e.currentTarget.style.background='transparent'}>🗑️</button></div></div>))}</div>)}
        </div>
      </div>
      {modal&&(<div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',width:'100%',maxWidth:440}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #f1f5f9'}}><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>{eid?'✏️ Өзгөртүү':'➕ Буюм кошуу'}</h3><button onClick={()=>setModal(false)} style={{width:32,height:32,borderRadius:'50%',background:'#f1f5f9',border:'none',cursor:'pointer',fontSize:16}}>✕</button></div><form onSubmit={save} style={{padding:24}}><div style={{marginBottom:14}}><label style={S.lbl}>Аталышы</label><input required value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="Ноутбук, кийимдер..." style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}><div><label style={S.lbl}>Салмак (кг)</label><input type="number" step="0.1" min="0.1" required value={f.weight} onChange={e=>setF({...f,weight:e.target.value})} placeholder="2.5" style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div><div><label style={S.lbl}>Саны</label><input type="number" min="1" value={f.qty} onChange={e=>setF({...f,qty:parseInt(e.target.value)})} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div></div><div style={{marginBottom:14}}><label style={S.lbl}>Категория</label><select value={f.category} onChange={e=>setF({...f,category:e.target.value})} style={S.inp}>{BCATS.map(c=><option key={c}>{c}</option>)}</select></div><div style={{marginBottom:20}}><label style={{...S.lbl,marginBottom:8}}>Багаж түрү</label><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>{[{v:'cabin',l:'🎒',sub:'Кабина'},{v:'hold',l:'🧳',sub:'Туткага'},{v:'extra',l:'👜',sub:'Жеке'}].map(t=><label key={t.v} style={{display:'flex',flexDirection:'column',alignItems:'center',padding:12,borderRadius:12,cursor:'pointer',border:`2px solid ${f.type===t.v?'#0369a1':'#e2e8f0'}`,background:f.type===t.v?'#eff6ff':'#fff'}}><input type="radio" name="bt" value={t.v} checked={f.type===t.v} onChange={()=>setF({...f,type:t.v})} style={{display:'none'}}/><span style={{fontSize:22,marginBottom:4}}>{t.l}</span><span style={{fontSize:12,fontWeight:600,color:'#475569'}}>{t.sub}</span></label>)}</div></div><div style={{display:'flex',gap:12}}><button type="button" onClick={()=>setModal(false)} style={{...S.gray,flex:1}}>Жок кылуу</button><button type="submit" style={{...S.blue,flex:1}}>{eid?'Сактоо':'Кошуу'}</button></div></form></div></div>)}
    </div>
  )
}

// ─── HOTELS ──────────────────────────────────────────────────────────────────
function Hotels() {
  const {addBook}=useTravel(); const {user}=useAuth()
  const [search,setSearch]=useState(''); const [city,setCity]=useState('all'); const [stars,setStars]=useState(0)
  const [modal,setModal]=useState(null); const [f,setF]=useState({in:'',out:'',guests:1}); const [toast,setToast]=useState('')
  const cities=['all',...new Set(HOTELS.map(h=>h.city))]
  const filtered=HOTELS.filter(h=>(!search||h.name.toLowerCase().includes(search.toLowerCase())||h.city.toLowerCase().includes(search.toLowerCase()))&&(city==='all'||h.city===city)&&(stars===0||h.stars>=stars))
  const nights=calcDays(f.in,f.out)
  const book=e=>{e.preventDefault();if(nights<=0)return;const b=addBook({type:'hotel',hotelName:modal.name,city:modal.city,checkIn:f.in,checkOut:f.out,guests:f.guests,nights,pricePerNight:modal.price,totalPrice:modal.price*nights,guestName:user?.name});setModal(null);setF({in:'',out:'',guests:1});setToast(`✅ Броно ийгиликтүү! Код: ${b.code}`);setTimeout(()=>setToast(''),4000)}
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{marginBottom:20}}><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Отелдер</h1></div>
      {toast&&<div className="as" style={{display:'flex',alignItems:'center',gap:12,padding:16,marginBottom:16,background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16}}><p style={{color:'#15803d',fontWeight:700,fontSize:14,flex:1,margin:0}}>{toast}</p><button onClick={()=>setToast('')} style={{background:'none',border:'none',cursor:'pointer',color:'#15803d',fontSize:16}}>✕</button></div>}
      <div style={{...S.card,padding:16,marginBottom:20,display:'flex',gap:12,flexWrap:'wrap'}}>
        <div style={{position:'relative',flex:1,minWidth:180}}><span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>🔍</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Отель же шаар..." style={{...S.inp,paddingLeft:40}} onFocus={onFocus} onBlur={onBlur}/></div>
        <select value={city} onChange={e=>setCity(e.target.value)} style={{...S.inp,width:160}} onFocus={onFocus} onBlur={onBlur}>{cities.map(c=><option key={c} value={c}>{c==='all'?'Бардык шаарлар':c}</option>)}</select>
        <select value={stars} onChange={e=>setStars(+e.target.value)} style={{...S.inp,width:130}} onFocus={onFocus} onBlur={onBlur}><option value={0}>Баары ⭐</option><option value={3}>3+ ⭐</option><option value={4}>4+ ⭐</option><option value={5}>5 ⭐⭐⭐⭐⭐</option></select>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:16}}>
        {filtered.map((h,i)=><div key={h.id} className="au" style={{...S.card,overflow:'hidden',transition:'all .3s',animationDelay:`${i*50}ms`}} onMouseOver={e=>{e.currentTarget.style.transform='translateY(-4px)';e.currentTarget.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'}} onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}><div style={{height:112,display:'flex',alignItems:'center',justifyContent:'center',fontSize:64,background:'linear-gradient(135deg,#e0f2fe,#bae6fd)'}}>{h.ico}</div><div style={{padding:20}}><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div><h3 style={{fontWeight:700,fontSize:16,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>{h.name}</h3><p style={{fontSize:12,color:'#94a3b8',margin:'4px 0 0'}}>📍 {h.city}</p></div><div style={{textAlign:'right',marginLeft:8}}><p style={{fontSize:12,color:'#fbbf24',margin:0}}>{'⭐'.repeat(h.stars)}</p><p style={{fontSize:12,color:'#94a3b8',margin:'2px 0 0'}}>{h.rating}</p></div></div><div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:16}}>{h.am.slice(0,4).map(a=><span key={a} style={{fontSize:11,fontWeight:600,padding:'3px 8px',borderRadius:99,background:'#f0f9ff',color:'#0369a1',border:'1px solid #bae6fd'}}>{a}</span>)}</div><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',paddingTop:12,borderTop:'1px solid #f1f5f9'}}><div><span style={{fontSize:24,fontWeight:700,color:'#0369a1'}}>${h.price}</span><span style={{fontSize:12,color:'#94a3b8'}}>/түн</span></div><button onClick={()=>setModal(h)} style={{...S.blue,padding:'8px 20px',fontSize:13}}>Брондоо</button></div></div></div>)}
      </div>
      {modal&&(<div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',width:'100%',maxWidth:440}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #f1f5f9'}}><div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>🏨 Броно жасоо</h3><p style={{fontSize:13,color:'#94a3b8',margin:'4px 0 0'}}>{modal.name}</p></div><button onClick={()=>setModal(null)} style={{width:32,height:32,borderRadius:'50%',background:'#f1f5f9',border:'none',cursor:'pointer',fontSize:16}}>✕</button></div><form onSubmit={book} style={{padding:24}}><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>{[['in','Келиш'],['out','Кетиш']].map(([k,l])=><div key={k}><label style={S.lbl}>{l}</label><input type="date" required value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} min={new Date().toISOString().split('T')[0]} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>)}</div><div style={{marginBottom:14}}><label style={S.lbl}>Жолоочулар</label><input type="number" min="1" max="10" value={f.guests} onChange={e=>setF({...f,guests:+e.target.value})} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div>{nights>0&&<div style={{padding:16,background:'#eff6ff',borderRadius:16,border:'1px solid #bfdbfe',marginBottom:16}}><div style={{display:'flex',justifyContent:'space-between',fontSize:14,color:'#475569',marginBottom:8}}><span>${modal.price} × {nights} түн</span></div><div style={{display:'flex',justifyContent:'space-between',borderTop:'1px solid #bfdbfe',paddingTop:8}}><span style={{fontWeight:600,color:'#1e293b'}}>Жалпы</span><span style={{fontSize:22,fontWeight:700,color:'#0369a1'}}>${modal.price*nights}</span></div></div>}<div style={{display:'flex',gap:12}}><button type="button" onClick={()=>setModal(null)} style={{...S.gray,flex:1}}>Жок кылуу</button><button type="submit" disabled={nights<=0} style={{...S.blue,flex:1,opacity:nights<=0?.5:1}}>Брондоо</button></div></form></div></div>)}
    </div>
  )
}

// ─── FLIGHTS ─────────────────────────────────────────────────────────────────
const FCLS=[{v:'economy',l:'Эконом',m:1},{v:'business',l:'Бизнес',m:1.8},{v:'first',l:'Биринчи',m:3}]
function Flights() {
  const {addBook}=useTravel(); const {user}=useAuth()
  const [from,setFrom]=useState(''); const [to,setTo]=useState('')
  const [modal,setModal]=useState(null); const [f,setF]=useState({date:'',pax:1,cls:'economy'}); const [toast,setToast]=useState('')
  const filtered=FLIGHTS.filter(fl=>(!from||fl.from.toLowerCase().includes(from.toLowerCase()))&&(!to||fl.to.toLowerCase().includes(to.toLowerCase())))
  const book=e=>{e.preventDefault();const mul=FCLS.find(c=>c.v===f.cls)?.m||1;const pp=Math.round(modal.price*mul);const b=addBook({type:'flight',airline:modal.al,from:modal.from,fromCode:modal.fC,to:modal.to,toCode:modal.tC,dep:modal.dep,arr:modal.arr,dur:modal.dur,date:f.date,pax:f.pax,cls:f.cls,pricePerPerson:pp,totalPrice:pp*f.pax,passengerName:user?.name});setModal(null);setF({date:'',pax:1,cls:'economy'});setToast(`✅ Билет брондолду! Код: ${b.code}`);setTimeout(()=>setToast(''),4000)}
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{marginBottom:20}}><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Авиабилеттер</h1></div>
      {toast&&<div className="as" style={{display:'flex',alignItems:'center',gap:12,padding:16,marginBottom:16,background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:16}}><p style={{color:'#15803d',fontWeight:700,fontSize:14,flex:1,margin:0}}>{toast}</p><button onClick={()=>setToast('')} style={{background:'none',border:'none',cursor:'pointer',fontSize:16}}>✕</button></div>}
      <div style={{...S.card,padding:16,marginBottom:20,display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div style={{position:'relative'}}><span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>🛫</span><input list="ff" value={from} onChange={e=>setFrom(e.target.value)} placeholder="Кайдан..." style={{...S.inp,paddingLeft:40}} onFocus={onFocus} onBlur={onBlur}/><datalist id="ff">{[...new Set(FLIGHTS.map(f=>f.from))].map(c=><option key={c} value={c}/>)}</datalist></div>
        <div style={{position:'relative'}}><span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}>🛬</span><input list="ft" value={to} onChange={e=>setTo(e.target.value)} placeholder="Кайда..." style={{...S.inp,paddingLeft:40}} onFocus={onFocus} onBlur={onBlur}/><datalist id="ft">{[...new Set(FLIGHTS.map(f=>f.to))].map(c=><option key={c} value={c}/>)}</datalist></div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {filtered.map((fl,i)=><div key={fl.id} className="au" style={{...S.card,padding:20,transition:'all .3s',animationDelay:`${i*50}ms`}} onMouseOver={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.08)'}} onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}><div style={{display:'flex',alignItems:'center',gap:12}}><div style={{textAlign:'center',minWidth:'fit-content'}}><p style={{fontSize:24,fontWeight:700,color:'#1e293b',margin:0}}>{fl.dep}</p><p style={{fontSize:13,fontWeight:700,color:'#0369a1',margin:'2px 0'}}>{fl.fC}</p><p style={{fontSize:11,color:'#94a3b8',margin:0}}>{fl.from}</p></div><div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center'}}><p style={{fontSize:11,color:'#94a3b8',margin:'0 0 4px'}}>{fl.dur}</p><div style={{display:'flex',alignItems:'center',width:'100%',gap:4}}><div style={{flex:1,height:1,background:'linear-gradient(90deg,#bfdbfe,#0369a1)'}}/><div style={{width:28,height:28,borderRadius:'50%',background:'#eff6ff',border:'2px solid #bfdbfe',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14}}>✈️</div><div style={{flex:1,height:1,background:'linear-gradient(90deg,#0369a1,#bfdbfe)'}}/></div><p style={{fontSize:12,color:'#0369a1',fontWeight:700,margin:'4px 0 0'}}>{fl.al}</p></div><div style={{textAlign:'center',minWidth:'fit-content'}}><p style={{fontSize:24,fontWeight:700,color:'#1e293b',margin:0}}>{fl.arr}</p><p style={{fontSize:13,fontWeight:700,color:'#0369a1',margin:'2px 0'}}>{fl.tC}</p><p style={{fontSize:11,color:'#94a3b8',margin:0}}>{fl.to}</p></div><div style={{textAlign:'right',paddingLeft:16,borderLeft:'1px solid #f1f5f9',minWidth:'fit-content'}}><p style={{fontSize:24,fontWeight:700,color:'#0369a1',margin:0}}>${fl.price}</p><p style={{fontSize:11,fontWeight:700,margin:'2px 0 0',color:fl.seats<=5?'#ef4444':'#22c55e'}}>{fl.seats<=5?`⚠️ ${fl.seats} орун`:`✓ ${fl.seats} орун`}</p><button onClick={()=>setModal(fl)} style={{...S.blue,padding:'6px 16px',fontSize:12,marginTop:8}}>Брондоо</button></div></div></div>)}
        {filtered.length===0&&<div style={{...S.card,textAlign:'center',padding:48}}><div style={{fontSize:48,opacity:.3,marginBottom:12}}>✈️</div><p style={{color:'#94a3b8'}}>Учуулар табылган жок</p></div>}
      </div>
      {modal&&(<div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,boxShadow:'0 25px 60px rgba(0,0,0,.25)',width:'100%',maxWidth:440}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 24px',borderBottom:'1px solid #f1f5f9'}}><div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>✈️ Билет брондоо</h3><p style={{fontSize:13,color:'#94a3b8',margin:'4px 0 0'}}>{modal.from} → {modal.to}</p></div><button onClick={()=>setModal(null)} style={{width:32,height:32,borderRadius:'50%',background:'#f1f5f9',border:'none',cursor:'pointer',fontSize:16}}>✕</button></div><form onSubmit={book} style={{padding:24}}><div style={{marginBottom:14}}><label style={S.lbl}>Учуу датасы</label><input type="date" required value={f.date} onChange={e=>setF({...f,date:e.target.value})} min={new Date().toISOString().split('T')[0]} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}><div><label style={S.lbl}>Жолоочулар</label><input type="number" min="1" max={modal.seats} value={f.pax} onChange={e=>setF({...f,pax:+e.target.value})} style={S.inp} onFocus={onFocus} onBlur={onBlur}/></div><div><label style={S.lbl}>Класс</label><select value={f.cls} onChange={e=>setF({...f,cls:e.target.value})} style={S.inp}>{FCLS.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}</select></div></div>{(()=>{const mul=FCLS.find(c=>c.v===f.cls)?.m||1;const pp=Math.round(modal.price*mul);return(<div style={{padding:16,background:'#eff6ff',borderRadius:16,border:'1px solid #bfdbfe',marginBottom:16}}><div style={{display:'flex',justifyContent:'space-between',fontSize:14,color:'#475569',marginBottom:8}}><span>${pp} × {f.pax} жолоочу</span></div><div style={{display:'flex',justifyContent:'space-between',borderTop:'1px solid #bfdbfe',paddingTop:8}}><span style={{fontWeight:600,color:'#1e293b'}}>Жалпы</span><span style={{fontSize:22,fontWeight:700,color:'#0369a1'}}>${pp*f.pax}</span></div></div>)})()}<div style={{display:'flex',gap:12}}><button type="button" onClick={()=>setModal(null)} style={{...S.gray,flex:1}}>Жок кылуу</button><button type="submit" style={{...S.blue,flex:1}}>Брондоо</button></div></form></div></div>)}
    </div>
  )
}

// ─── BOOKINGS ────────────────────────────────────────────────────────────────
function Bookings() {
  const {bookings,cancelBook}=useTravel()
  const [tab,setTab]=useState('all'); const [del,setDel]=useState(null)
  const confirmed=bookings.filter(b=>b.status==='confirmed')
  const spent=confirmed.reduce((s,b)=>s+(b.totalPrice||0),0)
  const list=tab==='all'?bookings:tab==='flights'?bookings.filter(b=>b.type==='flight'):tab==='hotels'?bookings.filter(b=>b.type==='hotel'):bookings.filter(b=>b.status===tab)
  const bs=a=>({padding:'6px 14px',borderRadius:99,fontSize:12,fontWeight:700,border:'none',cursor:'pointer',background:a?'linear-gradient(135deg,#0369a1,#0284c7)':'#fff',color:a?'#fff':'#64748b',boxShadow:a?'none':'0 0 0 1px #e2e8f0'})
  return (
    <div className="au" style={{maxWidth:900,margin:'0 auto'}}>
      <div style={{marginBottom:20}}><h1 style={{fontSize:24,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>Брондоолорум</h1></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>{[{ico:'🎫',v:bookings.length,l:'Жалпы',c:'#0369a1'},{ico:'✅',v:confirmed.length,l:'Ырасталган',c:'#059669'},{ico:'✈️',v:bookings.filter(b=>b.type==='flight').length,l:'Учуулар',c:'#7c3aed'},{ico:'💰',v:`$${spent}`,l:'Чыгым',c:'#d97706'}].map((s,i)=><div key={i} className={`au d${i+1}`} style={{...S.card,padding:'16px 20px',textAlign:'center'}}><div style={{fontSize:24,marginBottom:8}}>{s.ico}</div><div style={{fontSize:20,fontWeight:700,color:s.c}}>{s.v}</div><div style={{fontSize:12,color:'#94a3b8',marginTop:2}}>{s.l}</div></div>)}</div>
      <div style={{display:'flex',gap:8,marginBottom:16,flexWrap:'wrap'}}>{[['all',`Баары(${bookings.length})`],['flights','✈️ Учуулар'],['hotels','🏨 Отелдер'],['confirmed','✅ Ырасталган'],['cancelled','❌ Жокко чыгарылган']].map(([v,l])=><button key={v} onClick={()=>setTab(v)} style={bs(tab===v)}>{l}</button>)}</div>
      {list.length===0?(<div style={{...S.card,textAlign:'center',padding:'64px 24px'}}><div style={{fontSize:56,opacity:.3,marginBottom:16}}>🎫</div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#475569',marginBottom:8}}>Броно жок</h3><p style={{color:'#94a3b8',fontSize:14}}>Учуу же отель бронолоңуз</p></div>)
      :(<div style={{display:'flex',flexDirection:'column',gap:12}}>{list.map((b,i)=><div key={b.id} className="au" style={{...S.card,overflow:'hidden',transition:'all .3s',opacity:b.status==='cancelled'?.65:1,animationDelay:`${i*40}ms`}} onMouseOver={e=>{if(b.status!=='cancelled'){e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 16px rgba(0,0,0,.08)'}}} onMouseOut={e=>{e.currentTarget.style.transform='none';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)'}}><div style={{display:'flex'}}><div style={{width:6,flexShrink:0,background:b.type==='flight'?'linear-gradient(#0369a1,#38bdf8)':'linear-gradient(#d97706,#fbbf24)'}}/><div style={{flex:1,padding:20}}><div style={{display:'flex',alignItems:'flex-start',gap:16}}><div style={{width:48,height:48,borderRadius:16,background:b.type==='flight'?'#eff6ff':'#fffbeb',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0}}>{b.type==='flight'?'✈️':'🏨'}</div><div style={{flex:1,minWidth:0}}><div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap',marginBottom:4}}><h3 style={{fontWeight:700,fontSize:15,fontFamily:"'Playfair Display',serif",color:'#1e293b',margin:0}}>{b.type==='flight'?`${b.from} → ${b.to}`:b.hotelName}</h3><span style={{fontSize:11,fontWeight:700,padding:'3px 10px',borderRadius:99,background:b.status==='confirmed'?'#f0fdf4':'#fef2f2',color:b.status==='confirmed'?'#15803d':'#dc2626'}}>{b.status==='confirmed'?'✅ Ырасталган':'❌ Жокко чыгарылган'}</span></div><div style={{display:'flex',flexWrap:'wrap',gap:'4px 16px',fontSize:12,color:'#94a3b8'}}>{b.type==='flight'?<><span>📅 {b.date}</span><span>🕐 {b.dep}–{b.arr}</span><span>👥 {b.pax} жолоочу</span></>:<><span>📅 {b.checkIn}–{b.checkOut}</span><span>🌙 {b.nights} түн</span><span>👥 {b.guests} жолоочу</span></>}</div><span style={{display:'inline-block',marginTop:6,fontSize:11,fontWeight:700,padding:'2px 8px',borderRadius:6,background:'#f1f5f9',color:'#64748b'}}>#{b.code}</span></div><div style={{textAlign:'right',flexShrink:0,marginLeft:8}}><p style={{fontSize:22,fontWeight:700,color:b.status==='cancelled'?'#9ca3af':'#0369a1',margin:0}}>${b.totalPrice}</p>{b.status==='confirmed'&&<button onClick={()=>setDel(b)} style={{fontSize:12,color:'#f87171',background:'none',border:'none',cursor:'pointer',marginTop:4,textDecoration:'underline',display:'block'}}>Жокко чыгаруу</button>}</div></div></div></div></div>)}</div>)}
      {del&&(<div className="ai" style={S.overlay}><div className="as" style={{background:'#fff',borderRadius:24,padding:28,width:'100%',maxWidth:360,textAlign:'center',boxShadow:'0 25px 60px rgba(0,0,0,.25)'}}><div style={{fontSize:48,marginBottom:12}}>⚠️</div><h3 style={{fontSize:20,fontWeight:700,fontFamily:"'Playfair Display',serif",color:'#1e293b',marginBottom:8}}>Жокко чыгаруу?</h3><p style={{color:'#94a3b8',fontSize:14,marginBottom:24}}>Код: <strong>{del.code}</strong></p><div style={{display:'flex',gap:12}}><button onClick={()=>setDel(null)} style={{...S.gray,flex:1}}>Кайтуу</button><button onClick={()=>{cancelBook(del.id);setDel(null)}} style={{flex:1,padding:'10px',background:'#ef4444',border:'none',borderRadius:12,fontSize:14,fontWeight:700,color:'#fff',cursor:'pointer'}}>Жокко чыгар</button></div></div></div>)}
      {spent>0&&<div style={{...S.card,padding:20,marginTop:20,display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><p style={{fontWeight:700,color:'#1e293b',fontFamily:"'Playfair Display',serif",margin:0,fontSize:16}}>Жалпы чыгым</p><p style={{color:'#94a3b8',fontSize:13,margin:'4px 0 0'}}>{confirmed.length} ырасталган броно</p></div><p style={{fontSize:28,fontWeight:700,color:'#0369a1',margin:0}}>${spent}</p></div>}
    </div>
  )
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"    element={<Login/>}/>
          <Route path="/register" element={<Register/>}/>
          <Route path="/*" element={
            <Guard>
              <TravelProvider>
                <Layout>
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard/>}/>
                    <Route path="/trips"     element={<Trips/>}/>
                    <Route path="/route"     element={<RoutePage/>}/>
                    <Route path="/baggage"   element={<Baggage/>}/>
                    <Route path="/hotels"    element={<Hotels/>}/>
                    <Route path="/flights"   element={<Flights/>}/>
                    <Route path="/bookings"  element={<Bookings/>}/>
                    <Route path="*"          element={<Navigate to="/dashboard" replace/>}/>
                  </Routes>
                </Layout>
              </TravelProvider>
            </Guard>
          }/>
          <Route path="/" element={<Navigate to="/login" replace/>}/>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
