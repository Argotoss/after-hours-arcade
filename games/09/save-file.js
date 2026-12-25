/* A campaign can travel between local browser profiles as ordinary JSON. */
(() => {
  'use strict'
  const format='the-company/campaign'
  function download(state){
    if(!Sim.valid(state))return false
    const data=JSON.stringify({format,version:1,state})
    const link=document.createElement('a')
    const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
    try{
      link.href=url
      link.download='the-company-'+Sim.year(state)+'-q'+(state.turn%4+1)+'.json'
      link.hidden=true
      document.getElementById('modal').append(link)
      link.click()
      return true
    }finally{
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),2000)
    }
  }
  async function load(file){
    if(!file||!file.size||file.size>16*1024*1024)return null
    try{
      const data=JSON.parse(await file.text())
      if(!data||data.format!==format||data.version!==1)return null
      return Sim.valid(data.state)?data.state:null
    }catch{return null}
  }
  globalThis.SaveFile={download,load}
})()
