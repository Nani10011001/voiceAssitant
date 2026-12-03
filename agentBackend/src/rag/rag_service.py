
import os
import logging
import threading
from pathlib import Path

from dotenv import load_dotenv
from llama_parse import LlamaParse
from llama_index.core import (
    Settings,
    VectorStoreIndex,
    StorageContext,
    load_index_from_storage,
)
from llama_index.embeddings.google_genai import GoogleGenAIEmbedding

load_dotenv()

logger = logging.getLogger(__name__)

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
EMBEDDING_MODEL = "gemini-embedding-001"

if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY is missing")

Settings.embed_model = GoogleGenAIEmbedding(
    model_name=EMBEDDING_MODEL,
    api_key=GOOGLE_API_KEY,
)


class rag_service:

    def __init__(self, api_key: str, persist_dir: str, file_path: str):

        if not api_key:
            raise ValueError("llamaparse API key is missing")

        self.api_key = api_key
        self.persist_dir = Path(persist_dir) / EMBEDDING_MODEL
        self.file_path = Path(file_path)

        if not self.file_path.is_file():
            raise FileNotFoundError(
                f"Brochure PDF not found: {self.file_path}"
            )

        # Create the storage folder if it doesn't exist.
        self.persist_dir.mkdir(parents=True, exist_ok=True)

        # Don't build or load the index during application startup.
        self.index = None

        # Prevent multiple simultaneous index builds.
        self._lock = threading.Lock()

    def load_pdf_parser(self):

        parser = LlamaParse(
            api_key=self.api_key,
            result_type="markdown",
        )

        documents = parser.load_data(
            file_path=[str(self.file_path)]
        )

        if not documents or not documents[0].text.strip():
            raise ValueError("Parsed brochure is empty")

        logger.info("Parsed %d documents", len(documents))

        return documents

    def load_or_build_index(self):

        docstore_path = self.persist_dir / "docstore.json"
        if docstore_path.exists():
            logger.info("Loading existing RAG index")

            storage_context = StorageContext.from_defaults(
                persist_dir=str(self.persist_dir)
            )

            return load_index_from_storage(storage_context)

        logger.info("No existing index. Building RAG index...")

        documents = self.load_pdf_parser()

        index = VectorStoreIndex.from_documents(
            documents,
            show_progress=True,  )

        index.storage_context.persist(
            persist_dir=str(self.persist_dir)
        )

        logger.info("RAG index successfully persisted")

        return index

    def get_index(self):

        if self.index is not None:
            return self.index

        with self._lock:

            # Check again after acquiring the lock.
            if self.index is None:
                self.index = self.load_or_build_index()

        return self.index

    def get_query_engine(self, top_k: int = 3):

        index = self.get_index()

        return index.as_retriever(
            similarity_top_k=top_k
        )

    def get_context_text(self, query: str, top_k: int = 3):

        retriever = self.get_query_engine(top_k)

        nodes = retriever.retrieve(query)

        if not nodes:
            return "No relevant information found in the brochure."

        return "\n\n".join(
            node.get_content() for node in nodes
        )
