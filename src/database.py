import os
from pymongo import MongoClient
from pymongo.operations import SearchIndexModel
from dotenv import load_dotenv

load_dotenv()


class MongoManager:
    def __init__(self):
        self.client = MongoClient(os.getenv("MONGO_URI"))
        self.db = self.client[os.getenv("DB_NAME")]
        self.collection = self.db[os.getenv("COLLECTION_NAME")]
        self.embedding_dim = int(os.getenv("EMBEDDING_DIM", 1024))

    def get_collection(self):
        return self.collection

    def create_vector_index(self):
        search_index_model = SearchIndexModel(
            definition={
                "fields": [
                    {
                        "type": "vector",
                        "path": "plot_embedding",
                        "numDimensions": self.embedding_dim,
                        "similarity": "cosine",
                    },
                    {"type": "filter", "path": "genres"},
                    {"type": "filter", "path": "year"},
                ]
            },
            name="mood_search_index_2048",
            type="vectorSearch",
        )
        try:
            self.collection.create_search_index(model=search_index_model)
            print(f"Vector index created with {self.embedding_dim} dimensions.")
        except Exception as e:
            print(f"Index status: {e}")