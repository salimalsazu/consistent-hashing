# Prisma + Express + Consistent Hashing (3 Postgres shards)

This project demonstrates **User sharding across 3 Postgres databases** (self-managed on EC2) using **consistent hashing**.

## Setup
```bash
yarn install
cp .env.example .env
```

Fill `.env` with real URLs:
- `DATABASE_URL_SHARD_A`
- `DATABASE_URL_SHARD_B`
- `DATABASE_URL_SHARD_C`

## Prisma
Generate client:
```bash
yarn prisma:generate
```

Apply schema to ALL shards (after you create the `app` database on each shard):
```bash
yarn migrate:all
```

## Run
```bash
yarn dev
```

## Test
Create:
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"id":"1","email":"u1@test.com","name":"User 1"}'
```

Read:
```bash
curl http://localhost:3000/users/1
```

## Notes
- Shard key: `User.id` (stable)
- Cross-shard analytics require querying all shards and aggregating in the app.
