#!/bin/sh
# Copies the checker into the skill folder and regenerates the rules table. Run after any change to lib/.
set -e
cd "$(dirname "$0")/.."
S=skill/eu-style-check
rm -rf $S/scripts && mkdir -p $S/scripts/lib/vendor $S/reference
cp lib/check.js lib/rules.js lib/rules_fr.js lib/docx.js $S/scripts/lib/
cp lib/vendor/fflate.js lib/vendor/fflate.LICENSE $S/scripts/lib/vendor/
cp cli.mjs $S/scripts/eu-style-check.mjs
printf '{"type":"module"}\n' > $S/scripts/package.json
node cli.mjs rules > $S/reference/rules.md
node cli.mjs rules --lang fr > $S/reference/rules_fr.md
echo "skill built: $(ls $S/scripts/lib | wc -l) lib files, $(($(wc -l < $S/reference/rules.md)-2)) rules"
