import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {scene} from '../app/src/main/assets/apps/academy/belajar/lab/engine.js';
import {analyzeLiquidityMap} from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';

test('Navigator keeps exactly one structural POI across quotes and retires it at full fill',()=>{
  for(const n of [0,1]){
    const {inputs,map}=scene(n);
    const z=map.poi;
    for(const livePrice of [z.ce,inputs.livePrice,z.ce+0.05]){
      const result=analyzeLiquidityMap({...inputs,livePrice});
      assert.equal(result.zones.length,1);
      assert.equal(result.poi.side,map.bias);
      assert.deepEqual([result.poi.lo,result.poi.hi,result.poi.known],[z.lo,z.hi,z.known]);
    }
    const livePrice=n?z.hi:z.lo;
    const retired=analyzeLiquidityMap({...inputs,livePrice,pending:map.plan});
    assert.equal(retired.poi,null);
    assert.equal(retired.decision.code,'INVALIDATED');
    assert.equal(retired.executionPlan.hasSetup,false);
  }
});

test('NextGen Indicators Viable POI Retains Tested Zones', () => {
  const code = fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js', 'utf8');

  // Invariant: Viable POIs must retain tested zones within active window
  assert.match(code, /const isViablePoi = z => !z\.mitigated \|\| \(z\.tested && \(!z\.endTime \|\| z\.endTime >= lastBarTime - 3600\)\);/);
});
