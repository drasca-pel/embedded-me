 "use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { courses, Course, Lesson } from "@/lib/curriculum";
import { Activity, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, CirclePlay, Cpu, GraduationCap, Layers3, Menu, Search, ShieldCheck, Sparkles, Target, X, Zap } from "lucide-react";

const KEY="incog-embedded-progress-v1";
const THEME_KEY="incog-embedded-theme-v2";
type Theme="ivory"|"midnight-blue"|"midnight-green"|"obsidian-gold"|"royal-plum"|"slate";
const themes:{id:Theme;label:string;hint:string}[]=[
 {id:"ivory",label:"Premium Ivory",hint:"Warm white · graphite"},
 {id:"midnight-blue",label:"Midnight Blue",hint:"Deep navy · electric blue"},
 {id:"midnight-green",label:"Midnight Green",hint:"Forest · jade"},
 {id:"obsidian-gold",label:"Obsidian Gold",hint:"Black · champagne gold"},
 {id:"royal-plum",label:"Royal Plum",hint:"Aubergine · violet"},
 {id:"slate",label:"Arctic Slate",hint:"Cool slate · ice"},
];
type Progress=Record<string,boolean>;
export default function Academy({initialCourse}:{initialCourse?:string}) {
 const [progress,setProgress]=useState<Progress>({});
 const [theme,setTheme]=useState<Theme>("midnight-blue");
 const [query,setQuery]=useState("");
 const [active,setActive]=useState(initialCourse||"core-electronics");
 const [selected,setSelected]=useState<string|null>(null);
 const [mobileOpen,setMobileOpen]=useState(false);
 const [tab,setTab]=useState<"all"|"core"|"board">("all");
 const [expanded,setExpanded]=useState<string[]>([]);
 useEffect(()=>{try{setProgress(JSON.parse(localStorage.getItem(KEY)||"{}"));}catch{};try{const saved=localStorage.getItem(THEME_KEY) as Theme|null;if(saved&&themes.some(t=>t.id===saved))setTheme(saved);}catch{}},[]);
 useEffect(()=>{document.documentElement.dataset.academyTheme=theme;localStorage.setItem(THEME_KEY,theme);},[theme]);
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(progress));},[progress]);
 const course=courses.find(c=>c.id===active)||courses[0];
 const lessonList=useMemo(()=>courses.flatMap(c=>c.modules.flatMap(m=>m.lessons.map(l=>({lesson:l,course:c,module:m})))),[]);
 const completed=Object.values(progress).filter(Boolean).length;
 const total=lessonList.length;
 const percent=total?Math.round(completed/total*100):0;
 const filtered=courses.filter(c=>(tab==="all"||c.type===tab)&&(`${c.title} ${c.description} ${c.board||""}`.toLowerCase().includes(query.toLowerCase())));
 const current=lessonList.find(x=>x.lesson.id===selected);
 const toggle=(id:string)=>setProgress(p=>({...p,[id]:!p[id]}));
 const openCourse=(id:string)=>{setActive(id);setSelected(null);setMobileOpen(false);setExpanded([]);};
 const sidebar=<>
  <div className="brand"><div className="brand-mark"><Cpu size={22}/></div><div><b>INCOG</b><small>ENGINEERING ACADEMY</small></div></div>
  <div className="nav-label">LEARNING SPACE</div>
  <button className={`nav-item ${active.startsWith("core")?"active":""}`} onClick={()=>{openCourse("core-electronics");setTab("core");}}><Layers3 size={17}/> General academy <span className="nav-count">{coreCount()}</span></button>
  <button className={`nav-item ${active==="stm32"?"active":""}`} onClick={()=>openCourse("stm32")}><Cpu size={17}/> STM32 academy</button>
  <div className="nav-label nav-label-row">BOARD ACADEMIES <span>{courses.filter(c=>c.type==="board").length}</span></div>
  {courses.filter(c=>c.type==="board").map(c=><button key={c.id} className={`nav-item ${active===c.id?"active":""}`} onClick={()=>openCourse(c.id)}><span className="board-dot">{c.board?.slice(0,1)}</span>{c.board}</button>)}
  <div className="sidebar-bottom"><div className="mini-status"><Sparkles size={16}/><div><b>Build real understanding</b><small>One concept at a time.</small></div></div><small className="version">INCOG · LEARN / 1.0</small></div>
 </>;
 function coreCount(){return courses.filter(c=>c.type==="core").length;}
 return <div className="app-shell" data-theme={theme}>
  <aside className={`sidebar ${mobileOpen?"sidebar-open":""}`}>{sidebar}</aside>
  {mobileOpen&&<button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Close menu"/>}
  <main className="main-area">
   <header className="topbar"><button className="mobile-menu icon-button" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb"><span>ACADEMY</span><ChevronRight size={13}/><b>{course.type==="core"?"GENERAL CURRICULUM":"BOARD SPECIALIZATION"}</b></div><div className="top-actions"><label className="theme-picker-label" htmlFor="academy-theme">THEME</label><select id="academy-theme" className="theme-picker" value={theme} onChange={e=>setTheme(e.target.value as Theme)} aria-label="Choose academy colour theme">{themes.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</select><span className="offline-pill"><span/> LOCAL PROGRESS</span><button className="icon-button" title="Search courses" onClick={()=>document.getElementById("course-search")?.focus()}><Search size={18}/></button></div></header>
   <div className="content-wrap">
    {!selected ? <>
     <section className="hero">
      <Image src="/images/embedded-hero.png" alt="Glowing microcontroller, circuit board and embedded engineering signals" fill priority className="hero-image"/>
      <div className="hero-shade"/>
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE ENGINEERING LEARNING SYSTEM</div><h1>Learn to think like<br/><em>an embedded engineer.</em></h1><p>Build from electrical fundamentals to real-time firmware, microcontroller architecture and professional system design.</p><div className="hero-buttons"><button className="primary-button" onClick={()=>{openCourse("core-electronics");setSelected("voltage-current");}}><CirclePlay size={17}/> Continue learning <ArrowRight size={16}/></button><a className="ghost-button" href="#curriculum">Explore curriculum <ChevronDown size={15}/></a></div></div>
      <div className="hero-chip"><Cpu size={17}/><span>HARDWARE-TO-FIRMWARE</span></div>
     </section>
     <section className="stats-grid">
      <div className="stat-card"><div className="stat-icon cyan"><BookOpen size={18}/></div><div><b>{courses.length}</b><span>Learning paths</span></div></div>
      <div className="stat-card"><div className="stat-icon purple"><Layers3 size={18}/></div><div><b>{total}</b><span>Structured lessons</span></div></div>
      <div className="stat-card"><div className="stat-icon green"><Check size={18}/></div><div><b>{completed}</b><span>Lessons completed</span></div></div>
      <div className="stat-card"><div className="stat-icon orange"><Activity size={18}/></div><div><b>{percent}%</b><span>Overall progress</span></div></div>
     </section>
     <section className="progress-panel"><div className="progress-head"><div><div className="section-kicker">YOUR LEARNING JOURNEY</div><h2>Progress overview</h2></div><div className="progress-number">{percent}<small>%</small></div></div><div className="progress-track"><div style={{width:`${percent}%`}}/></div><div className="progress-foot"><span>{completed} of {total} lessons marked complete</span><span>Saved on this device</span></div></section>
     <section id="curriculum" className="catalog-section">
      <div className="section-heading"><div><div className="section-kicker">THE KNOWLEDGE LIBRARY</div><h2>Choose your learning path</h2><p>Start with the shared engineering foundation, then specialise in the hardware you use.</p></div><div className="catalog-tools"><div className="search-box"><Search size={16}/><input id="course-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search topics or boards..."/></div></div></div>
      <div className="filter-row">{(["all","core","board"] as const).map(t=><button key={t} className={`filter-chip ${tab===t?"chosen":""}`} onClick={()=>setTab(t)}>{t==="all"?"All paths":t==="core"?"General curriculum":"Board academies"}</button>)}</div>
      <div className="course-grid">{filtered.map(c=><CourseCard key={c.id} course={c} progress={progress} onClick={()=>openCourse(c.id)}/>)}</div>
      {filtered.length===0&&<div className="empty-state">No learning paths match that search. Try a different keyword.</div>}
     </section>
     <section className="principle-band"><div className="principle-icon"><Target/></div><div><b>Learn the principle. Then learn the silicon.</b><p>The general curriculum teaches transferable engineering knowledge. Each board academy shows how that knowledge is implemented on a specific platform.</p></div><ShieldCheck className="principle-check"/></section>
    </>:<LessonView lesson={current?.lesson||null} course={current?.course||course} completed={!!progress[selected]} onToggle={()=>toggle(selected)} onBack={()=>setSelected(null)} onNext={()=>{const idx=lessonList.findIndex(x=>x.lesson.id===selected);setSelected(lessonList[(idx+1)%lessonList.length].lesson.id);}}/>}
    {!selected&&<section className="course-detail">
      <div className="course-title-row"><div><div className="section-kicker">{course.type==="core"?"GENERAL ENGINEERING":"BOARD SPECIALIZATION"}</div><h2>{course.title}</h2><p>{course.description}</p></div><span className="level-pill">{course.level}</span></div>
      {course.modules.map(m=><div className="module-block" key={m.id}><button className="module-head" onClick={()=>setExpanded(p=>p.includes(m.id)?p.filter(x=>x!==m.id):[...p,m.id])}><div className="module-number"><BookOpen size={17}/></div><div className="module-text"><b>{m.title}</b><small>{m.description}</small></div><span className="module-progress">{m.lessons.filter(l=>progress[l.id]).length}/{m.lessons.length}</span><ChevronDown className={expanded.includes(m.id)?"rotated":""} size={18}/></button>{expanded.includes(m.id)&&<div className="lesson-list">{m.lessons.map((l,i)=><button key={l.id} className="lesson-row" onClick={()=>setSelected(l.id)}><span className={`lesson-play ${progress[l.id]?"done":""}`}>{progress[l.id]?<Check size={14}/>:<CirclePlay size={15}/>}</span><span className="lesson-row-text"><b>{String(i+1).padStart(2,"0")} · {l.title}</b><small>{l.duration} · {l.level}</small></span><ArrowRight size={15}/></button>)}</div>}</div>)}
     </section>}
    <footer className="footer"><div className="footer-brand"><Cpu size={16}/> INCOG <span>ENGINEERING ACADEMY</span></div><p>Built for curious minds who want to understand the hardware beneath the code.</p><small>Educational content is a foundation. Always verify electrical limits and register behaviour against the exact device documentation.</small></footer>
   </div>
  </main>
 </div>;
}
function CourseCard({course,progress,onClick}:{course:Course;progress:Record<string,boolean>;onClick:()=>void}){
 const lessons=course.modules.flatMap(m=>m.lessons);const done=lessons.filter(l=>progress[l.id]).length;const pct=lessons.length?Math.round(done/lessons.length*100):0;
 const icon=course.type==="board"?<Cpu/>:<GraduationCap/>;
 return <button className="course-card" onClick={onClick}><div className={`card-art art-${course.accent}`}><div className="art-orbit"/><div className="art-icon">{icon}</div><span>{course.type==="core"?"CORE CURRICULUM":"BOARD TRACK"}</span><div className="art-code">{course.type==="core"?"01 / CORE":course.board?.toUpperCase()}</div></div><div className="card-content"><div className="card-meta"><span>{course.level}</span><span>{lessons.length} lessons</span></div><h3>{course.title}</h3><p>{course.description}</p><div className="card-progress"><div><span>{done} / {lessons.length} complete</span><b>{pct}%</b></div><div className="tiny-track"><i style={{width:`${pct}%`}}/></div></div><div className="card-open">Open learning path <ArrowRight size={15}/></div></div></button>;
}
function LessonView({lesson,course,completed,onToggle,onBack,onNext}:{lesson:Lesson|null;course:Course;completed:boolean;onToggle:()=>void;onBack:()=>void;onNext:()=>void}){
 if(!lesson)return <div className="empty-state">Choose a lesson from a course module to begin.</div>;
 return <article className="lesson-view"><button className="back-link" onClick={onBack}>← Back to course overview</button><div className="lesson-topline"><span>{course.type==="core"?"GENERAL ACADEMY":course.board?.toUpperCase()}</span><span>{lesson.duration}</span><span>{lesson.level}</span></div><h1>{lesson.title}</h1><p className="lesson-lede">{lesson.summary}</p><div className="lesson-callout"><Sparkles size={18}/><div><b>Learning outcome</b><p>Understand the engineering idea, explain why it works, and recognise where it appears in real firmware.</p></div></div>
 <LessonSection number="01" title="Concept" body={lesson.concept}/><LessonSection number="02" title="Intuition" body={lesson.intuition}/><LessonSection number="03" title="Theory & engineering model" body={lesson.theory}/><div className="lesson-section"><div className="lesson-section-head"><span>04</span><h2>Worked example</h2></div><div className="example-box"><b>Engineering example</b><p>{lesson.example}</p></div></div><LessonSection number="05" title="Engineering application" body={lesson.application}/><div className="lesson-section"><div className="lesson-section-head"><span>06</span><h2>Check your understanding</h2></div><div className="question-box"><div className="question-tag"><Target size={14}/> THINK IT THROUGH</div><p>{lesson.checkpoint}</p><small>Try to answer before moving on. Explain your reasoning, not just the final result.</small></div></div>
 <div className="objectives"><h3>By the end, you should be able to</h3>{lesson.objectives.map(o=><div key={o}><Check size={15}/>{o}</div>)}</div>
 <div className="lesson-actions"><button className={`primary-button ${completed?"completed-button":""}`} onClick={onToggle}>{completed?<><Check size={16}/> Completed — mark again</>:<><Check size={16}/> Mark lesson complete</>}</button><button className="ghost-button" onClick={onNext}>Next lesson <ArrowRight size={15}/></button></div>
 <div className="lesson-disclaimer">Hardware note: pin names, register offsets, voltage limits and peripheral behaviour vary by exact device. Confirm them in the manufacturer's datasheet, reference manual and errata before connecting hardware.</div>
 </article>;
}
function LessonSection({number,title,body}:{number:string;title:string;body:string}){return <section className="lesson-section"><div className="lesson-section-head"><span>{number}</span><h2>{title}</h2></div><p>{body}</p></section>}
