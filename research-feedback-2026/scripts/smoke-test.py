"""Integration checks for an isolated local preview; creates local test responses only."""
import urllib.request, urllib.error, json, uuid
BASE='http://127.0.0.1:4173'
def call(path,body=None,admin=False,origin=BASE):
 headers={'Origin':origin}
 if admin:headers['Cookie']='__sites_local_auth=1'
 if body is not None:headers['Content-Type']='application/json'
 req=urllib.request.Request(BASE+path,data=json.dumps(body).encode() if body is not None else None,headers=headers)
 try:
  with urllib.request.urlopen(req) as r:return r.status,r.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
for p in ['/','/s/web3','/s/minigames','/s/ai-hardware','/admin']:
 assert call(p)[0]==200,p
for p in ['/api/admin/responses','/api/admin/export']:
 assert call(p)[0]==403,p
assert call('/api/admin/settings',{'slug':'web3','closed':True})[0]==403
before=json.loads(call('/api/admin/responses',admin=True)[1])['total']
for slug,option in [('web3','资金侧调研（家办）'),('minigames','Rezona 公司调研'),('ai-hardware','医疗可穿戴设备行业探索')]:
 body={'id':str(uuid.uuid4()),'survey':slug,'answers':{'q1':'满意','q2':'有重要参考价值','q3':[option],'q4':['响应更快'],'q5':'=TEST integration, 中文 "引号"\n第二行'}}
 assert call('/api/submit',body,origin='https://other.invalid')[0]==403
 assert call('/api/submit',{**body,'answers':{}})[0]==400
 assert call('/api/submit',body)[0]==201
 assert call('/api/submit',body)[0]==200
 status,csv=call('/api/admin/export?survey='+slug,admin=True)
 assert status==200 and csv.startswith(b'\xef\xbb\xbf') and "'=TEST" in csv.decode()
 assert call('/api/admin/settings',{'slug':slug,'closed':True},admin=True)[0]==200
 body['id']=str(uuid.uuid4())
 assert call('/api/submit',body)[0]==409
 assert call('/api/admin/settings',{'slug':slug,'closed':False},admin=True)[0]==200
results=json.loads(call('/api/admin/responses',admin=True)[1])
assert results['total']==before+3
assert all(any(r['survey']==s for r in results['responses']) for s in ['web3','minigames','ai-hardware'])
print('PASS: public pages; anonymous access denied; three surveys stored; retry deduplication; input validation; origin checks; CSV encoding/formula escaping; pause/resume')
