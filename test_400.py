import urllib.request, urllib.error
try:
    print(urllib.request.urlopen('http://localhost:8080/api/jobs').read().decode())
except urllib.error.HTTPError as e:
    print('ERROR:', e.code, e.read().decode())
