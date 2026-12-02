from fastapi import FastAPI, APIRouter

app = FastAPI()
router = APIRouter(prefix="/api")


@app.get("/health")
def health():
    return {"ok": True}


@router.get("/users")
async def list_users():
    return []


@router.get("/users/{user_id}")
async def get_user(user_id: int):
    return {"id": user_id}


@router.post("/users")
async def create_user():
    return {"created": True}


@router.delete("/items/{item_id}")
def delete_item(item_id: str):
    return {"deleted": item_id}


app.include_router(router)
