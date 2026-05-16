import { useState, useEffect, useRef } from "react";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const BOARDS = [
  { id: "cbse",  name: "CBSE",  fullName: "Central Board of Secondary Education",    state: "National" },
  { id: "pseb",  name: "PSEB",  fullName: "Punjab School Education Board",           state: "Punjab" },
  { id: "icse",  name: "ICSE",  fullName: "Indian Certificate of Secondary Education",state: "National" },
  { id: "hpbose",name: "HPBOSE",fullName: "Himachal Pradesh Board of School Education",state: "Himachal Pradesh" },
  { id: "rbse",  name: "RBSE",  fullName: "Rajasthan Board of Secondary Education",  state: "Rajasthan" },
];

const EXAMS = [
  { id: "e1", name: "Class 10 Board Examination", board: "CBSE",   year: 2025, status: "DECLARED", count: 32100 },
  { id: "e2", name: "Class 12 Board Examination", board: "CBSE",   year: 2025, status: "DECLARED", count: 28500 },
  { id: "e3", name: "Matric (Class 10) Result",   board: "PSEB",   year: 2025, status: "DECLARED", count: 14200 },
  { id: "e4", name: "+2 (Class 12) Result",        board: "PSEB",   year: 2025, status: "DECLARED", count: 11900 },
  { id: "e5", name: "Class 10 Board Examination", board: "ICSE",   year: 2025, status: "PENDING",  count: 0 },
  { id: "e6", name: "Class 12 Board Examination", board: "HPBOSE", year: 2024, status: "DECLARED", count: 8700 },
];

const MOCK_RESULTS = [
  { id:"r1", rollNumber:"2310045", studentName:"Priya Sharma",    fatherName:"Rajesh Sharma",    school:"DAV Public School",          percentage:94.6, grade:"A1", status:"PASSED", subjects:{ English:{max:100,obt:96}, Math:{max:100,obt:99}, Science:{max:100,obt:95}, SST:{max:100,obt:91}, Hindi:{max:100,obt:92} }, exam:"CBSE Class 10 2025" },
  { id:"r2", rollNumber:"2310082", studentName:"Arjun Verma",     fatherName:"Suresh Verma",     school:"Kendriya Vidyalaya No.1",     percentage:87.4, grade:"A1", status:"PASSED", subjects:{ English:{max:100,obt:88}, Math:{max:100,obt:92}, Science:{max:100,obt:85}, SST:{max:100,obt:84}, Hindi:{max:100,obt:88} }, exam:"CBSE Class 10 2025" },
  { id:"r3", rollNumber:"2310116", studentName:"Sneha Patel",     fatherName:"Vikram Patel",     school:"Ryan International School",  percentage:91.2, grade:"A1", status:"PASSED", subjects:{ English:{max:100,obt:93}, Math:{max:100,obt:95}, Science:{max:100,obt:89}, SST:{max:100,obt:88}, Hindi:{max:100,obt:91} }, exam:"CBSE Class 10 2025" },
  { id:"r4", rollNumber:"2310201", studentName:"Rahul Gupta",     fatherName:"Amit Gupta",       school:"St. Xavier's School",        percentage:76.8, grade:"B1", status:"PASSED", subjects:{ English:{max:100,obt:78}, Math:{max:100,obt:82}, Science:{max:100,obt:74}, SST:{max:100,obt:73}, Hindi:{max:100,obt:77} }, exam:"CBSE Class 10 2025" },
  { id:"r5", rollNumber:"2310344", studentName:"Ananya Singh",    fatherName:"Deepak Singh",     school:"Modern School",              percentage:98.2, grade:"A1", status:"PASSED", subjects:{ English:{max:100,obt:99}, Math:{max:100,obt:100},Science:{max:100,obt:97}, SST:{max:100,obt:98}, Hindi:{max:100,obt:97} }, exam:"CBSE Class 10 2025" },
];

const NOTIFICATIONS = [
  { id:"n1", title:"CBSE Class 10 Results 2025 Declared",       time:"2 hours ago",  type:"success", link:"#" },
  { id:"n2", title:"PSEB Matric Result Date Announced",          time:"5 hours ago",  type:"info",    link:"#" },
  { id:"n3", title:"ICSE Class 10 Results Expected Next Week",   time:"1 day ago",    type:"warning", link:"#" },
  { id:"n4", title:"CBSE Re-evaluation Window Now Open",         time:"2 days ago",   type:"info",    link:"#" },
  { id:"n5", title:"HPBOSE Compartment Exam Schedule Released",  time:"3 days ago",   type:"info",    link:"#" },
];

const PRESS_RELEASES = [
  { id:"p1", title:"CBSE Announces 94.2% Pass Rate for Class 10 in 2025", date:"May 15, 2025", source:"CBSE Official", featured:true },
  { id:"p2", title:"PSEB to Introduce Digital Marksheets from 2025 Session", date:"May 12, 2025", source:"PSEB", featured:false },
  { id:"p3", title:"New Grading System to Be Implemented Across All Boards from 2026", date:"May 10, 2025", source:"MHRD", featured:false },
];

// ─── Hooks ────────────────────────────────────────────────────────────────────
function useCountUp(target, duration = 1500, trigger = true) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setVal(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, trigger]);
  return val;
}

// ─── UI Components ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    DECLARED: { bg: "#0d9373", label: "Declared" },
    PENDING:  { bg: "#d97706", label: "Pending" },
    WITHHELD: { bg: "#dc2626", label: "Withheld" },
    PASSED:   { bg: "#0d9373", label: "Pass" },
    FAILED:   { bg: "#dc2626", label: "Fail" },
  };
  const s = map[status] || { bg: "#6b7280", label: status };
  return (
    <span style={{
      background: s.bg + "22", color: s.bg, border: `1px solid ${s.bg}44`,
      padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700,
      letterSpacing: "0.05em", textTransform: "uppercase", fontFamily: "inherit",
    }}>{s.label}</span>
  );
}

function NotifBadge({ type }) {
  const map = { success:"#0d9373", info:"#2563eb", warning:"#d97706", error:"#dc2626" };
  const c = map[type] || "#6b7280";
  return <span style={{ width:8, height:8, borderRadius:"50%", background:c, display:"inline-block", marginRight:8, flexShrink:0, marginTop:6 }} />;
}

function Spinner() {
  return (
    <div style={{ display:"flex", justifyContent:"center", padding:"48px 0" }}>
      <div style={{
        width:36, height:36, border:"3px solid #e2e8f0",
        borderTopColor:"#0d9373", borderRadius:"50%",
        animation:"spin 0.7s linear infinite",
      }} />
    </div>
  );
}

// ─── Pages ────────────────────────────────────────────────────────────────────

function HomePage({ onNav }) {
  const [heroVisible, setHeroVisible] = useState(false);
  const statsRef = useRef(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const count1 = useCountUp(2400000, 1800, statsVisible);
  const count2 = useCountUp(340, 1600, statsVisible);
  const count3 = useCountUp(15, 1400, statsVisible);
  const count4 = useCountUp(98, 1200, statsVisible);

  useEffect(() => {
    setTimeout(() => setHeroVisible(true), 80);
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  const [searchExam, setSearchExam] = useState("");
  const [searchYear, setSearchYear] = useState("2025");
  const [searchRoll, setSearchRoll] = useState("");
  const [searchName, setSearchName] = useState("");

  function handleSearch(e) {
    e.preventDefault();
    onNav("results", { exam: searchExam, year: searchYear, roll: searchRoll, name: searchName });
  }

  return (
    <div>
      {/* ── Hero ── */}
      <div style={{
        background: "linear-gradient(135deg, #0a1628 0%, #0d2547 40%, #0a3d2e 100%)",
        padding: "80px 0 100px", position: "relative", overflow: "hidden",
      }}>
        {/* Geometric bg decorations */}
        <div style={{ position:"absolute", inset:0, pointerEvents:"none" }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{
              position:"absolute",
              width: 200 + i * 80, height: 200 + i * 80,
              border: "1px solid rgba(13,147,115,0.08)",
              borderRadius: "50%",
              top: "50%", left: "50%",
              transform: `translate(-50%,-50%)`,
              animation: `pulse ${4 + i}s ease-in-out infinite alternate`,
            }} />
          ))}
          <div style={{ position:"absolute", top:"-20%", right:"-10%", width:500, height:500, background:"radial-gradient(circle, rgba(13,147,115,0.12) 0%, transparent 70%)", borderRadius:"50%" }} />
          <div style={{ position:"absolute", bottom:"-20%", left:"-5%",  width:400, height:400, background:"radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)", borderRadius:"50%" }} />
        </div>

        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px", position:"relative" }}>
          <div style={{
            opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 0.7s ease, transform 0.7s ease",
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
              <div style={{ width:32, height:2, background:"#0d9373" }} />
              <span style={{ color:"#0d9373", fontFamily:"'Space Mono', monospace", fontSize:12, letterSpacing:"0.15em", textTransform:"uppercase" }}>India's Most Trusted Result Portal</span>
            </div>
            <h1 style={{
              color:"#fff", fontFamily:"'Playfair Display', serif",
              fontSize: "clamp(36px, 6vw, 64px)", fontWeight:900, lineHeight:1.1,
              marginBottom:20, maxWidth:700,
            }}>
              Your Academic<br />
              <span style={{ color:"#0d9373" }}>Results</span>, Instantly.
            </h1>
            <p style={{ color:"rgba(255,255,255,0.6)", fontSize:18, maxWidth:520, lineHeight:1.7, marginBottom:40, fontFamily:"'Lora', serif" }}>
              Check results from CBSE, PSEB, ICSE, and 20+ boards across India. Real-time notifications. Zero clutter.
            </p>
          </div>

          {/* Search Card */}
          <div style={{
            background:"rgba(255,255,255,0.04)", backdropFilter:"blur(20px)",
            border:"1px solid rgba(255,255,255,0.1)", borderRadius:20,
            padding: "32px 36px", maxWidth:760,
            opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s",
          }}>
            <p style={{ color:"rgba(255,255,255,0.5)", fontSize:12, letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:20, fontFamily:"'Space Mono', monospace" }}>Quick Result Lookup</p>
            <form onSubmit={handleSearch}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                <select
                  value={searchExam} onChange={e => setSearchExam(e.target.value)}
                  style={{ ...inputStyle, gridColumn:"1/-1" }}
                >
                  <option value="">Select Exam / Board</option>
                  {EXAMS.map(ex => <option key={ex.id} value={ex.id}>{ex.board} — {ex.name} ({ex.year})</option>)}
                </select>
                <input placeholder="Roll Number" value={searchRoll} onChange={e => setSearchRoll(e.target.value)} style={inputStyle} />
                <input placeholder="Student Name (optional)" value={searchName} onChange={e => setSearchName(e.target.value)} style={inputStyle} />
              </div>
              <button type="submit" style={{
                background:"linear-gradient(135deg, #0d9373, #059669)",
                color:"#fff", border:"none", borderRadius:12, padding:"14px 32px",
                fontSize:15, fontWeight:700, cursor:"pointer", width:"100%",
                fontFamily:"'Space Mono', monospace", letterSpacing:"0.05em",
                transition:"transform 0.15s, box-shadow 0.15s",
                boxShadow:"0 4px 24px rgba(13,147,115,0.3)",
              }}
                onMouseEnter={e => { e.target.style.transform="translateY(-2px)"; e.target.style.boxShadow="0 8px 32px rgba(13,147,115,0.45)"; }}
                onMouseLeave={e => { e.target.style.transform=""; e.target.style.boxShadow="0 4px 24px rgba(13,147,115,0.3)"; }}
              >
                Search Results →
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div ref={statsRef} style={{ background:"#0d9373", padding:"40px 0" }}>
        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px", display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:24 }}>
          {[
            { val: count1.toLocaleString(), label:"Results Published" },
            { val: count2+"+", label:"Exams Covered" },
            { val: count3+" Yrs", label:"of Result Data" },
            { val: count4+"%", label:"Uptime SLA" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign:"center" }}>
              <div style={{ color:"#fff", fontSize:"clamp(28px,4vw,42px)", fontWeight:900, fontFamily:"'Playfair Display', serif", letterSpacing:"-0.02em" }}>{s.val}</div>
              <div style={{ color:"rgba(255,255,255,0.75)", fontSize:13, marginTop:4, fontFamily:"'Space Mono', monospace", textTransform:"uppercase", letterSpacing:"0.08em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Recent Results + Notifications ── */}
      <div style={{ background:"#f8fafc", padding:"64px 0" }}>
        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px", display:"grid", gridTemplateColumns:"1fr 380px", gap:40 }}>
          {/* Recent Exams */}
          <div>
            <SectionHeader title="Latest Results" action={{ label:"View All", onClick:()=>onNav("results") }} />
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {EXAMS.filter(e=>e.status==="DECLARED").slice(0,4).map((ex, i) => (
                <div key={ex.id} onClick={() => onNav("results", { exam:ex.id })} style={{
                  background:"#fff", borderRadius:14, padding:"20px 24px",
                  border:"1px solid #e2e8f0", cursor:"pointer",
                  display:"flex", alignItems:"center", justifyContent:"space-between",
                  transition:"transform 0.15s, box-shadow 0.15s",
                  animation:`fadeSlideIn 0.4s ease ${i*0.07}s both`,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,0.08)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
                >
                  <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                    <div style={{ width:44, height:44, background:"#ecfdf5", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, color:"#0d9373" }}>{ex.board}</div>
                    <div>
                      <div style={{ fontWeight:700, color:"#0f172a", fontSize:15, marginBottom:3 }}>{ex.name}</div>
                      <div style={{ color:"#64748b", fontSize:12, fontFamily:"'Space Mono',monospace" }}>{ex.year} · {ex.count.toLocaleString()} results</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <StatusBadge status={ex.status} />
                    <span style={{ color:"#0d9373", fontSize:18 }}>›</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications Sidebar */}
          <div>
            <SectionHeader title="Latest Notifications" />
            <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", overflow:"hidden" }}>
              {NOTIFICATIONS.map((n, i) => (
                <div key={n.id} style={{
                  padding:"14px 18px", borderBottom: i < NOTIFICATIONS.length-1 ? "1px solid #f1f5f9" : "none",
                  display:"flex", alignItems:"flex-start", gap:4, cursor:"pointer",
                  transition:"background 0.15s",
                }}
                  onMouseEnter={e => e.currentTarget.style.background="#f8fafc"}
                  onMouseLeave={e => e.currentTarget.style.background=""}
                >
                  <NotifBadge type={n.type} />
                  <div>
                    <div style={{ fontSize:13, color:"#0f172a", fontWeight:600, lineHeight:1.4 }}>{n.title}</div>
                    <div style={{ fontSize:11, color:"#94a3b8", marginTop:3, fontFamily:"'Space Mono',monospace" }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop:20 }}>
              <SectionHeader title="Press Releases" />
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {PRESS_RELEASES.map(pr => (
                  <div key={pr.id} style={{
                    background:"#fff", borderRadius:12, padding:"14px 18px",
                    border:"1px solid #e2e8f0", cursor:"pointer",
                    transition:"box-shadow 0.15s",
                  }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.06)"}
                    onMouseLeave={e => e.currentTarget.style.boxShadow=""}
                  >
                    {pr.featured && <span style={{ fontSize:10, fontWeight:700, color:"#0d9373", fontFamily:"'Space Mono',monospace", letterSpacing:"0.1em", textTransform:"uppercase" }}>Featured · </span>}
                    <span style={{ fontSize:13, color:"#0f172a", fontWeight:600 }}>{pr.title}</span>
                    <div style={{ fontSize:11, color:"#94a3b8", marginTop:4 }}>{pr.date} · {pr.source}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Boards Grid ── */}
      <div style={{ background:"#fff", padding:"64px 0" }}>
        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px" }}>
          <SectionHeader title="Browse by Board" action={{ label:"All Boards", onClick:()=>onNav("boards") }} />
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:16 }}>
            {BOARDS.map((b, i) => (
              <div key={b.id} onClick={() => onNav("results", { board: b.id })} style={{
                background:"#f8fafc", border:"1px solid #e2e8f0", borderRadius:14,
                padding:"24px 20px", cursor:"pointer", textAlign:"center",
                transition:"all 0.2s",
                animation:`fadeSlideIn 0.4s ease ${i*0.05}s both`,
              }}
                onMouseEnter={e => { e.currentTarget.style.background="#ecfdf5"; e.currentTarget.style.borderColor="#0d9373"; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background=""; e.currentTarget.style.borderColor=""; e.currentTarget.style.transform=""; }}
              >
                <div style={{ width:48, height:48, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, color:"#fff" }}>{b.name}</div>
                <div style={{ fontWeight:700, color:"#0f172a", fontSize:14, marginBottom:4 }}>{b.name}</div>
                <div style={{ color:"#64748b", fontSize:11 }}>{b.state}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultsPage({ params = {}, onNav }) {
  const [filters, setFilters] = useState({ exam: params.exam || "", board: params.board || "", year: "2025", roll: params.roll || "", name: params.name || "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);

  function doSearch() {
    if (!filters.exam && !filters.roll && !filters.name) return;
    setLoading(true);
    setSearched(true);
    setSelected(null);
    setTimeout(() => {
      let res = [...MOCK_RESULTS];
      if (filters.roll) res = res.filter(r => r.rollNumber.includes(filters.roll));
      if (filters.name) res = res.filter(r => r.studentName.toLowerCase().includes(filters.name.toLowerCase()));
      setResults(res);
      setLoading(false);
    }, 800);
  }

  useEffect(() => { if (params.roll || params.name || params.exam) doSearch(); }, []);

  if (selected) return <ResultDetail result={selected} onBack={() => setSelected(null)} />;

  return (
    <div style={{ maxWidth:1140, margin:"0 auto", padding:"48px 24px" }}>
      <button onClick={() => onNav("home")} style={{ ...backBtnStyle, marginBottom:24 }}>← Back to Home</button>
      <h1 style={{ ...h1, marginBottom:8 }}>Result Lookup</h1>
      <p style={{ color:"#64748b", marginBottom:32, fontFamily:"'Lora',serif" }}>Search by roll number, name, or select an exam to view results.</p>

      {/* Filters */}
      <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", padding:"28px 32px", marginBottom:32 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14, marginBottom:18 }}>
          <select value={filters.exam} onChange={e => setFilters(f=>({...f,exam:e.target.value}))} style={inputStyleLight}>
            <option value="">All Exams</option>
            {EXAMS.map(ex => <option key={ex.id} value={ex.id}>{ex.board} {ex.name} {ex.year}</option>)}
          </select>
          <select value={filters.board} onChange={e => setFilters(f=>({...f,board:e.target.value}))} style={inputStyleLight}>
            <option value="">All Boards</option>
            {BOARDS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={filters.year} onChange={e => setFilters(f=>({...f,year:e.target.value}))} style={inputStyleLight}>
            {[2025,2024,2023,2022].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <input placeholder="Roll Number" value={filters.roll} onChange={e => setFilters(f=>({...f,roll:e.target.value}))} style={inputStyleLight} />
          <input placeholder="Student Name" value={filters.name} onChange={e => setFilters(f=>({...f,name:e.target.value}))} style={inputStyleLight} />
        </div>
        <button onClick={doSearch} style={primaryBtnStyle}>Search Results</button>
      </div>

      {/* Results */}
      {loading && <Spinner />}
      {!loading && searched && results.length === 0 && (
        <div style={{ textAlign:"center", padding:"60px 0", color:"#64748b" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🔍</div>
          <div style={{ fontSize:18, fontWeight:600, color:"#0f172a", marginBottom:8 }}>No results found</div>
          <div>Try adjusting your search criteria</div>
        </div>
      )}
      {!loading && results.length > 0 && (
        <>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
            <span style={{ color:"#64748b", fontSize:14 }}>{results.length} result{results.length !== 1 ? "s" : ""} found</span>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {results.map((r, i) => (
              <div key={r.id} onClick={() => setSelected(r)} style={{
                background:"#fff", borderRadius:14, border:"1px solid #e2e8f0",
                padding:"20px 24px", cursor:"pointer",
                display:"grid", gridTemplateColumns:"1fr auto",
                alignItems:"center", gap:16,
                transition:"all 0.15s",
                animation:`fadeSlideIn 0.35s ease ${i*0.07}s both`,
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="#0d9373"; e.currentTarget.style.boxShadow="0 4px 20px rgba(13,147,115,0.1)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor=""; e.currentTarget.style.boxShadow=""; }}
              >
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                    <span style={{ fontWeight:800, color:"#0f172a", fontSize:17 }}>{r.studentName}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div style={{ display:"flex", gap:20, color:"#64748b", fontSize:13, fontFamily:"'Space Mono',monospace" }}>
                    <span>Roll: {r.rollNumber}</span>
                    <span>·</span>
                    <span>{r.exam}</span>
                  </div>
                  <div style={{ fontSize:12, color:"#94a3b8", marginTop:4 }}>{r.school}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:28, fontWeight:900, color:"#0d9373", fontFamily:"'Playfair Display',serif" }}>{r.percentage}%</div>
                  <div style={{ fontSize:13, color:"#64748b" }}>Grade {r.grade}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ResultDetail({ result, onBack }) {
  const subjects = Object.entries(result.subjects);
  const total = subjects.reduce((s,[,v]) => s + v.obt, 0);
  const max   = subjects.reduce((s,[,v]) => s + v.max, 0);

  return (
    <div style={{ maxWidth:860, margin:"0 auto", padding:"48px 24px" }}>
      <button onClick={onBack} style={{ ...backBtnStyle, marginBottom:28 }}>← Back to Search</button>

      {/* Header card */}
      <div style={{
        background:"linear-gradient(135deg,#0a1628,#0d2547,#0a3d2e)",
        borderRadius:20, padding:"36px 40px", marginBottom:24, position:"relative", overflow:"hidden",
      }}>
        <div style={{ position:"absolute", top:-40, right:-40, width:200, height:200, background:"rgba(13,147,115,0.15)", borderRadius:"50%" }} />
        <div style={{ position:"relative" }}>
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:20 }}>
            <div>
              <h2 style={{ color:"#fff", fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, marginBottom:6 }}>{result.studentName}</h2>
              <div style={{ color:"rgba(255,255,255,0.6)", fontFamily:"'Space Mono',monospace", fontSize:12, lineHeight:1.8 }}>
                <div>Father: {result.fatherName}</div>
                <div>Roll Number: {result.rollNumber}</div>
                <div>School: {result.school}</div>
                <div>Exam: {result.exam}</div>
              </div>
            </div>
            <div style={{ textAlign:"center", background:"rgba(255,255,255,0.06)", borderRadius:16, padding:"20px 28px", border:"1px solid rgba(255,255,255,0.1)" }}>
              <div style={{ color:"#0d9373", fontSize:48, fontWeight:900, fontFamily:"'Playfair Display',serif", lineHeight:1 }}>{result.percentage}%</div>
              <div style={{ color:"rgba(255,255,255,0.6)", fontSize:12, marginTop:4, fontFamily:"'Space Mono',monospace" }}>PERCENTAGE</div>
              <div style={{ marginTop:12 }}><StatusBadge status={result.status} /></div>
            </div>
          </div>
          <div style={{ display:"flex", gap:16, marginTop:20, flexWrap:"wrap" }}>
            <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:10, padding:"10px 18px", border:"1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, fontFamily:"'Space Mono',monospace", textTransform:"uppercase" }}>Total Marks</div>
              <div style={{ color:"#fff", fontWeight:700, fontSize:18 }}>{total} / {max}</div>
            </div>
            <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:10, padding:"10px 18px", border:"1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:10, fontFamily:"'Space Mono',monospace", textTransform:"uppercase" }}>Grade</div>
              <div style={{ color:"#fff", fontWeight:700, fontSize:18 }}>{result.grade}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise marks */}
      <div style={{ background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", padding:"28px 32px", marginBottom:20 }}>
        <h3 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", fontSize:20, marginBottom:20 }}>Subject-wise Marks</h3>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {subjects.map(([subj, marks], i) => {
            const pct = Math.round((marks.obt / marks.max) * 100);
            const clr = pct >= 90 ? "#0d9373" : pct >= 75 ? "#2563eb" : pct >= 60 ? "#d97706" : "#dc2626";
            return (
              <div key={subj} style={{ animation:`fadeSlideIn 0.35s ease ${i*0.06}s both` }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <span style={{ fontWeight:600, color:"#0f172a", fontSize:14 }}>{subj}</span>
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:13, color:"#0f172a" }}>{marks.obt} / {marks.max} <span style={{ color:clr, fontWeight:700 }}>({pct}%)</span></span>
                </div>
                <div style={{ background:"#f1f5f9", borderRadius:99, height:8, overflow:"hidden" }}>
                  <div style={{ width:`${pct}%`, height:"100%", background:`linear-gradient(90deg,${clr},${clr}99)`, borderRadius:99, transition:"width 0.8s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display:"flex", gap:12 }}>
        <button style={primaryBtnStyle}>Download Marksheet (PDF)</button>
        <button style={{ ...primaryBtnStyle, background:"#f1f5f9", color:"#0f172a" }}>Share Result</button>
      </div>
    </div>
  );
}

function AdminPage() {
  const [tab, setTab] = useState("dashboard");
  const stats = { totalExams:42, totalResults:240000, totalUsers:18500, pendingExams:5 };

  return (
    <div style={{ maxWidth:1140, margin:"0 auto", padding:"48px 24px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:32 }}>
        <div style={{ width:36, height:36, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>⚙️</div>
        <div>
          <h1 style={{ ...h1, marginBottom:0 }}>Admin Panel</h1>
          <p style={{ color:"#64748b", fontSize:13, fontFamily:"'Space Mono',monospace" }}>MyResult Control Center</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, background:"#f1f5f9", borderRadius:12, padding:4, marginBottom:28, width:"fit-content" }}>
        {["dashboard","exams","results","notifications"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"8px 20px", borderRadius:9, border:"none", cursor:"pointer",
            background: tab===t ? "#fff" : "transparent",
            color: tab===t ? "#0d9373" : "#64748b",
            fontWeight: tab===t ? 700 : 500,
            fontFamily:"'Space Mono',monospace", fontSize:12, textTransform:"capitalize",
            boxShadow: tab===t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
            transition:"all 0.15s",
          }}>{t}</button>
        ))}
      </div>

      {tab === "dashboard" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:32 }}>
            {[
              { label:"Total Exams",   value:stats.totalExams,                   icon:"📋", clr:"#2563eb" },
              { label:"Results Live",  value:stats.totalResults.toLocaleString(), icon:"✅", clr:"#0d9373" },
              { label:"Users",         value:stats.totalUsers.toLocaleString(),   icon:"👥", clr:"#7c3aed" },
              { label:"Pending Exams", value:stats.pendingExams,                  icon:"⏳", clr:"#d97706" },
            ].map((s, i) => (
              <div key={i} style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", padding:"22px 24px" }}>
                <div style={{ fontSize:24, marginBottom:8 }}>{s.icon}</div>
                <div style={{ fontSize:28, fontWeight:900, color:s.clr, fontFamily:"'Playfair Display',serif" }}>{s.value}</div>
                <div style={{ fontSize:13, color:"#64748b", marginTop:4 }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", padding:"24px 28px" }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", marginBottom:16, fontSize:18 }}>Recent Activity</h3>
            {[
              { action:"CBSE Class 10 results published",       time:"2h ago", type:"success" },
              { action:"Bulk import: 14,200 PSEB results",      time:"5h ago", type:"info" },
              { action:"Global notification sent to all users", time:"1d ago", type:"info" },
              { action:"New exam created: ICSE Class 12 2025",  time:"2d ago", type:"info" },
            ].map((a, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom: i < 3 ? "1px solid #f1f5f9" : "none" }}>
                <NotifBadge type={a.type} />
                <span style={{ fontSize:14, color:"#0f172a", flex:1 }}>{a.action}</span>
                <span style={{ fontSize:12, color:"#94a3b8", fontFamily:"'Space Mono',monospace" }}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "exams" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <span style={{ color:"#64748b", fontSize:14 }}>{EXAMS.length} exams</span>
            <button style={primaryBtnStyle}>+ New Exam</button>
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:"#f8fafc" }}>
                  {["Exam Name","Board","Year","Status","Results","Actions"].map(h => (
                    <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#64748b", fontFamily:"'Space Mono',monospace", textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXAMS.map((ex, i) => (
                  <tr key={ex.id} style={{ borderTop:"1px solid #f1f5f9" }}>
                    <td style={{ padding:"14px 16px", fontWeight:600, color:"#0f172a", fontSize:14 }}>{ex.name}</td>
                    <td style={{ padding:"14px 16px", color:"#64748b", fontSize:13, fontFamily:"'Space Mono',monospace" }}>{ex.board}</td>
                    <td style={{ padding:"14px 16px", color:"#64748b", fontSize:13 }}>{ex.year}</td>
                    <td style={{ padding:"14px 16px" }}><StatusBadge status={ex.status} /></td>
                    <td style={{ padding:"14px 16px", color:"#64748b", fontSize:13 }}>{ex.count.toLocaleString()}</td>
                    <td style={{ padding:"14px 16px" }}>
                      <div style={{ display:"flex", gap:8 }}>
                        <button style={{ ...smallBtnStyle, background:"#ecfdf5", color:"#0d9373" }}>Edit</button>
                        <button style={{ ...smallBtnStyle, background:"#fef2f2", color:"#dc2626" }}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "results" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <span style={{ color:"#64748b", fontSize:14 }}>Manage and publish results</span>
            <div style={{ display:"flex", gap:10 }}>
              <button style={{ ...primaryBtnStyle, background:"#f1f5f9", color:"#0f172a" }}>📥 Import CSV</button>
              <button style={primaryBtnStyle}>+ Add Result</button>
            </div>
          </div>
          <div style={{ background:"#ecfdf5", border:"1px solid #6ee7b7", borderRadius:12, padding:"16px 20px", marginBottom:24 }}>
            <strong style={{ color:"#065f46" }}>CSV Import Format:</strong>
            <code style={{ display:"block", marginTop:8, fontSize:12, color:"#064e3b", fontFamily:"'Space Mono',monospace", background:"rgba(0,0,0,0.05)", padding:8, borderRadius:6 }}>
              examId, rollNumber, studentName, fatherName, school, marks (JSON), totalMarks, maxMarks, percentage, grade, status
            </code>
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:"#f8fafc" }}>
                  {["Roll No","Name","Exam","Percentage","Grade","Status"].map(h => (
                    <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"#64748b", fontFamily:"'Space Mono',monospace", textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_RESULTS.map((r, i) => (
                  <tr key={r.id} style={{ borderTop:"1px solid #f1f5f9" }}>
                    <td style={{ padding:"12px 16px", fontFamily:"'Space Mono',monospace", fontSize:13 }}>{r.rollNumber}</td>
                    <td style={{ padding:"12px 16px", fontWeight:600, color:"#0f172a" }}>{r.studentName}</td>
                    <td style={{ padding:"12px 16px", color:"#64748b", fontSize:13 }}>{r.exam}</td>
                    <td style={{ padding:"12px 16px", color:"#0d9373", fontWeight:700 }}>{r.percentage}%</td>
                    <td style={{ padding:"12px 16px", color:"#64748b", fontSize:13 }}>{r.grade}</td>
                    <td style={{ padding:"12px 16px" }}><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <span style={{ color:"#64748b", fontSize:14 }}>Send announcements and alerts</span>
            <button style={primaryBtnStyle}>+ New Notification</button>
          </div>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", padding:"28px 32px", marginBottom:20 }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", marginBottom:20, fontSize:17 }}>Compose Notification</h3>
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <input placeholder="Notification Title" style={inputStyleLight} />
              <textarea placeholder="Message content..." rows={3} style={{ ...inputStyleLight, resize:"vertical" }} />
              <input placeholder="Link (optional)" style={inputStyleLight} />
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <label style={{ display:"flex", alignItems:"center", gap:8, fontSize:14, color:"#0f172a", cursor:"pointer" }}>
                  <input type="checkbox" /> Broadcast to all users
                </label>
                <select style={{ ...inputStyleLight, flex:1 }}>
                  <option>Type: Info</option>
                  <option>Type: Success</option>
                  <option>Type: Warning</option>
                  <option>Type: Alert</option>
                </select>
              </div>
              <button style={primaryBtnStyle}>Send Notification</button>
            </div>
          </div>
          <h3 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", marginBottom:14, fontSize:17 }}>Recent Notifications</h3>
          <div style={{ background:"#fff", borderRadius:14, border:"1px solid #e2e8f0", overflow:"hidden" }}>
            {NOTIFICATIONS.map((n, i) => (
              <div key={n.id} style={{ padding:"14px 20px", borderBottom: i < NOTIFICATIONS.length-1 ? "1px solid #f1f5f9" : "none", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <NotifBadge type={n.type} />
                  <span style={{ fontSize:14, fontWeight:600, color:"#0f172a" }}>{n.title}</span>
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ fontSize:12, color:"#94a3b8", fontFamily:"'Space Mono',monospace" }}>{n.time}</span>
                  <button style={{ ...smallBtnStyle, background:"#fef2f2", color:"#dc2626" }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AuthPage({ mode, onNav, onLogin }) {
  const [form, setForm] = useState({ email:"", password:"", name:"" });
  const [loading, setLoading] = useState(false);

  function handleSubmit() {
    setLoading(true);
    setTimeout(() => {
      onLogin({ name: form.name || "Student", email: form.email, role:"STUDENT" });
      onNav("home");
    }, 900);
  }

  return (
    <div style={{ minHeight:"80vh", display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ background:"#fff", borderRadius:20, border:"1px solid #e2e8f0", padding:"48px 40px", width:"100%", maxWidth:420, boxShadow:"0 8px 48px rgba(0,0,0,0.06)" }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:52, height:52, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, margin:"0 auto 16px" }}>🎓</div>
          <h2 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", fontSize:24, marginBottom:6 }}>{mode==="login" ? "Welcome Back" : "Create Account"}</h2>
          <p style={{ color:"#64748b", fontSize:14 }}>{mode==="login" ? "Sign in to your MyResult account" : "Track your results in one place"}</p>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {mode==="register" && <input placeholder="Full Name" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} style={inputStyleLight} />}
          <input type="email" placeholder="Email Address" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} style={inputStyleLight} />
          <input type="password" placeholder="Password" value={form.password} onChange={e => setForm(f=>({...f,password:e.target.value}))} style={inputStyleLight} />
          <button onClick={handleSubmit} style={{ ...primaryBtnStyle, position:"relative" }}>
            {loading ? "Please wait..." : mode==="login" ? "Sign In" : "Create Account"}
          </button>
        </div>
        <p style={{ textAlign:"center", color:"#64748b", fontSize:14, marginTop:20 }}>
          {mode==="login" ? "Don't have an account? " : "Already have an account? "}
          <span onClick={() => onNav(mode==="login" ? "register" : "login")} style={{ color:"#0d9373", fontWeight:700, cursor:"pointer" }}>
            {mode==="login" ? "Register" : "Sign In"}
          </span>
        </p>
      </div>
    </div>
  );
}

// ─── Shared Styles ────────────────────────────────────────────────────────────
const inputStyle = {
  background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
  borderRadius:10, padding:"12px 16px", color:"#fff", fontSize:14, width:"100%",
  outline:"none", fontFamily:"'Lora',serif", boxSizing:"border-box",
};
const inputStyleLight = {
  background:"#f8fafc", border:"1px solid #e2e8f0",
  borderRadius:10, padding:"12px 16px", color:"#0f172a", fontSize:14, width:"100%",
  outline:"none", fontFamily:"'Lora',serif", boxSizing:"border-box",
};
const primaryBtnStyle = {
  background:"linear-gradient(135deg,#0d9373,#059669)", color:"#fff",
  border:"none", borderRadius:10, padding:"12px 24px", fontSize:14,
  fontWeight:700, cursor:"pointer", fontFamily:"'Space Mono',monospace",
  letterSpacing:"0.03em", transition:"opacity 0.15s",
};
const backBtnStyle = {
  background:"none", border:"none", color:"#0d9373", cursor:"pointer",
  fontSize:14, fontFamily:"'Space Mono',monospace", fontWeight:700, padding:0,
};
const smallBtnStyle = {
  border:"none", borderRadius:6, padding:"4px 12px", fontSize:12,
  fontWeight:600, cursor:"pointer", fontFamily:"'Space Mono',monospace",
};
const h1 = {
  fontFamily:"'Playfair Display',serif", color:"#0f172a",
  fontSize:"clamp(24px,4vw,36px)", fontWeight:900, marginBottom:8,
};

function SectionHeader({ title, action }) {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
      <h2 style={{ fontFamily:"'Playfair Display',serif", color:"#0f172a", fontSize:20, fontWeight:800 }}>{title}</h2>
      {action && <button onClick={action.onClick} style={{ ...backBtnStyle, fontSize:13 }}>{action.label} →</button>}
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]   = useState("home");
  const [params, setParams] = useState({});
  const [user, setUser]   = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  function onNav(p, prms = {}) {
    setPage(p);
    setParams(prms);
    setMenuOpen(false);
    window.scrollTo({ top:0, behavior:"smooth" });
  }

  return (
    <>
      {/* ── Google Fonts ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=Space+Mono:wght@400;700&family=Lora:ital,wght@0,400;0,500;1,400&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'Lora',serif; background:#f8fafc; color:#0f172a; }
        select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2364748b' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 12px center; padding-right:32px; cursor:pointer; }
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes pulse { from { opacity:0.3; transform:translate(-50%,-50%) scale(0.95); } to { opacity:0.8; transform:translate(-50%,-50%) scale(1.05); } }
        @keyframes fadeSlideIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes tickerScroll { from { transform:translateX(0); } to { transform:translateX(-50%); } }
      `}</style>

      {/* ── Ticker ── */}
      <div style={{ background:"#0d9373", padding:"7px 0", overflow:"hidden" }}>
        <div style={{ display:"flex", animation:"tickerScroll 28s linear infinite", whiteSpace:"nowrap", width:"max-content" }}>
          {[...NOTIFICATIONS, ...NOTIFICATIONS].map((n, i) => (
            <span key={i} style={{ color:"#fff", fontFamily:"'Space Mono',monospace", fontSize:11, marginRight:60, letterSpacing:"0.04em" }}>
              <span style={{ opacity:0.6 }}>●  </span>{n.title}
            </span>
          ))}
        </div>
      </div>

      {/* ── Navbar ── */}
      <nav style={{
        background:"#0a1628", borderBottom:"1px solid rgba(255,255,255,0.06)",
        position:"sticky", top:0, zIndex:100,
      }}>
        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px", display:"flex", alignItems:"center", justifyContent:"space-between", height:62 }}>
          <div onClick={() => onNav("home")} style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
            <div style={{ width:34, height:34, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:900 }}>M</div>
            <span style={{ fontFamily:"'Playfair Display',serif", color:"#fff", fontSize:20, fontWeight:900, letterSpacing:"-0.02em" }}>MyResult</span>
            <span style={{ color:"#0d9373", fontSize:10, fontFamily:"'Space Mono',monospace", letterSpacing:"0.1em", marginTop:4 }}>.IN</span>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:4 }}>
            {[
              { label:"Home",    p:"home" },
              { label:"Results", p:"results" },
              { label:"Boards",  p:"boards" },
            ].map(l => (
              <button key={l.p} onClick={() => onNav(l.p)} style={{
                background:"none", border:"none", color: page===l.p ? "#0d9373" : "rgba(255,255,255,0.65)",
                padding:"8px 14px", cursor:"pointer", fontFamily:"'Space Mono',monospace", fontSize:12,
                fontWeight: page===l.p ? 700 : 400, borderRadius:8,
                transition:"color 0.15s",
              }}>{label => label}
                {l.label}
              </button>
            ))}
            <div style={{ width:1, height:20, background:"rgba(255,255,255,0.12)", margin:"0 6px" }} />
            {user ? (
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <button onClick={() => onNav("admin")} style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:8, padding:"7px 14px", color:"rgba(255,255,255,0.85)", fontSize:12, cursor:"pointer", fontFamily:"'Space Mono',monospace" }}>Admin</button>
                <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(13,147,115,0.15)", border:"1px solid rgba(13,147,115,0.3)", borderRadius:8, padding:"6px 12px" }}>
                  <div style={{ width:22, height:22, background:"#0d9373", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff" }}>{user.name[0]}</div>
                  <span style={{ color:"#0d9373", fontSize:12, fontFamily:"'Space Mono',monospace", fontWeight:700 }}>{user.name}</span>
                </div>
                <button onClick={() => setUser(null)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", fontSize:12, cursor:"pointer", fontFamily:"'Space Mono',monospace" }}>Sign Out</button>
              </div>
            ) : (
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={() => onNav("login")} style={{ background:"none", border:"1px solid rgba(255,255,255,0.15)", borderRadius:8, padding:"7px 16px", color:"rgba(255,255,255,0.8)", fontSize:12, cursor:"pointer", fontFamily:"'Space Mono',monospace" }}>Sign In</button>
                <button onClick={() => onNav("register")} style={{ background:"linear-gradient(135deg,#0d9373,#059669)", border:"none", borderRadius:8, padding:"7px 16px", color:"#fff", fontSize:12, cursor:"pointer", fontFamily:"'Space Mono',monospace", fontWeight:700 }}>Register</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Page Content ── */}
      <main>
        {page === "home"     && <HomePage onNav={onNav} />}
        {page === "results"  && <ResultsPage params={params} onNav={onNav} />}
        {page === "boards"   && (
          <div style={{ maxWidth:1140, margin:"0 auto", padding:"48px 24px" }}>
            <button onClick={() => onNav("home")} style={{ ...backBtnStyle, marginBottom:24 }}>← Home</button>
            <h1 style={h1}>All Exam Boards</h1>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16, marginTop:28 }}>
              {BOARDS.map((b,i) => (
                <div key={b.id} onClick={() => onNav("results",{board:b.id})} style={{
                  background:"#fff", border:"1px solid #e2e8f0", borderRadius:16,
                  padding:"24px", cursor:"pointer", transition:"all 0.15s",
                  animation:`fadeSlideIn 0.35s ease ${i*0.06}s both`,
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor="#0d9373"; e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 8px 28px rgba(13,147,115,0.1)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor=""; e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}
                >
                  <div style={{ width:48, height:48, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Space Mono',monospace", fontSize:12, fontWeight:700, color:"#fff", marginBottom:14 }}>{b.name}</div>
                  <div style={{ fontWeight:800, color:"#0f172a", fontSize:16, marginBottom:4 }}>{b.name}</div>
                  <div style={{ color:"#64748b", fontSize:13, marginBottom:8 }}>{b.fullName}</div>
                  <div style={{ fontSize:11, color:"#0d9373", fontFamily:"'Space Mono',monospace", fontWeight:700 }}>{b.state} →</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {page === "admin"    && <AdminPage />}
        {page === "login"    && <AuthPage mode="login"    onNav={onNav} onLogin={setUser} />}
        {page === "register" && <AuthPage mode="register" onNav={onNav} onLogin={setUser} />}
      </main>

      {/* ── Footer ── */}
      <footer style={{ background:"#0a1628", borderTop:"1px solid rgba(255,255,255,0.06)", padding:"48px 0 28px" }}>
        <div style={{ maxWidth:1140, margin:"0 auto", padding:"0 24px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr", gap:40, marginBottom:40 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
                <div style={{ width:32, height:32, background:"linear-gradient(135deg,#0d9373,#059669)", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, color:"#fff" }}>M</div>
                <span style={{ fontFamily:"'Playfair Display',serif", color:"#fff", fontSize:18, fontWeight:900 }}>MyResult</span>
              </div>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:13, lineHeight:1.7, maxWidth:260, fontFamily:"'Lora',serif" }}>India's fastest and most reliable academic result portal. Covering 20+ boards and 2.4M+ results.</p>
            </div>
            {[
              { title:"Boards", items:["CBSE","PSEB","ICSE","HPBOSE","RBSE"] },
              { title:"Results", items:["Class 10","Class 12","Entrance Exams","University","Scholarship"] },
              { title:"Platform", items:["About Us","Contact","Privacy Policy","Terms","API Docs"] },
            ].map(col => (
              <div key={col.title}>
                <div style={{ color:"#fff", fontFamily:"'Space Mono',monospace", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:14 }}>{col.title}</div>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {col.items.map(item => <span key={item} style={{ color:"rgba(255,255,255,0.45)", fontSize:13, cursor:"pointer", transition:"color 0.15s" }} onMouseEnter={e=>e.target.style.color="#0d9373"} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,0.45)"}>{item}</span>)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:20, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ color:"rgba(255,255,255,0.3)", fontSize:12, fontFamily:"'Space Mono',monospace" }}>© 2025 MyResult.in — All rights reserved</span>
            <span style={{ color:"rgba(255,255,255,0.3)", fontSize:12 }}>Built with ❤️ in India</span>
          </div>
        </div>
      </footer>
    </>
  );
}
