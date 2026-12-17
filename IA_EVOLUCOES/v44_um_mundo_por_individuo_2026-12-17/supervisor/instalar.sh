#!/bin/bash
# Reinstala o servico (ex.: apos reboot, /etc e efemero). Idempotente.
set -e
D="$(cd "$(dirname "$0")" && pwd)"
cp "$D/braains-v44.service" /etc/systemd/system/braains-v44.service
systemctl daemon-reload
systemctl enable --now braains-v44.service
systemctl --no-pager status braains-v44.service | head -20
