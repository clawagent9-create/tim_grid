#!/bin/sh
set -e

# Uses `db push` (schema sync) rather than `migrate deploy` so this works
# without a committed prisma/migrations history — fine for this project's
# local-dev scope. If you later adopt versioned migrations (`prisma migrate
# dev` locally, commit prisma/migrations/), switch this to `migrate deploy`.
echo "Syncing database schema..."
npx prisma db push --skip-generate --accept-data-loss

exec "$@"
