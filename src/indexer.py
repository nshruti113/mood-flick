import os
from datasets import load_dataset
from src.database import MongoManager
from src.ai import MoodEmbedder


def extract_year(date_str):
    if not date_str:
        return None
    try:
        if isinstance(date_str, dict) and "$date" in date_str:
            from datetime import datetime
            ts = date_str["$date"].get("$numberLong", 0)
            return datetime.fromtimestamp(int(ts) / 1000).year
        return int(str(date_str)[:4])
    except Exception:
        return None


def run_indexing():
    print("=" * 60)
    print("MOOD-BASED MOVIE SEARCH - INDEXING")
    print("=" * 60)

    print("\n[1/6] Connecting to MongoDB...")
    db = MongoManager()
    collection = db.get_collection()
    print("Connected")

    print("\n[2/6] Loading Voyage-4-nano from Hugging Face Hub...")
    embedder = MoodEmbedder()
    print("Model ready")

    print("\n[3/6] Downloading movie dataset from Hugging Face...")
    dataset = load_dataset("MongoDB/embedded_movies", split="train")
    print(f"Downloaded {len(dataset)} movies")

    sample_size = min(500, len(dataset))
    sample_data = dataset.shuffle(seed=42).select(range(sample_size))

    print(f"\n[4/6] Processing {sample_size} movies...")
    collection.delete_many({})
    print("Cleared existing data")

    movies_to_embed = []
    plots_to_embed = []

    for item in sample_data:
        plot = item.get("plot", "")
        if not plot or len(plot) < 50:
            continue

        movie = {
            "title": item.get("title", "Unknown"),
            "plot": plot,
            "genres": item.get("genres", []),
            "year": extract_year(item.get("released")),
            "runtime": item.get("runtime"),
            "cast": item.get("cast", [])[:5],
            "directors": item.get("directors", []),
            "imdb_rating": (
                item.get("imdb", {}).get("rating")
                if isinstance(item.get("imdb"), dict)
                else None
            ),
            "poster": item.get("poster", None),
        }
        movies_to_embed.append(movie)
        plots_to_embed.append(plot)

    print(f"  Found {len(movies_to_embed)} movies with valid plots")

    print("\n[5/6] Generating embeddings with Voyage-4-nano...")
    embeddings = embedder.embed_documents_batch(plots_to_embed)

    for movie, embedding in zip(movies_to_embed, embeddings):
        movie["plot_embedding"] = embedding

    if movies_to_embed:
        print(f"\n  Inserting {len(movies_to_embed)} movies into MongoDB...")
        collection.insert_many(movies_to_embed)
        print(f"Inserted {len(movies_to_embed)} movies")

    print("\n[6/6] Creating vector search index...")
    db.create_vector_index()

    print("\n" + "=" * 60)
    print("INDEXING COMPLETE!")
    print(f"  Movies indexed: {len(movies_to_embed)}")
    print(f"  Embedding dimensions: {embedder.embedding_dim}")
    print("=" * 60)


if __name__ == "__main__":
    run_indexing()