// Web adapter: route SM News through the Cloudflare Worker SEA-LION endpoint
// and keep the official Telegram channel link as a safe fallback.
export function pwaSmNewsAccess(source) {
  const exactly = (old, next) => {
    if (source.split(old).length !== 2) throw Error('SM News PWA overlay anchor missing or duplicated');
    source = source.replace(old, next);
  };
  exactly(
    "      ? [workerSmUrl, '/api/news-sm-direct?limit=30']\n      : [workerSmUrl];",
    "      ? [workerSmUrl]\n      : [workerSmUrl];"
  );
  exactly('Sumber langsung · tidak tercampur dengan urutan Biquote.', 'Kanal publik SM News · terjemahan otomatis SEA-LION.');
  exactly('<a href="${newsSources?.SM_NEWS_LINK||\'https://t.me/s/SM_News_24h\'}" rel="noopener noreferrer">Buka kanal ${icon(\'external\')}</a>', '<a href="https://t.me/s/SM_News_24h" target="_blank" rel="noopener noreferrer">Buka kanal resmi ${icon(\'external\')}</a>');
  return source;
}
