// Dedicated worker. Only same-origin content-addressed dictionary packs.
self.onmessage=async({data:{hash}})=>{
 if(!/^[a-f0-9]{64}$/.test(hash))return
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),25000)
 try{
  const response=await fetch('./packs/'+hash+'.bin',{signal:controller.signal,mode:'same-origin',cache:'no-store'})
  if(!response.ok)throw Error('Download failed')
  const bytes=await response.arrayBuffer()
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  const actual=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
  if(actual!==hash)throw Error('Integrity check failed')
  self.postMessage({hash,bytes},[bytes])
 }catch(e){self.postMessage({hash,error:e.message})}
 finally{clearTimeout(timer)}
}
