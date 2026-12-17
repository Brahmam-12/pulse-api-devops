# Pulse – Node.js services

| Service | What it does |
| --- | --- |
| `api/` | REST API: signup/login (JWT), role-based access (admin, editor, viewer), monitors CRUD, health, readiness, Prometheus metrics |
| `worker/` | Every minute, queues a check for each active monitor (BullMQ + Redis), requests the URL with a timeout and stores status + latency in Postgres |

## Run locally

```bash
# 1. Start Postgres and Redis (from the repo root)
docker compose -f docker-compose.dev.yml up -d

# 2. API
cd app/api
cp .env.example .env          # then set a real JWT_SECRET
npm install
npm run migrate               # creates tables
npm run seed:admin            # creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                   # http://localhost:3000

# 3. Worker (new terminal)
cd app/worker
cp .env.example .env
npm install
npm run dev
```

## Try it

```bash
curl -X POST localhost:3000/auth/signup -H 'content-type: application/json' -d '{"email":"me@test.com","password":"Password123"}'
TOKEN=$(curl -s -X POST localhost:3000/auth/login -H 'content-type: application/json' -d '{"email":"me@test.com","password":"Password123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
curl -X POST localhost:3000/monitors -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"name":"Google","url":"https://www.google.com"}'
# wait a minute for the worker, then:
curl localhost:3000/monitors/1 -H "authorization: Bearer $TOKEN"
curl localhost:3000/monitors/1/stats -H "authorization: Bearer $TOKEN"
```

## Tests

`npm test` in each service (Postgres and Redis are mocked; no services needed).

## Roles

| | admin | editor | viewer |
| --- | --- | --- | --- |
| Read monitors | all | own | own |
| Create / delete monitors | any | own | no (403) |
| `/admin/users`, change roles | yes | no | no |

## Still to do (your Week 1 tasks)

- Day 4: load ~100k rows into `checks`, `EXPLAIN ANALYZE` the "last 20 checks" query, add `002_checks_index.sql` with an index on `(monitor_id, checked_at DESC)`, compare.
- Day 5: Dockerfiles (multi-stage, non-root, `CMD ["node", ...]`) and a full `docker-compose.yml`; break it on purpose.
- Integration tests against a real Postgres (Testcontainers or the compose DB).
