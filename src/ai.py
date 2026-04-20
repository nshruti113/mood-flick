import os
import torch
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

load_dotenv()


class MoodEmbedder:
    def __init__(self):
        model_name = os.getenv("MODEL_NAME", "voyageai/voyage-4-nano")
        self.embedding_dim = int(os.getenv("EMBEDDING_DIM", 1024))
        print(f"Loading {model_name} from Hugging Face Hub...")

        if torch.cuda.is_available():
            self.model = SentenceTransformer(
                model_name,
                trust_remote_code=True,
                truncate_dim=self.embedding_dim,
                model_kwargs={
                    "attn_implementation": "flash_attention_2",
                    "torch_dtype": torch.bfloat16,
                },
            )
            print("Model loaded on GPU with Flash Attention 2")
        else:
            self.model = SentenceTransformer(
                model_name,
                trust_remote_code=True,
                truncate_dim=self.embedding_dim,
            )
            print("Model loaded on CPU")

        print(f"Embedding dimension: {self.embedding_dim}")

    def embed_query(self, mood_description: str) -> list:
        if not mood_description:
            return []
        embedding = self.model.encode_query(mood_description)
        return embedding.tolist()

    def embed_document(self, plot: str) -> list:
        if not plot:
            return []
        embedding = self.model.encode_document(plot)
        return embedding.tolist()

    def embed_documents_batch(self, plots: list[str], batch_size: int = 32) -> list:
        embeddings = self.model.encode_document(
            plots,
            batch_size=batch_size,
            show_progress_bar=True,
        )
        return [emb.tolist() for emb in embeddings]