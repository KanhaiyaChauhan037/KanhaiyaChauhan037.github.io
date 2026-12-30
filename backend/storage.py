"""Saves interview requests: in MongoDB when it is configured, otherwise in a local SQLite file."""
import os
import sqlite3
from pathlib import Path
from threading import Lock
from urllib.parse import quote_plus

PLACEHOLDER="<db_password>"
FIELDS=("id","created_at","name","email","company","role","availability","message")
_client=None
_client_lock=Lock()

class StorageError(Exception):
    pass

def mongo_uri():
    """The Atlas link can stay exactly as copied; the password is filled in (and escaped) from MONGODB_PASSWORD."""
    uri=os.getenv("MONGODB_URI","").strip()
    if PLACEHOLDER in uri:
        password=os.getenv("MONGODB_PASSWORD","")
        return uri.replace(PLACEHOLDER,quote_plus(password)) if password else ""
    return uri

def backend_name():
    if mongo_uri():
        return "mongodb"
    # Vercel does not keep local files, so saving there would silently lose requests.
    return "unavailable" if os.getenv("VERCEL") else "sqlite"

def mongo_client():
    global _client
    with _client_lock:
        if _client is None:
            import certifi
            from pymongo import MongoClient
            _client=MongoClient(mongo_uri(),serverSelectionTimeoutMS=8000,connectTimeoutMS=8000,socketTimeoutMS=10000,
                                maxPoolSize=5,tlsCAFile=certifi.where(),appname="portfolio-api")
        return _client

def collection():
    return mongo_client()[os.getenv("MONGODB_DB","portfolio")]["interview_requests"]

def save_sqlite(record):
    directory=Path(os.getenv("DATA_DIR",str(Path(__file__).parent/"runtime")))
    directory.mkdir(parents=True,exist_ok=True)
    connection=sqlite3.connect(directory/"requests.sqlite3",timeout=5)
    try:
        with connection:
            connection.execute("CREATE TABLE IF NOT EXISTS interview_requests (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT, email TEXT, company TEXT, role TEXT, availability TEXT, message TEXT)")
            connection.execute("INSERT INTO interview_requests VALUES (?,?,?,?,?,?,?,?)",[record[field] for field in FIELDS])
    finally:
        connection.close()

def save_request(record):
    name=backend_name()
    try:
        if name=="mongodb":
            document={field:record[field] for field in FIELDS if field!="id"}
            collection().insert_one({"_id":record["id"],**document})
        elif name=="sqlite":
            save_sqlite(record)
        else:
            raise StorageError("No database is configured.")
    except StorageError:
        raise
    except Exception as error:
        # Only the error type is kept: driver messages can contain connection details.
        raise StorageError(type(error).__name__) from None

if __name__=="__main__":
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).parent/".env")
    if backend_name()!="mongodb":
        raise SystemExit("MongoDB is not set up yet. Add MONGODB_PASSWORD to backend/.env")
    try:
        print(f"Connected to MongoDB. Interview requests saved: {collection().count_documents({})}")
    except Exception as error:
        hints={"OperationFailure":"The username or password is wrong, or the user has no access to this database.",
               "ServerSelectionTimeoutError":"Could not reach the cluster. Allow your IP address in Atlas under Network Access."}
        raise SystemExit(f"Connection failed ({type(error).__name__}). {hints.get(type(error).__name__,'Check MONGODB_URI in backend/.env')}")
