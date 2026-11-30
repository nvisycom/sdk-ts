#!/usr/bin/env sh
# Decide whether this package version is safe to `npm publish --dry-run`.
#
# Only a release PR bumps the version; a version already on npm would make the
# dry run fail on the collision, so publish only when the version is confirmed
# absent (a clean 404). Any other registry error is inconclusive, so skip rather
# than run a dry run doomed to the same fault.
#
# Usage: check-unpublished.sh
#
# Writes `unpublished=true|false` to $GITHUB_OUTPUT when set (CI); always prints
# the decision too, so it can be run and tested locally. Exit status is 0 in all
# three cases — "inconclusive" is a skip, not a failure.
set -eu

name=$(node -p "require('./package.json').name")
version=$(node -p "require('./package.json').version")

emit() {
	if [ -n "${GITHUB_OUTPUT:-}" ]; then
		echo "unpublished=$1" >>"$GITHUB_OUTPUT"
	fi
	echo "unpublished=$1"
}

if out=$(npm view "${name}@${version}" version 2>&1); then
	echo "Version ${version} already on npm; skipping dry run."
	emit false
elif printf '%s' "$out" | grep -q 'E404'; then
	echo "Version ${version} not on npm; will dry-run publish."
	emit true
else
	echo "::warning::Could not confirm whether ${version} is published; skipping dry run."
	printf '%s\n' "$out"
	emit false
fi
