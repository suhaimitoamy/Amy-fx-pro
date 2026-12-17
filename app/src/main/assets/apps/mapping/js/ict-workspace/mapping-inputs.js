import { normalizeBars } from './adaptive-playbook-engine.js';
import { calculateNextGenIndicators } from './nextgen-indicators.js';

// Same closed windows in dashboard, server and replay. Never consult future context.
export function createIndicatorReader() {
  const cache = new Map();
  return ({h1Candles,m15Candles,m5Candles,nowMs}) => {
    const result = {};
    for (const [tf,rows,periodSec,limit] of [['H1',h1Candles,3600,168],['M15',m15Candles,900,160],['M5',m5Candles,300,160]]) {
      const bars = normalizeBars(rows,{closedOnly:true,nowMs,periodSec}).slice(-limit);
      const key = JSON.stringify(bars);
      if (cache.get(tf)?.key !== key) {
        const candles = bars.map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c}));
        cache.set(tf,{key,indicator:bars.length < 20 ? null :
          calculateNextGenIndicators(candles,{tf,closedOnly:true,nowMs})});
      }
      result['ng'+tf] = cache.get(tf).indicator;
    }
    return result;
  };
}
