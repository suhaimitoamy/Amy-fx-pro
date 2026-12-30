// Web-only channel access while the automatic feed is unavailable.
export function pwaSmNewsAccess(source) {
  const exactly = (old, next) => {
    if (source.split(old).length !== 2) throw Error('SM News PWA overlay anchor missing or duplicated');
    source = source.replace(old, next);
  };
  const replaceFunction = (name, nextName, replacement) => {
    const start = source.indexOf(`function ${name}(`);
    const end = source.indexOf(`\nfunction ${nextName}(`, start + 1);
    if (start < 0 || end < 0) throw Error('SM News PWA function anchor missing: '+name);
    source = source.slice(0, start) + replacement + '\n' + source.slice(end);
  };
  exactly("let pendingNewsId = '';", "let pendingNewsId = '';\nlet pwaMissingSmRoute = false;");
  exactly('function routeNews() {', "function routeNews() {\n  if(pwaMissingSmRoute){pwaMissingSmRoute=false;if(currentTab==='news')renderNews();}");
  exactly("if(['all','biquote','sm'].includes(value)){currentNewsSource=value;renderNews();window.scrollTo(0,0);refresh();}", "if(['all','biquote','sm'].includes(value)){pwaMissingSmRoute=false;currentNewsSource=value;renderNews();window.scrollTo(0,0);refresh();}");
  exactly("      const target=pendingNewsId;\n      currentNewsSource='sm';\n      Promise.resolve(loadSmNews()).then(()=>{if(pendingNewsId===target&&!focusNewsItem(target)&&['ready','empty'].includes(smNewsState)){newsSystemNotice='Berita SM News yang dicari tidak ada dalam daftar terbaru.';pendingNewsId='';renderNews();}});", "      currentNewsSource='sm';\n      pendingNewsId='';\n      pwaMissingSmRoute=true;\n      renderNews();");
  exactly("      case 'news-sm-retry':\n        if(currentNewsSource==='sm'&&!document.hidden){\n          if(!loadSmNews()){btn.textContent='Tunggu hingga satu menit sejak percobaan terakhir';}\n        }\n        break;\n",'');
  exactly("  if (currentTab === 'news' && currentNewsSource === 'sm' && due('news-sm', REFRESH_INTERVAL)) loadSmNews();\n",'');
  replaceFunction('loadSmNews','loadCalendar','');
  replaceFunction('smStatusBadge','smFeedNotice',`function smStatusBadge(){
  if(Number.isFinite(smNewsAt) && smNewsAt>0 && smNewsItems.length)return '<small class="km-sync tone-cache" title="WITA">Arsip '+escapeHtml(dateLine(new Date(smNewsAt).toISOString()))+'</small>';
  return '<small class="km-sync tone-offline">Pembaruan otomatis belum tersedia</small>';
}`);
  replaceFunction('smFeedNotice','sourceControls',`function smFeedNotice(mode, filteredItems){
  if(mode==='saved'&&!pwaMissingSmRoute)return '';
  const archive=smNewsItems.length>0;
  const checked=Number.isFinite(smNewsAt)&&smNewsAt>0?dateLine(new Date(smNewsAt).toISOString()):'Waktu sinkron tidak diketahui';
  const title=(pwaMissingSmRoute?'Berita ini tidak ada di arsip. Buka kanal resmi untuk membacanya. ':'')+'Pembaruan otomatis SM News belum tersedia.'+(archive?' Menampilkan arsip terakhir · '+checked:'');
  const link='<a class="mi-link" href="https://t.me/s/SM_News_24h" target="_blank" rel="noopener noreferrer">Baca berita terbaru di Telegram '+icon('external')+'</a>';
  return '<div class="mi-warn" role="status">'+escapeHtml(title)+link+'</div>';
}`);
  exactly('Sumber langsung · tidak tercampur dengan urutan Biquote.', 'Kanal resmi Telegram · pembaruan otomatis belum tersedia di PWA.');
  exactly('<a href="${newsSources?.SM_NEWS_LINK||\'https://t.me/s/SM_News_24h\'}" rel="noopener noreferrer">Buka kanal ${icon(\'external\')}</a>', '<a href="https://t.me/s/SM_News_24h" target="_blank" rel="noopener noreferrer">Baca berita terbaru ${icon(\'external\')}</a>');
  return source;
}
