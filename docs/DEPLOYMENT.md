# 🚀 Guia de Deploy em Produção - BR Setups

Este guia explica como fazer o deploy do BR Setups em produção.

## 📋 Índice

1. [Opções de Deploy](#opções-de-deploy)
2. [Pré-requisitos](#pré-requisitos)
3. [Deploy na Vercel (Recomendado)](#deploy-na-vercel-recomendado)
4. [Deploy com Docker](#deploy-com-docker)
5. [Configuração do Supabase Cloud](#configuração-do-supabase-cloud)
6. [Configuração do Cloudflare R2](#configuração-do-cloudflare-r2)
7. [Checklist de Produção](#checklist-de-produção)

---

## Opções de Deploy

| Opção                | Dificuldade     | Custo      | Melhor para                     |
| -------------------- | --------------- | ---------- | ------------------------------- |
| **Vercel**           | ⭐ Fácil        | Gratuito\* | Projetos Next.js, MVP, startups |
| **Docker + VPS**     | ⭐⭐ Médio      | ~$5-20/mês | Controle total, compliance      |
| **Docker + AWS/GCP** | ⭐⭐⭐ Avançado | Variável   | Escala enterprise               |

\*Vercel tem plano gratuito com limites generosos

### Recomendação

Para o BR Setups, recomendo **Vercel** porque:

- ✅ Deploy automático via Git
- ✅ Otimizado para Next.js
- ✅ CDN global incluída
- ✅ SSL automático
- ✅ Preview deployments
- ✅ Plano gratuito suficiente para começar

---

## Pré-requisitos

Antes de começar, você precisa criar contas e configurar:

### 1. Supabase Cloud (Banco de dados + Auth)

- Criar projeto em [supabase.com](https://supabase.com)
- Custo: Gratuito até 500MB de banco

### 2. Cloudflare R2 (Storage de arquivos)

- Criar conta em [cloudflare.com](https://cloudflare.com)
- Custo: Gratuito até 10GB/mês

### 3. Domínio (Opcional mas recomendado)

- Pode usar subdomínio gratuito da Vercel inicialmente

---

## Deploy na Vercel (Recomendado)

### Passo 1: Criar conta na Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Crie conta com GitHub (recomendado)

### Passo 2: Importar projeto

1. Clique em **"Add New Project"**
2. Selecione o repositório `br-setups`
3. Vercel detectará que é um projeto Next.js automaticamente

### Passo 3: Configurar variáveis de ambiente

Na tela de configuração, adicione estas variáveis:

```bash
# Supabase (obrigatório)
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key

# Cloudflare R2 (obrigatório)
R2_ACCOUNT_ID=seu-account-id
R2_ACCESS_KEY_ID=sua-access-key
R2_SECRET_ACCESS_KEY=sua-secret-key
R2_BUCKET_NAME=br-setups
R2_PUBLIC_URL=https://seu-bucket.seu-dominio.com

# App
NEXT_PUBLIC_APP_URL=https://seu-dominio.vercel.app
NEXT_PUBLIC_APP_NAME=BR Setups
NEXT_PUBLIC_ENVIRONMENT=production
```

### Passo 4: Deploy

1. Clique em **"Deploy"**
2. Aguarde o build (2-3 minutos)
3. Acesse a URL gerada

### Passo 5: Configurar domínio (opcional)

1. Em **Settings > Domains**
2. Adicione seu domínio personalizado
3. Configure DNS conforme instruções

### Deploy Automático

A partir de agora, todo push para `main` fará deploy automático:

- Push para `main` → Deploy de produção
- Pull Request → Preview deployment

---

## Deploy com Docker

Se preferir usar Docker em uma VPS (DigitalOcean, AWS, etc.):

### Passo 1: Preparar servidor

```bash
# Instalar Docker
curl -fsSL https://get.docker.com | sh

# Instalar Docker Compose
sudo apt install docker-compose-plugin
```

### Passo 2: Clonar projeto

```bash
git clone https://github.com/seu-usuario/br-setups.git
cd br-setups
```

### Passo 3: Configurar ambiente

```bash
# Copiar template
cp .env.production.example .env.production

# Editar com suas credenciais
nano .env.production
```

### Passo 4: Build e deploy

```bash
# Build da imagem
docker compose -f docker-compose.prod.yml build

# Iniciar
docker compose -f docker-compose.prod.yml up -d

# Ver logs
docker compose -f docker-compose.prod.yml logs -f
```

### Passo 5: Configurar reverse proxy (Nginx)

```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Passo 6: SSL com Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d seu-dominio.com
```

---

## Configuração do Supabase Cloud

### Passo 1: Criar projeto

1. Acesse [supabase.com/dashboard](https://supabase.com/dashboard)
2. Clique em **"New Project"**
3. Preencha:
   - **Name**: br-setups
   - **Database Password**: (guarde em local seguro!)
   - **Region**: South America (São Paulo)

### Passo 2: Rodar migrations

Você pode rodar as migrations de duas formas:

#### Opção A: Via Supabase CLI

```bash
# Conectar ao projeto remoto
npx supabase link --project-ref SEU_PROJECT_REF

# Push das migrations
npx supabase db push
```

#### Opção B: Via SQL Editor

1. No dashboard, vá em **SQL Editor**
2. Copie o conteúdo de `supabase/migrations/001_initial_schema.sql`
3. Execute

### Passo 3: Configurar Auth

1. Vá em **Authentication > URL Configuration**
2. Configure:
   - **Site URL**: `https://seu-dominio.com`
   - **Redirect URLs**: `https://seu-dominio.com/**`

### Passo 4: Obter credenciais

1. Vá em **Settings > API**
2. Copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY`

⚠️ **NUNCA** exponha a `service_role` key no frontend!

---

## Configuração do Cloudflare R2

### Passo 1: Criar bucket

1. Acesse [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Vá em **R2 Object Storage**
3. Clique em **Create bucket**
4. Nome: `br-setups`

### Passo 2: Criar API Token

1. Em **R2 > Manage R2 API Tokens**
2. Clique em **Create API Token**
3. Permissões: **Object Read & Write**
4. Especificar bucket: `br-setups`
5. Copie:
   - **Access Key ID** → `R2_ACCESS_KEY_ID`
   - **Secret Access Key** → `R2_SECRET_ACCESS_KEY`

### Passo 3: Obter Account ID

1. No dashboard principal
2. Copie o **Account ID** da URL ou sidebar
3. → `R2_ACCOUNT_ID`

### Passo 4: Configurar domínio público (opcional)

Para URLs públicas dos arquivos:

1. Em **R2 > seu-bucket > Settings**
2. **Public Access > Custom Domain**
3. Adicione um subdomínio: `files.seu-dominio.com`
4. → `R2_PUBLIC_URL=https://files.seu-dominio.com`

---

## Checklist de Produção

### Antes do deploy

- [ ] Criar projeto no Supabase Cloud
- [ ] Rodar migrations no banco de produção
- [ ] Criar bucket no Cloudflare R2
- [ ] Gerar API tokens do R2
- [ ] Configurar variáveis de ambiente
- [ ] Testar localmente com credenciais de produção

### Configurações de segurança

- [ ] `SUPABASE_SERVICE_ROLE_KEY` nunca exposta no frontend
- [ ] RLS (Row Level Security) ativo em todas as tabelas
- [ ] CORS configurado corretamente no Supabase
- [ ] Rate limiting configurado

### Após o deploy

- [ ] Testar cadastro de usuário
- [ ] Testar login
- [ ] Testar upload de arquivo
- [ ] Testar download de arquivo
- [ ] Testar sistema de rating
- [ ] Verificar emails (se usando SMTP)
- [ ] Monitorar logs de erro

### Variáveis de ambiente necessárias

```bash
# Obrigatórias
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=BR Setups
NEXT_PUBLIC_ENVIRONMENT=production
```

---

## Custos Estimados

### Plano Gratuito (MVP)

| Serviço       | Limite Gratuito           | Suficiente para |
| ------------- | ------------------------- | --------------- |
| Vercel        | 100GB bandwidth/mês       | ~50k visitas    |
| Supabase      | 500MB banco, 1GB storage  | ~10k usuários   |
| Cloudflare R2 | 10GB storage, 1M requests | ~5k setups      |

### Plano Pago (Escala)

| Serviço       | Custo      | Para                     |
| ------------- | ---------- | ------------------------ |
| Vercel Pro    | $20/mês    | Mais recursos, analytics |
| Supabase Pro  | $25/mês    | 8GB banco, backups       |
| Cloudflare R2 | ~$0.015/GB | Storage ilimitado        |

---

## Suporte

Se encontrar problemas:

1. Verifique os logs na Vercel/Docker
2. Confira as variáveis de ambiente
3. Teste as credenciais localmente primeiro
4. Verifique se as migrations rodaram

---

## Próximos Passos

Após o deploy:

1. **Monitoramento**: Configure alertas na Vercel
2. **Analytics**: Adicione Vercel Analytics ou Google Analytics
3. **Backups**: Configure backups automáticos no Supabase
4. **CDN**: Cloudflare já inclui CDN para o R2
5. **SEO**: Configure sitemap e meta tags
