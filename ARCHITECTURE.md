# Architecture & Design Decisions

## 1. How would you scale this to 100k users?
- **Horizontal Scaling:** Run multiple instances of the Node.js backend behind a load balancer (e.g., Nginx, AWS ALB).
- **Database:** Use a managed MongoDB cluster (Atlas). Ensure the `userId` field is indexed (already implemented in the schema) to make user-specific queries (`find`, `aggregate`) fast.
- **Asynchronous LLM Processing:** Currently, the LLM is called synchronously during the `POST /api/journal` request. For 100k users, this would block HTTP threads and cause timeouts. We should move the LLM analysis to a background worker queue (e.g., BullMQ, RabbitMQ). The API would return a `202 Accepted` or save the entry with `status: 'pending'`, and the worker would update the document once the LLM responds.
- **Caching:** Cache the `/insights` endpoint using Redis, invalidating or updating the cache only when a new entry is added.

## 2. How would you reduce LLM cost?
- **Batching:** Instead of analyzing every entry immediately, batch entries at the end of the day and send them in a single prompt if the model supports it.
- **Model Selection:** Use a smaller, cheaper model (like `gemini-2.5-flash` or `gemini-1.5-flash-8b`) for simple emotion extraction, reserving heavier models (like `gemini-pro`) only for complex therapeutic summaries.
- **Truncation:** Limit the text length sent to the LLM. If a user writes a 5000-word essay, truncate it to the first and last 500 words, which usually contain the core emotional sentiment.
- **Analyze Once:** Ensure we only analyze an entry once and store the result in MongoDB (implemented).

## 3. How would you cache repeated analysis?
- **Database Storage:** The primary caching mechanism is storing the `emotion`, `keywords`, and `summary` directly on the `JournalEntry` document in MongoDB.
- **In-Memory/Redis Hash Cache:** I implemented a basic in-memory `Map` in `llmService.ts` that hashes the input text using SHA-256. If a user clicks "Analyze Text Only" multiple times with the exact same text, it returns the cached JSON instantly without hitting the Gemini API. In production, this `Map` would be replaced by Redis with a TTL (Time To Live).

## 4. How would you protect sensitive journal data?
- **Encryption at Rest:** Enable storage-level encryption in MongoDB Atlas. For highly sensitive text, implement Application-Level Encryption (ALE) using libraries like `mongoose-encryption` so the `text` field is encrypted before hitting the database.
- **Encryption in Transit:** Enforce HTTPS/TLS for all API traffic.
- **Authentication & Authorization:** Implement JWT-based authentication (e.g., Auth0, Firebase Auth). Ensure the `userId` in the API routes is extracted from the verified JWT token, not passed blindly in the request body, to prevent IDOR (Insecure Direct Object Reference) attacks.
- **Data Retention:** Implement a policy to auto-delete or anonymize entries older than X years, or provide users a clear "Delete My Data" button.

## Design Choices Made
- **Analysis on Creation (Option A):** I chose to analyze the text immediately upon creation. While it adds latency to the save operation, it provides a better immediate UX for a demo application.
- **Insights Aggregation:** The insights logic uses MongoDB `$aggregate` pipelines. This is much more efficient than fetching all documents into Node.js memory and calculating the stats in JavaScript.
- **Rate Limiting:** Added `express-rate-limit` to protect the LLM endpoints from abuse or accidental infinite loops on the frontend.
- **In-Memory Fallback:** For the purpose of this preview environment, I implemented an in-memory fallback in `db.ts`. If `MONGODB_URI` is missing or fails to connect, the app gracefully falls back to an array store so the UI remains fully functional.
