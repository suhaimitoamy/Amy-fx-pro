"""Synthetic offline fixture for the Exness demo experiment. No network or credentials."""
import datetime as dt
import math
import time
TF={'M1':60,'M3':180,'M5':300,'M10':600,'M15':900,'M30':1800,'H1':3600,'H2':7200,'H4':14400}
def stamp(t):return dt.datetime.fromtimestamp(t,dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')

class FixtureRead:
 """Deterministic synthetic values for private UI testing only; no broker calls."""
 def identity(self):return {'sourceId':'exness-demo-fixture-v1','environment':'demo','isDemo':True,'accountRef':'fixture-only','streamId':'fixture-only','instrument':'XAUUSD','isFixture':True}
 def status(self):return {**self.identity(),'connected':True,'status':'fixture','maskedAccount':'CONTOH','currency':'USD','balance':'500','equity':'500','usedMargin':'0','timeframes':list(TF),'capabilities':{'marketData':True,'trade':False},'sessions':[{'trade_mode':'enabled','week_start_time':'Sun, 00:00:00','week_end_time':'Sat, 23:59:59'}]}
 @property
 def quote(self):
  now=int(time.time()*1000);b=round(3600+math.sin(now/900000)*2,3)
  return {**self.identity(),'bid':b,'ask':round(b+.2,3),'timestamp':now}
 def candles(self,tf,count):
  if tf not in TF or not 1<=count<=999:raise ValueError('Invalid parameters')
  period=TF[tf];now=int(time.time());end=now//period*period;start=end-count*period;rows=[]
  for t in range(start,end+1,period):
   b=3600+math.sin(t/900)*2+math.sin(t/50)*.3
   o=round(b,3);c=round(b+math.sin(t/120)*.1,3);h=round(max(o,c)+.22,3);l=round(min(o,c)-.22,3)
   bid=dict(open=o,high=h,low=l,close=c);ask={k:round(v+.2,3) for k,v in bid.items()}
   rows.append({'time':stamp(t),'bid':bid,'ask':ask,'volume':100})
  return {**self.identity(),'timeframe':tf,'priceType':'both','from':start,'to':end,'serverNow':now,'rows':rows,'historyLimited':False}
 def positions(self):return {**self.identity(),'positions':[],'orders':[],'balance':'500','equity':'500'}
 def history(self):
  d={**self.identity(),'type':'close','direction':'sell','dealId':'fixture-closed-1','positionId':'fixture-position-1','closedAt':stamp(time.time()-3600),'volume':'0.01','price':'3600','profit':'-0.42','currency':'USD','commission':'0','swap':'0'}
  return {**self.identity(),'deals':[d],'hasMore':False}
