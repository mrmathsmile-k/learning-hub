import { useState, useEffect } from "react";

// ─── Storage helpers ───────────────────────────────────────────
async function sget(key) {
  try { const r = await window.storage.get(key); return r ? JSON.parse(r.value) : null; } catch { return null; }
}
async function sset(key, val) {
  try { await window.storage.set(key, JSON.stringify(val)); } catch {}
}

// ─── Default news (admin can edit) ────────────────────────────
const DEFAULT_NEWS = [
  { id:"n1", type:"new",      label:"เปิดใหม่ ม.ค. 2026",  title:"การอ่านภาษากาย ภาษาใจ",           source:"MUx — มหิดล",                url:"https://mux.mahidol.ac.th",  desc:"คอร์สใหม่ล่าสุดจากมหิดล เรียนรู้อ่านอารมณ์และความคิดผ่าน Body Language",              tag:"สุขภาพ",       color:"#0f766e", bg:"#f0fdfa", border:"#99f6e4" },
  { id:"n2", type:"trending", label:"ฮิตที่สุด 2025-2026", title:"AI for Everyone — Coursera",       source:"DeepLearning.AI via Coursera", url:"https://www.coursera.org",   desc:"คอร์ส AI ยอดนิยมอันดับ 1 ปี 2025 มีผู้เรียนใหม่กว่า 22 ล้านคนทั่วโลก",             tag:"AI",           color:"#1d4ed8", bg:"#eff6ff", border:"#bfdbfe" },
  { id:"n3", type:"trending", label:"เทรนด์ 2025-2026",    title:"Google Introduction to AI",        source:"Google via Coursera",          url:"https://www.coursera.org",   desc:"คอร์ส AI ฟรีจาก Google มีผู้ลงทะเบียน 384,000+ คน ฮิตที่สุดในปี 2025",              tag:"AI",           color:"#1d4ed8", bg:"#eff6ff", border:"#bfdbfe" },
  { id:"n4", type:"tip",      label:"750+ คอร์ส",          title:"ThaiMOOC เปิดให้เรียนฟรีทุกสาขา", source:"ThaiMOOC — กระทรวง อว.",      url:"https://thaimooc.ac.th",     desc:"ผ่านเกณฑ์รับใบประกาศฯ เสริม Portfolio สมัครมหาวิทยาลัยได้เลย ครอบคลุม 750+ วิชา", tag:"ฟรี",          color:"#7e22ce", bg:"#faf5ff", border:"#e9d5ff" },
  { id:"n5", type:"new",      label:"เปิดใหม่ พ.ย. 2025",  title:"จริยศาสตร์กับปัญหาศีลธรรมฯ",      source:"MUx — มหิดล",                url:"https://mux.mahidol.ac.th",  desc:"สำรวจปัญหาจริยธรรมในชีวิตจริงและที่ทำงาน จากอาจารย์มหิดล",                        tag:"มนุษยศาสตร์",  color:"#b45309", bg:"#fffbeb", border:"#fde68a" },
  { id:"n6", type:"trending", label:"ทักษะแห่งปี 2026",   title:"Python for Data Science & AI",     source:"IBM via Coursera",             url:"https://www.coursera.org",   desc:"ทักษะที่นายจ้างต้องการมากที่สุดปี 2026 — Python + Data + AI ในคอร์สเดียว",        tag:"Coding",       color:"#14532d", bg:"#f0fdf4", border:"#bbf7d0" },
];

const TYPE_BADGE = {
  new:      { label:"✨ เปิดใหม่",  bg:"#f0fdf4", color:"#166534", border:"#bbf7d0" },
  trending: { label:"🔥 กำลังฮิต", bg:"#fff7ed", color:"#9a3412", border:"#fed7aa" },
  tip:      { label:"💡 แนะนำ",    bg:"#faf5ff", color:"#6b21a8", border:"#e9d5ff" },
};

const TYPE_COLORS = {
  new:      { color:"#0f766e", bg:"#f0fdfa", border:"#99f6e4" },
  trending: { color:"#1d4ed8", bg:"#eff6ff", border:"#bfdbfe" },
  tip:      { color:"#7e22ce", bg:"#faf5ff", border:"#e9d5ff" },
};

const DEFAULT_RESOURCES = [
  {id:1, title:"CHULA MOOC",               desc:"คอร์สด้านธุรกิจ นวัตกรรม ภาษา และวิทยาศาสตร์ จากจุฬาลงกรณ์มหาวิทยาลัย",              url:"https://mooc.chula.ac.th",         cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["จุฬาฯ","มหาวิทยาลัย","ธุรกิจ"]},
  {id:2, title:"MUx — มหาวิทยาลัยมหิดล",  desc:"คอร์สด้านสุขภาพ การแพทย์ โภชนาการ มีคอร์สใหม่เปิดต้นปี 2026",                        url:"https://mux.mahidol.ac.th",        cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["มหิดล","สุขภาพ","การแพทย์"]},
  {id:3, title:"Thai MOOC — ธรรมศาสตร์",  desc:"คอร์สด้านกฎหมาย สังคมศาสตร์ การเมือง และธุรกิจ",                                     url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["ธรรมศาสตร์","กฎหมาย"]},
  {id:4, title:"CMU MOOC — ม.เชียงใหม่",  desc:"คอร์สด้านสิ่งแวดล้อม เทคโนโลยี และสุขภาพ",                                           url:"https://mooc.cmu.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["เชียงใหม่","สิ่งแวดล้อม"]},
  {id:5, title:"KKUX — ม.ขอนแก่น",        desc:"คอร์สด้านวิทยาศาสตร์สุขภาพ การพัฒนาชุมชน และนวัตกรรม",                               url:"https://x.kku.ac.th",              cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["ขอนแก่น","สุขภาพ","นวัตกรรม"]},
  {id:6, title:"BBU MOOC — ม.บูรพา",      desc:"คอร์สด้านการท่องเที่ยว ธุรกิจ และการบริหาร",                                         url:"https://mooc.buu.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["บูรพา","ท่องเที่ยว"]},
  {id:7, title:"Thai MOOC — ม.แม่ฟ้าหลวง",desc:"คอร์สด้านภาษา ธุรกิจ และการท่องเที่ยว",                                              url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["แม่ฟ้าหลวง","ภาษา"]},
  {id:8, title:"Thai MOOC — ม.ศิลปากร",   desc:"คอร์สด้านศิลปะ การออกแบบ และวัฒนธรรม",                                               url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["ศิลปากร","ศิลปะ","ออกแบบ"]},
  {id:9, title:"PSU MOOC — ม.สงขลานครินทร์",desc:"คอร์สด้านการออกแบบ ทักษะการสื่อสาร และความรู้สุขภาพ",                             url:"https://mooc.psu.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["สงขลานครินทร์","ออกแบบ"]},
  {id:10,title:"Thai MOOC — สจล.",         desc:"คอร์สด้านวิศวกรรม เทคโนโลยี และดิจิทัล",                                            url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["KMITL","วิศวกรรม","ดิจิทัล"]},
  {id:11,title:"Thai MOOC — มจพ.",         desc:"คอร์สด้านวิศวกรรม นวัตกรรม และวิทยาศาสตร์",                                         url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["มจพ.","วิศวกรรม"]},
  {id:12,title:"Thai MOOC — ม.แม่โจ้",    desc:"คอร์สด้านเกษตร เทคโนโลยีอาหาร และสิ่งแวดล้อม",                                      url:"https://thaimooc.ac.th",           cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["แม่โจ้","เกษตร"]},
  {id:20,title:"ThaiMOOC",                 desc:"แพลตฟอร์มคอร์สออนไลน์แห่งชาติ 750+ วิชา จากมหาวิทยาลัยชั้นนำทั่วประเทศ",           url:"https://thaimooc.org",             cat:"MOOC",  country:"TH",  price:"free",     cert:true,  tags:["ภาษาไทย","มหาวิทยาลัย"]},
  {id:21,title:"Skilllane",                desc:"คอร์สคุณภาพสอนโดยผู้เชี่ยวชาญไทย ด้านธุรกิจและเทคโนโลยี",                          url:"https://www.skilllane.com",        cat:"คอร์ส", country:"TH",  price:"paid",     cert:true,  tags:["ธุรกิจ","เทคโนโลยี"]},
  {id:22,title:"Skooldio",                 desc:"เรียนออนไลน์ด้าน Tech & Design โดยผู้เชี่ยวชาญไทย",                                 url:"https://www.skooldio.com",         cat:"คอร์ส", country:"TH",  price:"paid",     cert:true,  tags:["Tech","Design"]},
  {id:23,title:"StartDee",                 desc:"แพลตฟอร์มเรียนออนไลน์สำหรับนักเรียนไทย ฟรีทุกวิชา",                                url:"https://startdee.com",             cat:"MOOC",  country:"TH",  price:"free",     cert:false, tags:["นักเรียน","ฟรี"]},
  {id:30,title:"Coursera",                 desc:"คอร์สจาก Stanford, MIT, Google เน้น AI และ Data มีผู้เรียนใหม่ 22 ล้านคนในปี 2025", url:"https://www.coursera.org",         cat:"MOOC",  country:"INT", price:"freemium", cert:true,  tags:["มหาวิทยาลัย","AI","Certificate"]},
  {id:31,title:"edX",                      desc:"คอร์สจาก Harvard, MIT และสถาบันชั้นนำ มีใบรับรองระดับสากล",                         url:"https://www.edx.org",              cat:"MOOC",  country:"INT", price:"freemium", cert:true,  tags:["มหาวิทยาลัย","ฟรี"]},
  {id:32,title:"Khan Academy",             desc:"เรียนฟรีทุกระดับ คณิตศาสตร์ วิทยาศาสตร์ ถึงประวัติศาสตร์",                        url:"https://www.khanacademy.org",      cat:"MOOC",  country:"INT", price:"free",     cert:false, tags:["ฟรี","พื้นฐาน"]},
  {id:33,title:"MIT OpenCourseWare",       desc:"สื่อการสอนจาก MIT ฟรีทั้งหมด ครอบคลุมทุกสาขาวิชา",                                 url:"https://ocw.mit.edu",              cat:"MOOC",  country:"INT", price:"free",     cert:false, tags:["มหาวิทยาลัย","ฟรี"]},
  {id:34,title:"Udemy",                    desc:"คอร์สหลากหลายกว่า 200,000+ หลักสูตร ราคาย่อมเยา",                                   url:"https://www.udemy.com",            cat:"คอร์ส", country:"INT", price:"paid",     cert:true,  tags:["Tech","ธุรกิจ"]},
  {id:35,title:"LinkedIn Learning",        desc:"คอร์สพัฒนาทักษะวิชาชีพ เชื่อมต่อโปรไฟล์ LinkedIn ได้",                             url:"https://www.linkedin.com/learning",cat:"คอร์ส", country:"INT", price:"paid",     cert:true,  tags:["Career","ธุรกิจ"]},
  {id:36,title:"freeCodeCamp",             desc:"เรียน Web Dev และ Programming ฟรี 100% พร้อม Certification",                        url:"https://www.freecodecamp.org",     cat:"Coding", country:"INT", price:"free",     cert:true,  tags:["ฟรี","Coding"]},
  {id:37,title:"Codecademy",              desc:"เรียน Coding แบบ Interactive ผ่านเบราว์เซอร์ได้เลย",                                 url:"https://www.codecademy.com",       cat:"Coding", country:"INT", price:"freemium", cert:true,  tags:["Coding","Interactive"]},
  {id:38,title:"Duolingo",                 desc:"เรียนภาษาต่างประเทศได้ง่ายและสนุก มีระบบ Gamification",                             url:"https://www.duolingo.com",         cat:"ภาษา",  country:"INT", price:"free",     cert:false, tags:["ภาษา","ฟรี"]},
  {id:39,title:"Skillshare",               desc:"เรียน Creative Skills ออนไลน์กับชุมชนทั่วโลก",                                      url:"https://www.skillshare.com",       cat:"คอร์ส", country:"INT", price:"paid",     cert:false, tags:["Creative","Design"]},
];

const PRICE_LABEL = { free:"ฟรี", freemium:"Freemium", paid:"มีค่าใช้จ่าย" };
const PRICE_STYLE = {
  free:     { bg:"#f0fdf4", color:"#166534", border:"#bbf7d0" },
  freemium: { bg:"#fefce8", color:"#854d0e", border:"#fde68a" },
  paid:     { bg:"#fff7ed", color:"#9a3412", border:"#fed7aa" },
};
const CAT_COLORS = {
  MOOC:    { bg:"#eff6ff", color:"#1e40af", border:"#bfdbfe" },
  คอร์ส:  { bg:"#faf5ff", color:"#6b21a8", border:"#e9d5ff" },
  Coding:  { bg:"#f0fdf4", color:"#14532d", border:"#bbf7d0" },
  ภาษา:   { bg:"#fff1f2", color:"#9f1239", border:"#fecdd3" },
  วิดีโอ: { bg:"#fef3c7", color:"#92400e", border:"#fde68a" },
  หนังสือ:{ bg:"#f0f9ff", color:"#0c4a6e", border:"#bae6fd" },
  อื่นๆ:  { bg:"#f8fafc", color:"#475569", border:"#e2e8f0" },
};

const ADMIN_PW = "admin2026";
const BLANK_RES  = { title:"", desc:"", url:"", cat:"MOOC", country:"TH", price:"free", cert:false, tags:"" };
const BLANK_NEWS = { type:"new", label:"", title:"", source:"", url:"", desc:"", tag:"" };

function fmtViews(n) {
  if (n >= 1000000) return (n/1000000).toFixed(1)+"M";
  if (n >= 1000)    return (n/1000).toFixed(1)+"K";
  return String(n);
}
function genId() { return "n" + Date.now(); }

export default function App() {
  const [resources,   setResources]   = useState(DEFAULT_RESOURCES);
  const [news,        setNews]        = useState(DEFAULT_NEWS);
  const [search,      setSearch]      = useState("");
  const [tab,         setTab]         = useState("all");
  const [catFilter,   setCatFilter]   = useState(null);
  const [cntFilter,   setCntFilter]   = useState(null);
  const [favorites,   setFavorites]   = useState([]);
  const [page,        setPage]        = useState("home");
  const [nextId,      setNextId]      = useState(200);
  const [views,       setViews]       = useState(0);
  const [todayViews,  setTodayViews]  = useState(0);

  // modal states
  const [modal,       setModal]       = useState(null); // null | "pw" | "addRes" | "addNews" | "editNews" | "manageNews"
  const [pwTarget,    setPwTarget]    = useState(null); // which modal to open after auth
  const [adminPw,     setAdminPw]     = useState("");
  const [pwErr,       setPwErr]       = useState("");
  const [formRes,     setFormRes]     = useState(BLANK_RES);
  const [formNews,    setFormNews]    = useState(BLANK_NEWS);
  const [editNewsId,  setEditNewsId]  = useState(null);

  // ── Load persisted data ──────────────────────────────────────
  useEffect(() => {
    (async () => {
      const savedRes = await sget("lh:resources");  if (savedRes?.length) setResources(savedRes);
      const savedFav = await sget("lh:favorites");  if (savedFav) setFavorites(savedFav);
      const savedNid = await sget("lh:nextId");     if (savedNid) setNextId(savedNid);
      const savedNews= await sget("lh:news");       if (savedNews?.length) setNews(savedNews);

      const total    = (await sget("lh:views")) || 0;
      const newTotal = total + 1;
      setViews(newTotal);
      await sset("lh:views", newTotal);

      const today   = new Date().toISOString().slice(0,10);
      const dayData = (await sget("lh:dayviews")) || {};
      dayData[today] = (dayData[today]||0) + 1;
      setTodayViews(dayData[today]);
      await sset("lh:dayviews", dayData);
    })();
  }, []);

  useEffect(() => { sset("lh:resources", resources); }, [resources]);
  useEffect(() => { sset("lh:favorites", favorites); }, [favorites]);
  useEffect(() => { sset("lh:nextId",    nextId);    }, [nextId]);
  useEffect(() => { sset("lh:news",      news);      }, [news]);

  // ── Auth helper ──────────────────────────────────────────────
  function requireAdmin(targetModal) {
    setAdminPw(""); setPwErr(""); setPwTarget(targetModal); setModal("pw");
  }
  function submitPw() {
    if (adminPw === ADMIN_PW) { setModal(pwTarget); setPwTarget(null); }
    else setPwErr("รหัสผ่านไม่ถูกต้อง ลองอีกครั้ง");
  }
  function closeModal() { setModal(null); setAdminPw(""); setPwErr(""); setFormRes(BLANK_RES); setFormNews(BLANK_NEWS); setEditNewsId(null); }

  // ── Resource CRUD ────────────────────────────────────────────
  function addResource() {
    if (!formRes.title.trim()) return;
    const tags = formRes.tags.split(",").map(t=>t.trim()).filter(Boolean);
    setResources(r => [...r, { ...formRes, id:nextId, tags: tags.length ? tags : ["เพิ่มเอง"] }]);
    setNextId(n => n+1);
    closeModal();
  }
  function deleteResource(id) { setResources(r => r.filter(x=>x.id!==id)); }

  // ── News CRUD ────────────────────────────────────────────────
  function addNews() {
    if (!formNews.title.trim()) return;
    const tc = TYPE_COLORS[formNews.type] || TYPE_COLORS.tip;
    setNews(n => [...n, { ...formNews, id:genId(), ...tc }]);
    closeModal();
  }
  function startEditNews(item) {
    setFormNews({ type:item.type, label:item.label, title:item.title, source:item.source, url:item.url, desc:item.desc, tag:item.tag });
    setEditNewsId(item.id);
    setModal("editNews");
  }
  function saveEditNews() {
    const tc = TYPE_COLORS[formNews.type] || TYPE_COLORS.tip;
    setNews(n => n.map(x => x.id===editNewsId ? { ...x, ...formNews, ...tc } : x));
    closeModal();
  }
  function deleteNews(id) { setNews(n => n.filter(x=>x.id!==id)); }

  // ── Filtered list ────────────────────────────────────────────
  const cats = [...new Set(resources.map(r=>r.cat))];
  const filtered = resources.filter(r => {
    if (tab==="cert" && !r.cert) return false;
    if (tab==="fav"  && !favorites.includes(r.id)) return false;
    if (catFilter && r.cat!==catFilter) return false;
    if (cntFilter && r.country!==cntFilter) return false;
    const q = search.toLowerCase();
    if (q && ![r.title,r.desc,...r.tags].join(" ").toLowerCase().includes(q)) return false;
    return true;
  });

  const toggleFav = id => setFavorites(f => f.includes(id) ? f.filter(x=>x!==id) : [...f,id]);

  // ── Style helpers ─────────────────────────────────────────────
  const pill  = s => ({ fontSize:11, padding:"2px 8px", borderRadius:20, fontWeight:500, background:s.bg, color:s.color, border:`1px solid ${s.border}` });
  const card  = { background:"#fff", border:"1px solid #e2e8f0", borderRadius:12, padding:"16px" };
  const inp   = { width:"100%", boxSizing:"border-box", padding:"8px 12px", border:"1px solid #e2e8f0", borderRadius:8, fontSize:14, color:"#1e293b", fontFamily:"inherit", outline:"none" };
  const btnG  = { display:"flex", alignItems:"center", gap:6, padding:"8px 14px", border:"1px solid #e2e8f0", borderRadius:8, background:"#fff", fontSize:13, cursor:"pointer", color:"#475569" };
  const btnB  = { padding:"8px 18px", border:"none", borderRadius:8, background:"#2563eb", color:"#fff", fontSize:14, cursor:"pointer", fontFamily:"inherit", fontWeight:500 };
  const btnR  = { padding:"5px 10px", border:"none", borderRadius:6, background:"#fef2f2", color:"#dc2626", fontSize:12, cursor:"pointer", fontFamily:"inherit" };
  const chip  = (active, s={}) => ({ padding:"5px 12px", borderRadius:20, border:"1px solid", fontSize:12, cursor:"pointer", fontWeight:500, borderColor:active?s.border||"#93c5fd":"#e2e8f0", background:active?s.bg||"#eff6ff":"#fff", color:active?s.color||"#1e40af":"#64748b" });
  const label = { fontSize:13, color:"#64748b", display:"block", marginBottom:4 };

  // ── Password modal ────────────────────────────────────────────
  const PwModal = () => (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.45)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}
      onClick={e=>{if(e.target===e.currentTarget)closeModal();}}>
      <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:"28px",width:"100%",maxWidth:340,textAlign:"center"}}>
        <div style={{fontSize:36,marginBottom:10}}>🔐</div>
        <h3 style={{margin:"0 0 4px",fontSize:16,fontWeight:700,color:"#0f172a"}}>Admin เท่านั้น</h3>
        <p style={{margin:"0 0 18px",fontSize:13,color:"#64748b"}}>กรุณากรอกรหัสผ่าน</p>
        <input type="password" autoFocus style={{...inp, textAlign:"center", fontSize:18, letterSpacing:4, borderColor:pwErr?"#fca5a5":"#e2e8f0", marginBottom:8}}
          placeholder="••••••••" value={adminPw}
          onChange={e=>{setAdminPw(e.target.value);setPwErr("");}}
          onKeyDown={e=>e.key==="Enter"&&submitPw()} />
        {pwErr && <p style={{margin:"0 0 8px",fontSize:13,color:"#dc2626"}}>{pwErr}</p>}
        <div style={{display:"flex",gap:8,marginTop:4}}>
          <button style={{...btnG,flex:1,justifyContent:"center"}} onClick={closeModal}>ยกเลิก</button>
          <button style={{...btnB,flex:1}} onClick={submitPw}>เข้าสู่ระบบ</button>
        </div>
      </div>
    </div>
  );

  // ── Add/Edit News modal ───────────────────────────────────────
  const NewsForm = ({ isEdit }) => (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}
      onClick={e=>{if(e.target===e.currentTarget)closeModal();}}>
      <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:"24px",width:"100%",maxWidth:460,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <div>
            <h3 style={{margin:"0 0 2px",fontSize:16,fontWeight:700,color:"#0f172a"}}>{isEdit?"แก้ไขข่าว":"เพิ่มข่าว/อัปเดต"}</h3>
            <span style={{fontSize:11,color:"#166534",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:20,padding:"1px 8px"}}>🔐 Admin</span>
          </div>
          <button onClick={closeModal} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:"#94a3b8",lineHeight:1}}>×</button>
        </div>

        <div style={{marginBottom:12}}>
          <label style={label}>ประเภท</label>
          <div style={{display:"flex",gap:8}}>
            {[["new","✨ เปิดใหม่"],["trending","🔥 กำลังฮิต"],["tip","💡 แนะนำ"]].map(([v,l])=>(
              <button key={v} onClick={()=>setFormNews(f=>({...f,type:v}))}
                style={{flex:1,padding:"7px 4px",border:`1px solid ${formNews.type===v?"#93c5fd":"#e2e8f0"}`,borderRadius:8,background:formNews.type===v?"#eff6ff":"#fff",color:formNews.type===v?"#1e40af":"#64748b",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:formNews.type===v?600:400}}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {[["ป้ายกำกับ (เช่น เปิดใหม่ ม.ค. 2026)","label","text","เปิดใหม่ ม.ค. 2026"],
          ["ชื่อเรื่อง *","title","text","เช่น Python for Everyone"],
          ["แหล่งที่มา","source","text","เช่น Coursera, MUx"],
          ["URL","url","url","https://..."],
          ["แท็กหมวด","tag","text","เช่น AI, ฟรี, Coding"]].map(([lb,key,type,ph])=>(
          <div key={key} style={{marginBottom:12}}>
            <label style={label}>{lb}</label>
            <input type={type} style={inp} placeholder={ph} value={formNews[key]||""} onChange={e=>setFormNews(f=>({...f,[key]:e.target.value}))} />
          </div>
        ))}
        <div style={{marginBottom:16}}>
          <label style={label}>คำอธิบาย</label>
          <textarea style={{...inp,resize:"vertical",minHeight:72}} placeholder="รายละเอียด 1-2 ประโยค" value={formNews.desc||""} onChange={e=>setFormNews(f=>({...f,desc:e.target.value}))} />
        </div>
        <div style={{display:"flex",justifyContent:"flex-end",gap:8}}>
          <button style={btnG} onClick={closeModal}>ยกเลิก</button>
          <button style={btnB} onClick={isEdit ? saveEditNews : addNews}>{isEdit?"บันทึก":"เพิ่มข่าว"}</button>
        </div>
      </div>
    </div>
  );

  // ── Manage News modal ─────────────────────────────────────────
  const ManageNews = () => (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}
      onClick={e=>{if(e.target===e.currentTarget)closeModal();}}>
      <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:"24px",width:"100%",maxWidth:560,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <div>
            <h3 style={{margin:"0 0 2px",fontSize:16,fontWeight:700,color:"#0f172a"}}>จัดการข่าว / อัปเดต</h3>
            <span style={{fontSize:11,color:"#166534",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:20,padding:"1px 8px"}}>🔐 Admin</span>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button style={{...btnB,fontSize:12,padding:"6px 12px"}} onClick={()=>{closeModal();setTimeout(()=>requireAdmin("addNews"),100);}}>＋ เพิ่มข่าว</button>
            <button onClick={closeModal} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:"#94a3b8",lineHeight:1}}>×</button>
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {news.map(n => {
            const badge = TYPE_BADGE[n.type]||TYPE_BADGE.tip;
            return (
              <div key={n.id} style={{...card,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10}}>
                <div style={{minWidth:0,flex:1}}>
                  <div style={{display:"flex",gap:6,marginBottom:4,flexWrap:"wrap"}}>
                    <span style={{...pill(badge),fontSize:11}}>{badge.label}</span>
                    <span style={{fontSize:11,color:"#94a3b8"}}>{n.label}</span>
                  </div>
                  <div style={{fontWeight:600,fontSize:14,color:"#0f172a"}}>{n.title}</div>
                  <div style={{fontSize:12,color:"#94a3b8"}}>{n.source}</div>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0}}>
                  <button style={{...btnG,padding:"5px 10px",fontSize:12}} onClick={()=>{closeModal();setTimeout(()=>startEditNews(n),50);}}>✏️ แก้ไข</button>
                  <button style={btnR} onClick={()=>deleteNews(n.id)}>🗑️ ลบ</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ── Add Resource modal ────────────────────────────────────────
  const AddResource = () => (
    <div style={{position:"fixed",inset:0,background:"rgba(15,23,42,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}
      onClick={e=>{if(e.target===e.currentTarget)closeModal();}}>
      <div style={{background:"#fff",borderRadius:14,border:"1px solid #e2e8f0",padding:"24px",width:"100%",maxWidth:440,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <div>
            <h3 style={{margin:"0 0 2px",fontSize:16,fontWeight:700,color:"#0f172a"}}>เพิ่มแหล่งเรียนรู้ใหม่</h3>
            <span style={{fontSize:11,color:"#166534",background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:20,padding:"1px 8px"}}>🔐 Admin</span>
          </div>
          <button onClick={closeModal} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,color:"#94a3b8",lineHeight:1}}>×</button>
        </div>
        {[["ชื่อแหล่งเรียนรู้ *","title","text","เช่น Coursera, ThaiMOOC"],
          ["รายละเอียดสั้นๆ","desc","text","สอนอะไร มีอะไรพิเศษ"],
          ["URL เว็บไซต์","url","url","https://..."]].map(([lb,key,type,ph])=>(
          <div key={key} style={{marginBottom:12}}>
            <label style={label}>{lb}</label>
            <input type={type} style={inp} placeholder={ph} value={formRes[key]} onChange={e=>setFormRes(f=>({...f,[key]:e.target.value}))} />
          </div>
        ))}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <div><label style={label}>หมวดหมู่</label>
            <select style={{...inp}} value={formRes.cat} onChange={e=>setFormRes(f=>({...f,cat:e.target.value}))}>
              {["MOOC","คอร์ส","Coding","ภาษา","วิดีโอ","หนังสือ","อื่นๆ"].map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label style={label}>ประเทศ</label>
            <select style={{...inp}} value={formRes.country} onChange={e=>setFormRes(f=>({...f,country:e.target.value}))}>
              <option value="TH">ไทย</option><option value="INT">ต่างประเทศ</option>
            </select>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <div><label style={label}>ค่าใช้จ่าย</label>
            <select style={{...inp}} value={formRes.price} onChange={e=>setFormRes(f=>({...f,price:e.target.value}))}>
              <option value="free">ฟรี</option><option value="freemium">Freemium</option><option value="paid">มีค่าใช้จ่าย</option>
            </select>
          </div>
          <div style={{display:"flex",alignItems:"flex-end",paddingBottom:4}}>
            <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#475569",cursor:"pointer"}}>
              <input type="checkbox" checked={formRes.cert} onChange={e=>setFormRes(f=>({...f,cert:e.target.checked}))} style={{width:16,height:16}} />
              มีเกียรติบัตร 🏅
            </label>
          </div>
        </div>
        <div style={{marginBottom:18}}>
          <label style={label}>แท็ก (คั่นด้วยจุลภาค)</label>
          <input style={inp} placeholder="เช่น ฟรี, Tech, ออกแบบ" value={formRes.tags} onChange={e=>setFormRes(f=>({...f,tags:e.target.value}))} />
        </div>
        <div style={{display:"flex",justifyContent:"flex-end",gap:8}}>
          <button style={btnG} onClick={closeModal}>ยกเลิก</button>
          <button style={btnB} onClick={addResource}>เพิ่มแหล่งเรียนรู้</button>
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════════
  return (
    <div style={{fontFamily:"system-ui,'Noto Sans Thai',sans-serif",color:"#1e293b",background:"#f8fafc",minHeight:"100vh",paddingBottom:60}}>

      {/* ── HEADER ── */}
      <div style={{background:"#fff",borderBottom:"1px solid #e2e8f0",padding:"12px 20px"}}>
        <div style={{maxWidth:860,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10}}>
          <div>
            <div style={{fontWeight:700,fontSize:17,color:"#0f172a",lineHeight:1.2}}>📡 Learning Hub</div>
            <div style={{fontSize:11,color:"#94a3b8",letterSpacing:"0.04em",marginTop:1}}>Live and Learn &nbsp;·&nbsp; by KT.</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
            {/* Nav */}
            <div style={{display:"flex",gap:2}}>
              {[["home","🏠 หน้าแรก"],["browse","🔍 ค้นหา"]].map(([k,l])=>(
                <button key={k} onClick={()=>setPage(k)} style={{padding:"6px 14px",border:"none",borderRadius:8,background:page===k?"#eff6ff":"transparent",color:page===k?"#1d4ed8":"#64748b",fontSize:13,cursor:"pointer",fontWeight:page===k?600:400}}>{l}</button>
              ))}
            </div>
            {/* Views */}
            <div style={{display:"flex",alignItems:"center",gap:5,background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:20,padding:"4px 11px"}}>
              <span style={{fontSize:12}}>👁️</span>
              <span style={{fontSize:12,fontWeight:600,color:"#1e40af"}}>{fmtViews(views)}</span>
              <span style={{fontSize:11,color:"#94a3b8"}}>ผู้เข้าชม</span>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:5,background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:20,padding:"4px 11px"}}>
              <span style={{fontSize:10}}>🟢</span>
              <span style={{fontSize:12,fontWeight:600,color:"#166534"}}>{fmtViews(todayViews)}</span>
              <span style={{fontSize:11,color:"#4ade80"}}>วันนี้</span>
            </div>
            {/* Admin menu */}
            <div style={{display:"flex",gap:6}}>
              <button style={btnG} onClick={()=>requireAdmin("addRes")}>＋ เพิ่มแหล่งเรียนรู้</button>
              <button style={{...btnG,background:"#fffbeb",borderColor:"#fde68a",color:"#92400e"}} onClick={()=>requireAdmin("manageNews")}>📰 จัดการข่าว</button>
            </div>
          </div>
        </div>
      </div>

      <div style={{maxWidth:860,margin:"0 auto",padding:"0 16px"}}>

        {/* ════ HOME ════ */}
        {page==="home" && (
          <div>
            <div style={{padding:"22px 0 14px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:8}}>
              <div>
                <h2 style={{margin:"0 0 3px",fontSize:19,fontWeight:700,color:"#0f172a"}}>อัปเดตล่าสุด 2025–2026 🗓️</h2>
                <p style={{margin:0,fontSize:13,color:"#64748b"}}>คอร์สใหม่ · ทักษะที่ตลาดต้องการ · อัปเดตโดย Admin</p>
              </div>
              <button style={{...btnG,fontSize:12,padding:"5px 12px",borderColor:"#fde68a",background:"#fffbeb",color:"#92400e"}} onClick={()=>requireAdmin("manageNews")}>✏️ แก้ไขข่าว</button>
            </div>

            {/* News cards */}
            <div style={{marginTop:16,display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:12}}>
              {news.length===0 && (
                <div style={{gridColumn:"1/-1",textAlign:"center",padding:"32px 0",color:"#94a3b8"}}>
                  <p style={{fontSize:14}}>ยังไม่มีข่าวอัปเดต — Admin สามารถเพิ่มได้ผ่านปุ่ม "📰 จัดการข่าว"</p>
                </div>
              )}
              {news.map(n => {
                const badge = TYPE_BADGE[n.type]||TYPE_BADGE.tip;
                return (
                  <div key={n.id} style={{...card,borderLeft:`3px solid ${n.color||"#6366f1"}`,transition:"box-shadow 0.15s"}}
                    onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.07)"}
                    onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                      <span style={{...pill(badge),fontSize:11}}>{badge.label}</span>
                      <span style={{fontSize:11,color:"#94a3b8"}}>{n.label}</span>
                    </div>
                    <div style={{fontWeight:600,fontSize:14,color:"#0f172a",marginBottom:3,lineHeight:1.4}}>{n.title}</div>
                    <div style={{fontSize:11,color:"#94a3b8",marginBottom:8}}>{n.source}</div>
                    <p style={{margin:"0 0 12px",fontSize:13,color:"#475569",lineHeight:1.55}}>{n.desc}</p>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      {n.tag && <span style={{fontSize:11,padding:"2px 8px",borderRadius:20,fontWeight:500,background:n.bg||"#f8fafc",color:n.color||"#475569",border:`1px solid ${n.border||"#e2e8f0"}`}}>{n.tag}</span>}
                      <a href={n.url} target="_blank" rel="noopener noreferrer" style={{fontSize:13,color:"#2563eb",textDecoration:"none",marginLeft:"auto"}}>↗ ดูเพิ่มเติม</a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Trending skills */}
            <div style={{marginTop:26,marginBottom:12}}>
              <h3 style={{margin:"0 0 4px",fontSize:15,fontWeight:600,color:"#0f172a"}}>🔥 ทักษะที่ตลาดต้องการปี 2026</h3>
              <p style={{margin:"0 0 12px",fontSize:13,color:"#64748b"}}>กดเพื่อค้นหาคอร์สที่เกี่ยวข้อง</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                {["Generative AI","Python","Data Analysis","Project Management","Cybersecurity","Machine Learning","Excel","English for Career","Prompt Engineering","Leadership"].map(s=>(
                  <span key={s} onClick={()=>{setPage("browse");setSearch(s);}} style={{padding:"7px 14px",borderRadius:20,border:"1px solid #e2e8f0",background:"#fff",fontSize:13,color:"#334155",cursor:"pointer",fontWeight:500,transition:"all 0.15s"}}
                    onMouseEnter={e=>{e.target.style.background="#eff6ff";e.target.style.borderColor="#93c5fd";e.target.style.color="#1e40af"}}
                    onMouseLeave={e=>{e.target.style.background="#fff";e.target.style.borderColor="#e2e8f0";e.target.style.color="#334155"}}>{s}</span>
                ))}
              </div>
            </div>

            {/* Shortcuts */}
            <div style={{marginTop:14,display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))",gap:10}}>
              {[{label:"🇹🇭 MOOC ไทยฟรี",action:()=>{setPage("browse");setCntFilter("TH");setTab("cert");}},
                {label:"🌍 คอร์สสากล",  action:()=>{setPage("browse");setCntFilter("INT");}},
                {label:"🏅 มีเกียรติบัตร",action:()=>{setPage("browse");setTab("cert");}},
                {label:"💻 เรียน Coding", action:()=>{setPage("browse");setCatFilter("Coding");}},
              ].map(({label:lb,action})=>(
                <button key={lb} onClick={action} style={{...card,cursor:"pointer",textAlign:"left",fontSize:13,fontWeight:600,color:"#1e293b",fontFamily:"inherit",transition:"all 0.15s"}}
                  onMouseEnter={e=>{e.currentTarget.style.background="#f8fafc";e.currentTarget.style.borderColor="#cbd5e1"}}
                  onMouseLeave={e=>{e.currentTarget.style.background="#fff";e.currentTarget.style.borderColor="#e2e8f0"}}>{lb}</button>
              ))}
            </div>
            <div style={{marginTop:12,textAlign:"right"}}>
              <button onClick={()=>setPage("browse")} style={{fontSize:13,color:"#2563eb",background:"none",border:"none",cursor:"pointer",padding:0}}>
                ดูแหล่งเรียนรู้ทั้งหมด {resources.length} แหล่ง →
              </button>
            </div>
          </div>
        )}

        {/* ════ BROWSE ════ */}
        {page==="browse" && (
          <div>
            <div style={{paddingTop:20,marginBottom:12,position:"relative"}}>
              <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#94a3b8",pointerEvents:"none"}}>🔍</span>
              <input style={{width:"100%",boxSizing:"border-box",padding:"9px 12px 9px 36px",border:"1px solid #e2e8f0",borderRadius:10,background:"#fff",fontSize:14,color:"#1e293b",outline:"none"}}
                placeholder="ค้นหา เช่น มหิดล, Coding, ฟรี..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
              <button style={chip(!cntFilter)} onClick={()=>setCntFilter(null)}>ทุกประเทศ</button>
              <button style={chip(cntFilter==="TH", {bg:"#fff1f2",color:"#9f1239",border:"#fecdd3"})} onClick={()=>setCntFilter(v=>v==="TH"?null:"TH")}>🇹🇭 ไทย</button>
              <button style={chip(cntFilter==="INT",{bg:"#eff6ff",color:"#1e40af",border:"#bfdbfe"})} onClick={()=>setCntFilter(v=>v==="INT"?null:"INT")}>🌍 ต่างประเทศ</button>
              <span style={{width:1,height:20,background:"#e2e8f0",margin:"0 2px"}}></span>
              {cats.map(c=>(
                <button key={c} style={chip(catFilter===c, CAT_COLORS[c]||CAT_COLORS["อื่นๆ"])} onClick={()=>setCatFilter(v=>v===c?null:c)}>{c}</button>
              ))}
            </div>
            <div style={{display:"flex",gap:2,borderBottom:"1px solid #e2e8f0",marginBottom:16}}>
              {[["all","ทั้งหมด"],["cert","🏅 มีเกียรติบัตร"],["fav",`⭐ บันทึกไว้ (${favorites.length})`]].map(([k,l])=>(
                <button key={k} style={{padding:"9px 16px",border:"none",borderBottom:tab===k?"2px solid #3b82f6":"2px solid transparent",background:"none",fontSize:14,cursor:"pointer",color:tab===k?"#1d4ed8":"#64748b",fontWeight:tab===k?500:400}} onClick={()=>setTab(k)}>{l}</button>
              ))}
            </div>
            <p style={{fontSize:13,color:"#94a3b8",marginBottom:10}}>พบ {filtered.length} แหล่งเรียนรู้</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
              {filtered.length===0 && (
                <div style={{gridColumn:"1/-1",textAlign:"center",padding:"48px 0",color:"#94a3b8"}}>
                  <div style={{fontSize:36,marginBottom:8}}>🔭</div>
                  <p style={{fontSize:14}}>ไม่พบแหล่งเรียนรู้ที่ตรงกัน</p>
                </div>
              )}
              {filtered.map(r => {
                const isFav = favorites.includes(r.id);
                return (
                  <div key={r.id} style={{...card,transition:"box-shadow 0.15s"}}
                    onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.07)"}
                    onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                      <div style={{minWidth:0}}>
                        <div style={{fontWeight:600,fontSize:15,color:"#0f172a",marginBottom:5}}>{r.title}</div>
                        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                          <span style={pill(r.country==="TH"?{bg:"#fff1f2",color:"#9f1239",border:"#fecdd3"}:{bg:"#eff6ff",color:"#1e40af",border:"#bfdbfe"})}>{r.country==="TH"?"🇹🇭 ไทย":"🌍 สากล"}</span>
                          <span style={pill(CAT_COLORS[r.cat]||CAT_COLORS["อื่นๆ"])}>{r.cat}</span>
                          <span style={pill(PRICE_STYLE[r.price])}>{PRICE_LABEL[r.price]}</span>
                          {r.cert && <span style={pill({bg:"#f0fdf4",color:"#14532d",border:"#bbf7d0"})}>🏅 เกียรติบัตร</span>}
                        </div>
                      </div>
                      <button onClick={()=>toggleFav(r.id)} style={{background:"none",border:"none",cursor:"pointer",fontSize:18,padding:"2px 4px",opacity:isFav?1:0.3,transition:"opacity 0.15s",flexShrink:0}}>{isFav?"⭐":"☆"}</button>
                    </div>
                    <p style={{fontSize:13,color:"#475569",lineHeight:1.6,margin:"0 0 10px"}}>{r.desc}</p>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12}}>
                      {r.tags.map(t=>(
                        <button key={t} onClick={()=>setSearch(t)} style={{fontSize:11,padding:"3px 9px",borderRadius:20,border:"1px solid #e2e8f0",background:"#f8fafc",color:"#64748b",cursor:"pointer"}}>{t}</button>
                      ))}
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:12,borderTop:"1px solid #f1f5f9"}}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" style={{display:"flex",alignItems:"center",gap:5,fontSize:13,color:"#2563eb",textDecoration:"none"}}>↗ ไปที่เว็บไซต์</a>
                      <button onClick={()=>deleteResource(r.id)} style={{...btnR,fontSize:11,padding:"3px 8px"}}>🗑️</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ── */}
      {modal==="pw"          && <PwModal />}
      {modal==="addRes"      && <AddResource />}
      {modal==="addNews"     && <NewsForm isEdit={false} />}
      {modal==="editNews"    && <NewsForm isEdit={true}  />}
      {modal==="manageNews"  && <ManageNews />}
    </div>
  );
}
