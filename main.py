from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from datetime import datetime

app = FastAPI()

# MongoDB Connection
client = MongoClient("mongodb://localhost:27017/")
db = client["ecotrack"]
collection = db["activities"]

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Eco Track API is running"}

@app.post("/activity")
def activity(data: dict):
    name = data.get("name")
    distance = data.get("distance", 0)
    electricity = data.get("electricity", 0)

    carbon = (distance * 0.21) + (electricity * 0.5)

    record = {
        "name": name,
        "distance": distance,
        "electricity": electricity,
        "carbon_emission": round(carbon, 2),
        "date": datetime.now().strftime("%d-%m-%Y %H:%M")
    }

    collection.insert_one(record)

    return {
        "name": name,
        "distance": distance,
        "electricity": electricity,
        "carbon_emission": round(carbon, 2),
        "date": datetime.now().strftime("%d-%m-%Y %H:%M")
    }

@app.get("/history")
def history():
    records = []

    for item in collection.find({}, {"_id": 0}):
        records.append(item)

    return records
@app.delete("/delete/{name}")
async def delete_record(name: str):
    result = collection.delete_one({"name": name})

    if result.deleted_count == 0:
        return {"message": "Record not found"}

    return {"message": "Record deleted successfully"}
