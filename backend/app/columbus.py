import httpx
from .config import settings
class ColumbusError(Exception): pass
async def ask(messages):
    if not settings.columbus_base_url: raise ColumbusError("Columbus endpoint is not configured")
    headers={"Content-Type":"application/json"}
    if settings.columbus_api_key:
        headers[settings.columbus_auth_header]=f"{settings.columbus_auth_prefix} {settings.columbus_api_key}".strip()
    payload={"messages":messages,"temperature":0.1}
    if settings.columbus_model: payload["model"]=settings.columbus_model
    url=settings.columbus_base_url.rstrip("/")+"/"+settings.columbus_chat_path.lstrip("/")
    try:
        async with httpx.AsyncClient(timeout=settings.columbus_timeout_seconds,verify=True) as c:
            r=await c.post(url,json=payload,headers=headers); r.raise_for_status(); data=r.json()
    except Exception as e: raise ColumbusError(str(e)) from e
    if isinstance(data.get("answer"),str): return data["answer"]
    if isinstance(data.get("content"),str): return data["content"]
    try: return data["choices"][0]["message"]["content"]
    except (KeyError,IndexError,TypeError): raise ColumbusError("Unknown Columbus response schema; adapt columbus.py")
