#!/bin/sh
# Entrypoint do container Base Fast API
# 1. Aplica migrations pendentes (Prisma Advisory Lock garante que só 1 réplica migra por vez no Swarm)
# 2. Inicia a API

set -e

echo "▶ Aplicando migrations no schema BaseFastAPI..."
node node_modules/.bin/prisma migrate deploy

echo "▶ Iniciando Base Fast API..."
exec node dist/main.js
