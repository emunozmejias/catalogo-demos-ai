#!/bin/sh
set -e
# On first run with empty volume, copy initial applications.json
if [ ! -f /app/data/applications.json ] && [ -f /app/data.initial/applications.json ]; then
  cp /app/data.initial/applications.json /app/data/applications.json
fi
# Ensure nextjs can read/write data (e.g. when volume is mounted)
chown -R nextjs:nodejs /app/data 2>/dev/null || true
exec su-exec nextjs "$@"
