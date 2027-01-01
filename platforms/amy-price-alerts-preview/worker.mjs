// Isolated alarm migration preview; production disabled.
export { closedBiquoteBars, inspectAlarm } from "./alarm-evidence.mjs";
import { alarmRoute, runAlarmCron } from "./alarm-runtime.mjs";
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
  async fetch(request,env,ctx){
    const path=new URL(request.url).pathname;
    if(request.method==='GET'&&path==='/health'){
      let storageReady=false;
      try{storageReady=!!(await env?.ALARM_DB?.prepare("SELECT 1 AS ok FROM sqlite_master WHERE name='pa_alarms'").first())?.ok;}catch{}
      const mode=env?.ALARM_ENROLLMENT_MODE||'disabled';
      const configured=storageReady&&/^[a-f0-9]{64}$/.test(env?.ALARM_TOKEN_KEY||'')&&!!env?.FIREBASE_SERVICE_ACCOUNT_JSON&&
        (mode==='private'||(mode==='appcheck'&&!!env?.ALARM_ENROLL_LIMITER&&!!env?.ALARM_RATE_LIMITER));
      const registrationEnabled=configured&&env?.ALARM_REGISTRATION_ENABLED==='true';
      const syncEnabled=configured&&env?.ALARM_SYNC_ENABLED==='true';
      const cronEnabled=syncEnabled&&env?.ALARM_CRON_ENABLED==='true';
      const pushEnabled=cronEnabled&&env?.ALARM_PUSH_ENABLED==='true'&&env?.ALARM_DRY_RUN==='false';
      return json({ok:true,mode,storageReady,configured,registrationEnabled,syncEnabled,pushEnabled,cronEnabled,alarmEvidence:0});
    }
    if(['/api/fcm-register','/api/alert-sync','/api/fcm-test','/api/fcm-status','/api/fcm-revoke'].includes(path))return json({ok:false,configured:false,error:'not_configured'},503);
    if(['/api/alarm-enroll','/api/alarm-confirm','/api/alarm-sync','/api/alarm-status','/api/alarm-revoke'].includes(path))return alarmRoute(request,env,ctx);
    if(path==='/api/alert-cron')return json({ok:false,configured:false,error:'not_configured'},503);
    return json({ok:false,error:'not_found'},404);
  },
  // No scheduled fetch or messaging without the explicit private-preview cron gate.
  async scheduled(event,env,ctx){if(env?.ALARM_CRON_ENABLED==='true')ctx.waitUntil(runAlarmCron(env).catch(()=>{}));}
};
