import { isValidGeminiApiKey } from './amy-assistant-engine.mjs';
export function resolveGeminiApiKey() {
  const key=String(process.env.GEMINI_API_KEY||'').trim();
  return isValidGeminiApiKey(key)?key:'';
}
export default function handler(req,res) {
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
  res.setHeader('Cache-Control','no-store');
  if(req.method==='OPTIONS') return res.status(204).end();
  return res.status(200).json({ok:true,liveModel:'models/gemini-live-1',voiceName:'Aoede',sharedVoice:Boolean(process.env.AMY_LIVE_GEMINI_API_KEY&&process.env.AMY_LIVE_QUOTA_URL&&process.env.AMY_LIVE_QUOTA_SECRET&&process.env.AMY_LIVE_TURNSTILE_SITE_KEY)});
}
