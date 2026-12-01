#!/usr/bin/env bash
# Deploy via git: build locally, commit build/, push to GitHub, then `git pull` on the live server.
# Usage: npm run deploy
#
# The live plugin folder is a sparse git checkout (only runtime files) whose git data lives
# outside the web root in ~/repos/landing-page-blocks.git. It is set up automatically on first run.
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
BRANCH="${DEPLOY_BRANCH:-main}"
REPO_URL="${REPO_URL:-$(git remote get-url origin)}"

case "$DEPLOY_PATH" in
  */landing-page-blocks|*/landing-page-blocks/) ;;
  *) echo "DEPLOY_PATH must point to .../wp-content/plugins/landing-page-blocks" >&2; exit 1 ;;
esac

if [ "$(git rev-parse --abbrev-ref HEAD)" != "$BRANCH" ]; then
  echo "Switch to '$BRANCH' before deploying." >&2
  exit 1
fi
if [ -n "$(git status --porcelain -- . ':!build')" ]; then
  echo "Uncommitted changes — commit them first, then run the deploy again:" >&2
  git status --short -- . ':!build' >&2
  exit 1
fi

# 1. Build and commit the compiled output (the server has no Node)
npm run build
git add -A build
if ! git diff --cached --quiet; then
  git commit -q -m "Build for deploy"
  echo "Committed updated build/."
fi

# 2. Push
git push origin "$BRANCH"

# 3. Back up the live plugin, then pull on the server
SSH=(ssh -p "$SSH_PORT")
[ -n "${SSH_KEY:-}" ] && SSH+=(-i "$SSH_KEY")

"${SSH[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "${DEPLOY_PATH%/}" "$REPO_URL" "$BRANCH" <<'REMOTE'
set -euo pipefail
D="$1"; URL="$2"; BRANCH="$3"
GITDIR="$HOME/repos/landing-page-blocks.git"
B="$HOME/backups/landing-page-blocks"

mkdir -p "$B"
tar -czf "$B/$(date +%Y%m%d-%H%M%S).tar.gz" -C "$(dirname "$D")" "$(basename "$D")"
ls -1t "$B"/*.tar.gz | tail -n +11 | xargs -r rm -f

cd "$D"
if [ ! -e .git ]; then
  echo "First run: turning $D into a git checkout"
  mkdir -p "$(dirname "$GITDIR")"
  git init -q --separate-git-dir="$GITDIR" -b "$BRANCH" .
  git remote add origin "$URL"
  git sparse-checkout set --no-cone /build/ /includes/ /landing-page-blocks.php /README.md
  git fetch -q origin "$BRANCH"
  git reset -q --hard "origin/$BRANCH"
  git branch -q --set-upstream-to="origin/$BRANCH"
else
  git pull --ff-only -q origin "$BRANCH"
fi
echo "Live is at: $(git log -1 --format='%h %s')"
REMOTE

echo "Deployed to $SSH_HOST:$DEPLOY_PATH"
