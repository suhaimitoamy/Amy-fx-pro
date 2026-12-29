import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('fullscreen home chart explicitly owns pull gesture until exit, including native teardown',()=>{
 const js=read('app/src/main/assets/home-price-chart.js');
 assert.match(js,/setHomeChartFullscreen\?\.\(enabled\)/);assert.match(js,/function close\(\)[\s\S]*layout\(false\)/);assert.match(js,/destroyed=true;[\s\S]*layout\(false, false\)/);
 assert.match(js,/document\.documentElement\?\.classList\.toggle\('home-chart-fullscreen',enabled\)/);
 const kotlin=read('app/src/main/java/com/amyelitesuite/MainActivity.kt');
 assert.match(kotlin,/jsRefreshEnabled && !ReplayRefreshPolicy\.blocksPullToRefresh\(url, homeChartFullscreen\)/);
 assert.match(kotlin,/fun setHomeChartFullscreen\(active: Boolean\)[\s\S]*isHome\(activity\.webView\.url\)[\s\S]*homeChartFullscreen = active/);
 assert.match(kotlin,/onPageStarted[\s\S]*homeChartFullscreen = false/);
});
