"use client";
export default function Error({reset}:{error:Error & {digest?:string};reset:()=>void}){
 return <main className="app-error"><div className="error-mark">INCOG</div><span className="section-kicker">LEARNING SPACE INTERRUPTION</span><h1>Something interrupted this page.</h1><p>The academy could not finish rendering this view. You can retry without losing locally saved lesson progress.</p><button onClick={()=>reset()}>Try again</button></main>;
}
