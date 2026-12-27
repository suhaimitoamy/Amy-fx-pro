import { allowedEndpoint, validKeys } from "../web-push-guest/protocol.mjs";
import { isRelevantNews } from "./news-relevance.mjs";

export async function deliverGuestNews(newsRows, rest, sender) {
  let attempted=0,sent=0,disabled=0;
  // Guest delivery is intentionally limited to the public-news rows from the dispatcher.
  const subscriptions=await rest("guest_web_push_subscriptions?select=id,endpoint,p256dh,auth,expiration_time,failure_count&enabled=eq.true&order=last_seen_at.desc&limit=1000") || [];
  for (const news of newsRows) {
    if (!isRelevantNews(news.text_original || news.text_indonesian || '')) continue;
    const postId=String(news.telegram_post_id || news.id);
    const body=String(news.text_indonesian || news.text_original || 'Berita baru XAU/USD tersedia.').replace(/\s+/g,' ').trim().slice(0,420);
    const payload=JSON.stringify({type:'news',news_id:postId,title:news.impact==='high'?'🚨 Breaking News Penting XAU/USD':'📰 Breaking News XAU/USD',body,text:body,tag:'amyfx-news-'+postId,impact:String(news.impact||'medium'),target_url:'assets/apps/market-intel/index.html#news='+encodeURIComponent(postId)});
    for (const subscription of subscriptions) {
      const patch=async values=>rest('guest_web_push_subscriptions?id=eq.'+encodeURIComponent(subscription.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(values)});
      if (!allowedEndpoint(subscription.endpoint)||!validKeys(subscription.p256dh,subscription.auth)||(subscription.expiration_time!=null&&Number(subscription.expiration_time)<=Date.now())) {
        if(subscription.enabled!==false){await patch({enabled:false,last_error:'invalid_or_expired'});subscription.enabled=false;disabled++;}
        continue;
      }
      if(subscription.enabled===false)continue;
      // Atomically claim a news/installation pair before calling the push provider.
      const inserted=await rest('guest_web_push_logs?on_conflict=news_id,subscription_id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=representation'},body:JSON.stringify({news_id:news.id,subscription_id:subscription.id,status:'claimed'})});
      if(!Array.isArray(inserted)||!inserted.length)continue;
      // Recheck consent after claiming.
      const current=await rest('guest_web_push_subscriptions?select=enabled&id=eq.'+encodeURIComponent(subscription.id)+'&limit=1');
      if(!current?.[0]?.enabled)continue;
      attempted++;
      const log=async(status,error=null)=>rest('guest_web_push_logs?news_id=eq.'+encodeURIComponent(news.id)+'&subscription_id=eq.'+encodeURIComponent(subscription.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status,error,updated_at:new Date().toISOString()})});
      try {
        await sender({endpoint:subscription.endpoint,keys:{p256dh:subscription.p256dh,auth:subscription.auth}},payload,{TTL:900,urgency:'high',contentEncoding:'aes128gcm',topic:('amyfx-'+postId).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,32)});
      } catch(error) {
        const code=Number(error?.statusCode||error?.status||0);
        subscription.failure_count=Number(subscription.failure_count||0)+1;
        const disable=code===404||code===410||subscription.failure_count>=5;
        await log('failed',code?'http_'+code:'delivery_failed');
        await patch({failure_count:subscription.failure_count,last_error:code?'http_'+code:'delivery_failed',...(disable?{enabled:false}:{})});
        if(disable){subscription.enabled=false;disabled++;}
        continue;
      }
      sent++;
      await log('sent');
      await patch({failure_count:0,last_error:null});
    }
  }
  return {attempted,sent,disabled,subscriptions:subscriptions.length};
}
