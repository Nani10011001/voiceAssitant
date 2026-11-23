import json
import logging

from upstash_redis.asyncio import Redis

logger = logging.getLogger(__name__)


class RedisServer:
    def __init__(self, url: str, api_key: str):
        if not api_key or not url:
            raise ValueError("Redis URL and API key are required")

        self.api_key = api_key
        self.url = url
        self.redis = Redis(url=self.url, token=self.api_key)

    async def redis_set(
        self,
        session_id: str,
        message: str,
        role: str,
        ttl: int = 1800,
    ) -> None:
        try:
            key = f"session:{session_id}"
            serialized_message = json.dumps({"role": role, "content": message})
            pipe = self.redis.pipeline()
            pipe.rpush(key, serialized_message)
            pipe.expire(key, ttl)
            await pipe.exec()
        except Exception:
            logger.exception("Failed to store conversation message in Redis")
            raise

    async def redis_get(
        self,
        session_id: str,
        limit: int = 20,
    ) -> list[dict[str, str]]:
        if limit <= 0:
            raise ValueError("Conversation history limit must be positive")
        try:
            key = f"session:{session_id}"
            stored_messages = await self.redis.lrange(key, -limit, -1)
            messages = []
            for stored_message in stored_messages:
                if isinstance(stored_message, str):
                    try:
                        stored_message = json.loads(stored_message)
                    except json.JSONDecodeError:
                        logger.warning("Skipping malformed Redis conversation entry")
                        continue

                if not isinstance(stored_message, dict):
                    logger.warning("Skipping invalid Redis conversation entry")
                    continue

                role = stored_message.get("role")
                content = stored_message.get("content", stored_message.get("message"))
                if role == "ai":
                    role = "assistant"
                if role in {"user", "assistant"} and isinstance(content, str):
                    messages.append({"role": role, "content": content})
                else:
                    logger.warning("Skipping invalid Redis conversation entry")
            return messages
        except Exception:
            logger.exception("Failed to retrieve conversation history from Redis")
            raise

    async def redis_delete(self, session_id: str) -> None:
        key = f"session:{session_id}"
        await self.redis.delete(key)