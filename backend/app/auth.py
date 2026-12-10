from datetime import datetime,timedelta,timezone
from jose import jwt,JWTError
from ldap3 import Server,Connection,SUBTREE
from fastapi import Depends,HTTPException
from fastapi.security import HTTPBearer,HTTPAuthorizationCredentials
from .config import settings
bearer=HTTPBearer(auto_error=False)
def verify_user(username,password):
    if settings.auth_mode.lower()=="dev":
        return username==settings.dev_username and password==settings.dev_password
    required=[settings.ldap_url,settings.ldap_base_dn,settings.ldap_bind_dn,settings.ldap_bind_password]
    if not all(required): raise RuntimeError("LDAP configuration incomplete")
    server=Server(settings.ldap_url)
    with Connection(server,user=settings.ldap_bind_dn,password=settings.ldap_bind_password,auto_bind=True) as c:
        filt=settings.ldap_user_filter.format(username=username.replace("(","\\28").replace(")","\\29"))
        c.search(settings.ldap_base_dn,filt,search_scope=SUBTREE,attributes=["distinguishedName"])
        if len(c.entries)!=1: return False
        dn=c.entries[0].entry_dn
    try:
        with Connection(server,user=dn,password=password,auto_bind=True): return True
    except Exception: return False
def token_for(username):
    exp=datetime.now(timezone.utc)+timedelta(minutes=settings.jwt_expire_minutes)
    return jwt.encode({"sub":username,"exp":exp},settings.jwt_secret,algorithm="HS256")
def user_from_token(creds:HTTPAuthorizationCredentials=Depends(bearer)):
    if not creds: raise HTTPException(401,"Authentication required")
    try: return {"username":jwt.decode(creds.credentials,settings.jwt_secret,algorithms=["HS256"])["sub"]}
    except (JWTError,KeyError): raise HTTPException(401,"Invalid or expired token")
