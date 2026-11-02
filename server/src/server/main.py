from fastapi import FastAPI

app = FastAPI(title="TALK2BIZZ API")

@app.get("/")
def home():
    return {"message": "TALK2BIZZ Backend Running"}

@app.get("/api/users")
def get_users():
    return [
        {"id": 1, "name": "Hamza"},
        {"id": 2, "name": "Ali"}
    ]