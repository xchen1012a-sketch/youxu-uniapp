#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export BROWSER=none
exec pnpm dev:h5
