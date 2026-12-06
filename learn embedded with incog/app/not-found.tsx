import Link from "next/link";
export default function NotFound(){
 return <main className="app-error"><div className="error-mark">INCOG</div><span className="section-kicker">404 · PAGE NOT FOUND</span><h1>This learning page does not exist.</h1><p>Return to the academy catalogue and choose a course, module or lesson.</p><Link href="/">Return to academy</Link></main>;
}
