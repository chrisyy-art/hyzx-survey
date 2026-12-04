"""Deletion integration tests; only creates and deletes its own local fixture."""
import json,uuid,urllib.request,urllib.error
BASE='http://127.0.0.1:4173'
def request(path,method='GET',data=None,admin=False,origin=BASE):
 headers={'Origin':origin,'Content-Type':'application/json'}
 if admin:headers['Cookie']='__sites_local_auth=1'
 req=urllib.request.Request(BASE+path,method=method,data=json.dumps(data).encode() if data is not None else None,headers=headers)
 try:
  with urllib.request.urlopen(req) as r:return r.status,r.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
def records():return json.loads(request('/api/admin/responses',admin=True)[1])
before=records();test_id=str(uuid.uuid4())
body={'id':test_id,'survey':'web3','answers':{'q1':'满意','q2':'有重要参考价值','q3':['资金侧调研（家办）'],'q4':['响应更快'],'q5':'DELETE_TEST_'+test_id}}
assert request('/api/submit','POST',body)[0]==201
assert records()['total']==before['total']+1
for admin,origin in [(False,BASE),(True,'https://other.invalid')]:
 assert request('/api/admin/responses','DELETE',{'id':test_id},admin,origin)[0]==403
assert records()['total']==before['total']+1
assert request('/api/admin/responses','DELETE',{'id':"' OR 1=1 --"},True)[0]==400
assert request('/api/admin/responses','DELETE',{'id':test_id},True)[0]==200
after=records();assert after['total']==before['total']
assert {r['id'] for r in after['responses']}=={r['id'] for r in before['responses']}
assert test_id not in request('/api/admin/export',admin=True)[1].decode()
assert request('/api/admin/responses','DELETE',{'id':test_id},True)[0]==404
print('PASS: administrator-only delete; cross-origin blocked; invalid IDs rejected; exact fixture removed; other records preserved; counts/export updated; repeat delete returns 404')
