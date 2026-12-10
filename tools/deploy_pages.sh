#!/bin/sh
# Publishes the built site to the gh-pages branch of ArvtekEarn/eu-style-check (GitHub Pages turns on by itself
# when a public repo gets a gh-pages branch). Never force-pushes: each deploy is a new commit on gh-pages.
# Needs $GH_TOKEN and $GH_OWNER in the environment. Usage: tools/deploy_pages.sh
set -eu
cd "$(dirname "$0")/.."
PROJ=$(pwd)
REPO="${DEPLOY_REPO:-https://github.com/${GH_OWNER:-ArvtekEarn}/eu-style-check.git}"   # DEPLOY_REPO: for testing
CRED='!f(){ echo username=x-access-token; echo "password=$GH_TOKEN"; }; f'
node --test tests/ >/dev/null || { echo "unit tests fail: not deploying" >&2; exit 1; }
node tools/build_site.mjs
T=$(mktemp -d)
git -c credential.helper="$CRED" clone -q "$REPO" "$T/repo"
cd "$T/repo"
if git ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then
  git checkout -q gh-pages
else
  git checkout -q --orphan gh-pages
fi
git rm -rq --ignore-unmatch . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R "$PROJ/dist/." .
git add -A
git -c user.name="ArvtekEarn" -c user.email="arvtekearn@users.noreply.github.com" commit -qm "site: build $(date -u +%Y-%m-%dT%H:%MZ)" || { echo "nothing changed"; exit 0; }
git -c credential.helper="$CRED" push -q origin gh-pages
echo "pushed gh-pages; live in ~1 min at https://arvtekearn.github.io/eu-style-check/"
