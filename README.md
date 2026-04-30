# Base Fast API

O **Base Fast API** é um template de API construído sobre **NestJS**, **Fastify**, e **Prisma ORM** utilizando **PostgreSQL** e **Redis**. Ele provê a fundação robusta para a criação ágil de APIs de domínio específico, concentrando-se diretamente na lógica de negócio sem se preocupar em construir estruturas cruciais do zero.

## O que este template oferece?

- **Autenticação embutida rápida:**
  - Login tradicional JWT (Rotas administrativas).
  - Autenticação Global "Machine-to-Machine" com `X-Admin-Key` e hashing via SHA-256 e Redis Cache.
  - Autenticação "Master Login" escondida.
- **Banco de Dados Relacional Type-Safe:** Prisma ORM configurado sobre PostgreSQL.
- **Camada de Cache Integrada:** Utilizando o ioredis, configurado para alta performance interceptando dados cruciais como validação de tokens e guards.
- **Validação Antecipada com Zod:** A API recusa a ligar caso faltem variáveis obrigatórias, com logging explícito do que deve ser configurado no seu `.env` antes do boot.
- **Estrutura Swagger Auto-gerada:** Você não precisa escrever documentação extra à mão. Sua API administrativa já subirá mapeada com OpenAPI visual em `/docs/admin`.
- **Criptografia NATIVA:** Funcionalidades prontas via `crypto` para guardar credenciais AES-256-GCM.

---

## Como inicializar localmente?

Para inicializar a API em seu ambiente de máquina Windows/Linux *sem Docker*:

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Ajuste suas Variáveis:** Copie `.env.example` para `.env` e ajuste suas senhas/chaves. 
   - Note que o comando `npx prisma migrate dev --name init_base` irá rodar perfeitamente e caso o seu repositório apontado já tenha postgreSQL em execução ele criará o banco.

3. **Suba o Servidor (Desenvolvimento):**
   ```bash
   npm run start:dev
   ```
4. **Testes e Docs:** Aponte para `http://localhost:3001/docs/admin` em seu navegador para testar graficamente.

---

## Como construir e realizar o Deploy em contêineres? (Docker Swarm / Produção)

Este projeto acompanha a pasta `docker/` com suporte multi-stage. 

Quando houver a necessidade de subir na produção, modifique os arquivos `/docker/docker-compose.yaml` com a tag apropriada do seu Github Package (`ghcr.io/seu-usuario/...`).
A lógica do **Docker Entrypoint** automatizará as execuções de Prisma Migrations antes de deixar seu servidor vivo, evitando que os scripts executem repetidas vezes em cada subida de contêiner.

Em seu gerenciador preferido (como Portainer), crie uma **Stack** e insira o nosso `/docker/docker-compose.yaml`. Seu servidor aplicará `cpus` dedicados e a subida com **Zero-Downtime** está pré-configurada!

As integrações CI/CD completas do Github Workflow estão disponíveis na pasta `.github/workflows/`.
