import { createServer, type Server } from "node:http";
import { timingSafeEqual } from "node:crypto";

const same=(a:string,b:string)=>Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export interface BrowserResult { code?:string; error?:string; iss?:string; state:string; handoff_id?:string; receipt?:string }
/** Short-lived loopback only. Fragment receipts are posted by the callback page, never logged. */
export class Loopback {
  private server?:Server; private finish?:(value:BrowserResult)=>void; private fail?:(error:Error)=>void;
  private timer?:NodeJS.Timeout; private settled=false;
  private handoff="";
  uri="";
  async listen(template:string,privateState:string,issuer:string,kind:"oidc"|"handoff"|"logout"="oidc"){
    const url=new URL(template);
    if(url.protocol!=="http:"||url.hostname!=="127.0.0.1"||url.search||url.hash||url.username||url.password)throw new Error("invalid_loopback");
    this.server=createServer(async(request,response)=>{
      const reply=(status:number,body:string,type="text/plain; charset=utf-8")=>{
        response.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"});response.end(body);
      };
      const target=new URL(request.url||"/",this.uri);
      if(request.headers.host!==new URL(this.uri).host||target.pathname!==url.pathname){reply(404,"页面不存在");return;}
      let fields:URLSearchParams;
      if(kind==="handoff"&&request.method==="GET"){
        reply(200,`<!doctype html><meta charset="utf-8"><title>AntAuth</title><p id="status">正在返回应用…</p><script>const value=location.hash.slice(1);history.replaceState(null,'',location.pathname);fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:value}).then(r=>{document.getElementById('status').textContent=r.ok?'已返回应用，可以关闭此页。':'回调未验证，请返回应用重试。'});</script>`,"text/html; charset=utf-8");return;
      }
      if(kind==="handoff"&&request.method==="POST"){
        if(request.headers.origin!==new URL(this.uri).origin||request.headers["content-type"]!=="application/x-www-form-urlencoded"){reply(400,"回调无效");return;}
        let raw="";for await(const part of request){raw+=part;if(raw.length>16384){reply(413,"回调过长");return;}}
        fields=new URLSearchParams(raw);
      }else if(request.method==="GET") fields=target.searchParams;
      else{reply(405,"请求方法不支持");return;}
      const keys=[...fields.keys()];
      if(this.settled||new Set(keys).size!==keys.length||!same(fields.get("state")||"",privateState)||
          (kind==="oidc"&&(fields.get("iss")!==issuer||Boolean(fields.get("code"))===Boolean(fields.get("error"))))||
          (kind==="handoff"&&(!this.finish||fields.get("handoff_id")!==this.handoff||!fields.get("receipt")))){reply(400,"回调校验失败");return;}
      const value=Object.fromEntries(fields) as unknown as BrowserResult;
      this.settled=true;reply(200,"<!doctype html><meta charset=\"utf-8\"><p>已返回应用，可以关闭此页。</p><script>history.replaceState(null,'',location.pathname)</script>","text/html; charset=utf-8");
      clearTimeout(this.timer);this.finish?.(value);this.finish=undefined;if(kind!=="handoff")this.server?.close();
    });
    this.server.requestTimeout=3000;this.server.headersTimeout=3000;
    await new Promise<void>((resolve,reject)=>{this.server!.once("error",reject);this.server!.listen(0,"127.0.0.1",resolve);});
    const address=this.server.address();if(!address||typeof address==="string")throw new Error("invalid_loopback");
    url.port=String(address.port);this.uri=url.href;
    return this;
  }
  wait(timeout=180000,handoff=""){this.settled=false;this.handoff=handoff;return new Promise<BrowserResult>((resolve,reject)=>{this.finish=resolve;this.fail=reject;this.timer=setTimeout(()=>{this.close();reject(new Error("browser_timeout"));},timeout);});}
  close(){clearTimeout(this.timer);this.server?.close();if(!this.settled){this.settled=true;this.fail?.(new Error("cancelled"));}}
}
