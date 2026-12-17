import { backfillAdaptivePlaybookTrades } from './adaptive-playbook-engine.js';
import { createIndicatorReader } from './mapping-inputs.js';
self.onmessage = ({data}) => {
  self.postMessage(backfillAdaptivePlaybookTrades({...data, indicatorsAt:createIndicatorReader()}));
};
