import { pilotRoute } from "./pilot.mjs";
// Isolated alarm migration preview; private one-device pilot only.
export { closedBiquoteBars, inspectAlarm } from "./alarm-evidence.mjs";
import { alarmRoute, runAlarmCron } from "./alarm-runtime.mjs";
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
  async fetch(request,env,ctx){
    const path=new URL(request.url).pathname;
    if(request.method==='GET'&&path==='/health'){
      let storageReady=false;
      try{storageReady=!!(await env?.ALARM_DB?.prepare('SELECT 1 AS ok').first())?.ok;}catch{}
      return json({ok:true,mode:'preview',storageReady,configured:false,alarmEvidence:0,pushEnabled:false,cronEnabled:false});
    }
    if(['/api/fcm-register','/api/alert-sync','/api/fcm-test','/api/fcm-status','/api/fcm-revoke'].includes(path))return pilotRoute(request,env,ctx);
    if(['/api/alarm-enroll','/api/alarm-confirm','/api/alarm-sync','/api/alarm-status','/api/alarm-revoke'].includes(path))return alarmRoute(request,env,ctx);
    if(path==='/api/alert-cron')return json({ok:false,configured:false,error:'not_configured'},503);
    return json({ok:false,error:'not_found'},404);
  },
  // Deliberately no live fetch or outbound messaging, even if someone adds a cron by mistake.
  async scheduled(event,env,ctx){if(env?.ALARM_CRON_ENABLED==='true')ctx.waitUntil(runAlarmCron(env).catch(()=>{}));}
};
