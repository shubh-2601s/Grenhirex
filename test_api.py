import urllib.request, urllib.error, json

try:
    req = urllib.request.Request('http://localhost:8080/api/users/login', data=b'{"email":"nidhi@example.com","password":"password"}', headers={'Content-Type': 'application/json'})
    login_res = urllib.request.urlopen(req)
    token = json.loads(login_res.read().decode())['token']

except urllib.error.HTTPError as e:
    if e.code == 403 or e.code == 401:
        # Register a new one
        reg_req = urllib.request.Request('http://localhost:8080/api/users/register', data=b'{"name":"Test","email":"testemp@example.com","password":"password","role":"EMPLOYER"}', headers={'Content-Type': 'application/json'})
        user_res = urllib.request.urlopen(reg_req)
        token = json.loads(user_res.read().decode())['token']
    else:
        print('HTTP ERROR:', e.code, e.read().decode())
        exit(1)

try:
    # Fetch /api/applications/job/1
    auth_req = urllib.request.Request('http://localhost:8080/api/applications/job/1', headers={'Authorization': 'Bearer ' + token})
    res = urllib.request.urlopen(auth_req)
    print("SUCCESS: ", res.read().decode())
except urllib.error.HTTPError as e:
    print('HTTP ERROR DURING GET APPS:', e.code, e.read().decode())
except Exception as e:
    print('ERROR:', e)
