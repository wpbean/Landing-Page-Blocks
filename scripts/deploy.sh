#!/usr/bin/env bash
# Instant deploy of the local working copy to the live server (no commit needed).
# Usage: npm run deploy            (builds, then syncs)
#        npm run deploy -- --dry   (show what would change, no upload)
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .deploy.env ]; then
  echo "Missing .deploy.env — copy .deploy.env.example and fill it in." >&2
  exit 1
fi
# shellcheck disable=SC1091
source .deploy.env
: "${SSH_HOST:?}" "${SSH_USER:?}" "${DEPLOY_PATH:?}"
SSH_PORT="${SSH_PORT:-22}"

case "$DEPLOY_PATH" in
  */landing-page-blocks|*/landing-page-blocks/) ;;
  *) echo "DEPLOY_PATH must point to .../wp-content/plugins/landing-page-blocks" >&2; exit 1 ;;
esac

DRY=""
[ "${1:-}" = "--dry" ] && DRY="--dry-run"

npm run build
SSH_CMD="ssh -p $SSH_PORT"
[ -n "${SSH_KEY:-}" ] && SSH_CMD="$SSH_CMD -i $SSH_KEY"

if [ -z "$DRY" ]; then
  # Back up the live plugin first (keeps the 10 most recent in ~/backups/landing-page-blocks)
  $SSH_CMD "$SSH_USER@$SSH_HOST" \
    "D='${DEPLOY_PATH%/}'; B=~/backups/landing-page-blocks; mkdir -p \$B && \
     tar -czf \$B/\$(date +%Y%m%d-%H%M%S).tar.gz -C \$(dirname \$D) \$(basename \$D) && \
     ls -1t \$B/*.tar.gz | tail -n +11 | xargs -r rm -f"
fi

rsync -avz --delete $DRY --exclude-from=.distignore -e "$SSH_CMD" \
  ./ "$SSH_USER@$SSH_HOST:${DEPLOY_PATH%/}/"
[ -n "$DRY" ] && echo "Dry run only — nothing uploaded." || echo "Deployed to $SSH_HOST:$DEPLOY_PATH"
