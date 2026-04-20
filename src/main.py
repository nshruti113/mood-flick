import os
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from dotenv import load_dotenv

from src.database import MongoManager
from src.ai import MoodEmbedder

load_dotenv()

app = FastAPI(title="Mood-Based Movie Search API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading database and AI model...")
db = MongoManager()
collection = db.get_collection()
embedder = MoodEmbedder()
print("Ready!")


class MoodSearchRequest(BaseModel):
    mood: str
    limit: int = 5
    min_rating: Optional[float] = None
    genre_filter: Optional[str] = None

    @field_validator("mood")
    @classmethod
    def mood_must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Mood description cannot be empty")
        return v.strip()

    @field_validator("limit")
    @classmethod
    def limit_must_be_reasonable(cls, v):
        if v < 1 or v > 20:
            raise ValueError("Limit must be between 1 and 20")
        return v


@app.get("/")
def health_check():
    return {
        "status": "ok",
        "service": "Mood-Based Movie Search API",
        "model": "voyage-4-nano",
        "embedding_dim": embedder.embedding_dim,
    }


@app.post("/search")
def search_by_mood(request: MoodSearchRequest):
    query_embedding = embedder.embed_query(request.mood)
    if not query_embedding:
        raise HTTPException(status_code=400, detail="Failed to process mood description")

    vector_search_stage = {
        "$vectorSearch": {
            "index": "mood_search_index_2048",
            "path": "plot_embedding",
            "queryVector": query_embedding,
            "numCandidates": 150,
            "limit": request.limit * 2,
        }
    }

    match_stage = {"$match": {}}
    if request.min_rating:
        match_stage["$match"]["imdb_rating"] = {"$gte": request.min_rating}
    if request.genre_filter:
        match_stage["$match"]["genres"] = request.genre_filter

    project_stage = {
        "$project": {
            "_id": 0,
            "title": 1,
            "plot": 1,
            "genres": 1,
            "year": 1,
            "imdb_rating": 1,
            "cast": 1,
            "directors": 1,
            "runtime": 1,
            "poster": 1,
            "mood_match_score": {"$meta": "vectorSearchScore"},
        }
    }

    pipeline = [vector_search_stage]
    if match_stage["$match"]:
        pipeline.append(match_stage)
    pipeline.append(project_stage)
    pipeline.append({"$limit": request.limit})

    try:
        results = list(collection.aggregate(pipeline))
        return {
            "mood_query": request.mood,
            "results_count": len(results),
            "movies": results,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@app.get("/genres")
def get_genres():
    try:
        genres = collection.distinct("genres")
        return {"genres": sorted([g for g in genres if g])}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/examples")
def get_example_queries():
    return {
        "examples": [
            {"mood": "something uplifting after a rough day at work", "category": "Feel Good"},
            {"mood": "I want to cry and have a good emotional release", "category": "Emotional"},
            {"mood": "edge-of-seat thriller I can't pause", "category": "Exciting"},
            {"mood": "slow beautiful film to relax to", "category": "Calm"},
            {"mood": "mind-bending movie that makes you think", "category": "Thought-provoking"},
            {"mood": "nostalgic 80s vibe adventure", "category": "Nostalgic"},
            {"mood": "something to watch with kids on Sunday", "category": "Family"},
            {"mood": "dark and disturbing but artistic", "category": "Art House"},
        ]
    }