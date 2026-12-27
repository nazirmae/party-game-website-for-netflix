#!/bin/sh
# Usage: copy.sh <site-name> <checkout>/app
set -e
site=$1; app=$2; here=$(cd "$(dirname "$0")/.." && pwd)
rm -rf "$app/public" "$app/tests" "$app/src/logic.js" "$app/src/logic.d.ts" "$app/src/protocol.ts" "$app/scripts/check-logic.mjs" "$app/vitest.config.ts"
cp -r "$here/public" "$app/public"
cp "$here"/higgsfield/src/* "$app/src/"
cp "$here/lib/core.mjs" "$app/src/core.mjs"
(cd "$app" && SITE_NAME=$site node "$here/build.mjs")
sed -i 's/bun run check:logic && //; /"check:logic"/d; /"test"/d; /vitest/d; s/\("typecheck": "tsc --noEmit"\),/\1/' "$app/package.json"
sed -i 's/, "vitest.config.ts"//' "$app/tsconfig.json"
