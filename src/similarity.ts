type Doc={id:number,title:string,problem:string,solution:string}
export const tokens=(text:string)=>text.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>1&&!['the','of','for','in','on','and','to','is','with','an','from','by','at'].includes(w))??[]
export const documentText=(d:Doc)=>[d.title,d.problem,d.solution].join(' ')
type Vector=Map<string,number>
export function fit(docs:string[]){
 const df:Vector=new Map()
 for(const doc of docs)for(const w of new Set(tokens(doc)))df.set(w,(df.get(w)||0)+1)
 return (text:string)=>{
 const v:Vector=new Map()
 for(const w of tokens(text))if(df.has(w))v.set(w,(v.get(w)||0)+Math.log((1+docs.length)/(1+df.get(w)!))+1)
 return v
 }
}
export function cosine(a:Vector,b:Vector){
 const dot=(x:Vector,y:Vector)=>[...x].reduce((s,[w,n])=>s+n*(y.get(w)||0),0)
 return Math.min(1,dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))||0)
}
export function search(q:string,docs:Doc[],exclude?:number){
 const corpus=docs.filter(i=>i.id!==exclude),vector=fit(corpus.map(documentText)),query=vector(q)
 return corpus.map(i=>{const v=vector(documentText(i));return {id:i.id,title:i.title,score:cosine(query,v),overlap:[...v.keys()].filter(w=>query.has(w)).sort((a,b)=>query.get(b)!-query.get(a)!).slice(0,7).join(', ')}}).sort((a,b)=>b.score-a.score).slice(0,5)
}
// Fixed human labels and group-level split, independent of the vectors.
export const groups=[[1,2,3],[4,5,6],[7,8,9],[10,11,12],[13,14,15]]
export const labels=groups.flatMap(([a,b,c])=>[[a,b],[a,c],[b,c]])
export const held=[10,11,12,13,14,15,25,26,27,28,29,30]
export function benchmark(docs:Doc[]){
 const base=docs.filter(i=>i.id<=30),dev=base.filter(i=>!held.includes(i.id)),test=base.filter(i=>held.includes(i.id))
 function evaluate(split:string,training:Doc[],sample:Doc[]){
 const t=performance.now(),transform=fit(training.map(documentText)),vs=sample.map(i=>transform(documentText(i)))
 const pairs=sample.flatMap((a,i)=>sample.slice(i+1).map((b,j)=>({a:a.id,b:b.id,score:cosine(vs[i],vs[i+j+1]),truth:labels.some(pair=>pair.includes(a.id)&&pair.includes(b.id))})))
 const ms=performance.now()-t
 return [.3,.5,.7].map(threshold=>{
 const tp=pairs.filter(p=>p.truth&&p.score>=threshold).length,tn=pairs.filter(p=>!p.truth&&p.score<threshold).length
 const fp=pairs.filter(p=>!p.truth&&p.score>=threshold).length,fn=pairs.length-tp-tn-fp
 return {split,threshold,tp,fp,tn,fn,precision:tp/(tp+fp)||0,recall:tp/(tp+fn)||0,f1:2*tp/(2*tp+fp+fn)||0,fpr:fp/(fp+tn)||0,ms,pairs}
 })
 }
 const development=evaluate('Development',dev,dev)
 const best=development.reduce((a,b)=>b.f1>a.f1?b:a).threshold
 return {best,rows:[...development,...evaluate('Held out',dev,test),...evaluate('Descriptive',base,base)]}
}
