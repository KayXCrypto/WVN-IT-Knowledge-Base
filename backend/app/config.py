from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    jwt_secret:str="CHANGE_ME"
    jwt_expire_minutes:int=480
    cors_origins:str="http://localhost:8080"
    database_url:str="postgresql+psycopg://wvnkb:wvnkb@localhost:5432/wvn_knowledge"
    storage_dir:str="./storage"
    max_upload_mb:int=50
    auth_mode:str="dev"
    dev_username:str="admin"
    dev_password:str="ChangeMe123!"
    ldap_url:str=""
    ldap_base_dn:str=""
    ldap_bind_dn:str=""
    ldap_bind_password:str=""
    ldap_user_filter:str="(sAMAccountName={username})"
    columbus_base_url:str=""
    columbus_chat_path:str="/api/chat"
    columbus_api_key:str=""
    columbus_auth_header:str="Authorization"
    columbus_auth_prefix:str="Bearer"
    columbus_model:str=""
    columbus_timeout_seconds:int=90
    model_config=SettingsConfigDict(env_file=".env",extra="ignore")
settings=Settings()
