# 🏁 BR Setups

Plataforma para compartilhamento de setups de carros de simuladores de corrida.

![Next.js](https://img.shields.io/badge/Next.js-16+-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)

## ✨ Funcionalidades

- 🔐 **Autenticação** - Cadastro, login e verificação de email
- 📤 **Upload de Setups** - Envie seus setups com validação de arquivos
- 🔍 **Busca Avançada** - Filtre por simulador, carro e pista
- ⭐ **Sistema de Avaliação** - Avalie setups de 1 a 5 estrelas
- ❤️ **Favoritos** - Salve seus setups preferidos
- 👤 **Perfil de Usuário** - Gerencie seus setups e avaliações

## 🛠 Tech Stack

| Categoria          | Tecnologia                       |
| ------------------ | -------------------------------- |
| **Framework**      | Next.js 16+ (App Router)         |
| **Linguagem**      | TypeScript (strict mode)         |
| **Banco de Dados** | Supabase (PostgreSQL)            |
| **Autenticação**   | Supabase Auth                    |
| **Storage**        | Cloudflare R2 / Supabase Storage |
| **Estilização**    | Tailwind CSS + shadcn/ui         |
| **Estado**         | React Query + Zustand            |
| **Validação**      | Zod + React Hook Form            |

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+
- Docker Desktop (para Supabase local)

### Desenvolvimento Local

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/br-setups.git
cd br-setups

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais

# 4. Inicie o Supabase local
npm run supabase:start

# 5. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) 🎉

### Com Docker

```bash
# Inicia Supabase + App com hot-reload
make dev

# Ou passo a passo:
make db-start   # Inicia Supabase
make dev-up     # Inicia app container
```

## 📁 Estrutura do Projeto

```
br-setups/
├── src/
│   ├── app/              # Pages e API routes (Next.js App Router)
│   ├── components/       # Componentes React
│   │   ├── features/     # Componentes por feature
│   │   ├── shared/       # Componentes reutilizáveis
│   │   ├── layout/       # Layout components
│   │   └── ui/           # shadcn/ui components
│   ├── viewmodels/       # MVVM - Lógica de negócio
│   ├── models/           # MVVM - Acesso a dados
│   ├── hooks/            # React hooks customizados
│   ├── lib/              # Serviços, repositórios, utils
│   ├── types/            # TypeScript types
│   └── constants/        # Constantes da aplicação
├── supabase/
│   └── migrations/       # SQL migrations
├── docs/                 # Documentação
└── docker/               # Scripts Docker
```

## 🐳 Docker Commands

| Comando          | Descrição                                 |
| ---------------- | ----------------------------------------- |
| `make dev`       | Inicia ambiente completo (Supabase + App) |
| `make dev-up`    | Inicia apenas o app container             |
| `make dev-down`  | Para o app container                      |
| `make dev-logs`  | Mostra logs do app                        |
| `make db-start`  | Inicia Supabase local                     |
| `make db-stop`   | Para Supabase local                       |
| `make db-reset`  | Reset do banco de dados                   |
| `make db-studio` | Abre Supabase Studio                      |
| `make prod`      | Build e inicia produção                   |

## 🌐 Deploy

### Vercel (Recomendado)

1. Importe o repositório em [vercel.com](https://vercel.com)
2. Configure as variáveis de ambiente
3. Deploy! ✨

Veja o guia completo: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

### Docker

```bash
# Build e inicia produção
make prod

# Ou com docker-compose
docker compose -f docker-compose.prod.yml up -d
```

## ⚙️ Variáveis de Ambiente

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

# App
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=BR Setups
NEXT_PUBLIC_ENVIRONMENT=development
```

Veja [.env.example](.env.example) para mais detalhes.

## 📚 Documentação

| Documento                                         | Descrição                     |
| ------------------------------------------------- | ----------------------------- |
| [LOCAL_DEVELOPMENT.md](docs/LOCAL_DEVELOPMENT.md) | Guia de desenvolvimento local |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md)               | Guia de deploy em produção    |
| [docker/README.md](docker/README.md)              | Documentação Docker           |
| [AI_implementation.md](docs/AI_implementation.md) | Guia de implementação         |

## 🏗 Arquitetura

O projeto segue o padrão **MVVM** (Model-View-ViewModel):

- **View** (Components) - Renderização apenas, sem lógica
- **ViewModel** (Hooks) - Lógica de negócio e estado
- **Model** (Services) - Acesso a dados e API

Backend segue **Layered Architecture**:

```
API Route → Service → Repository → Database
```

## 📝 Scripts NPM

```bash
npm run dev          # Desenvolvimento
npm run build        # Build de produção
npm run start        # Inicia produção
npm run lint         # Linter
npm run supabase:start  # Inicia Supabase local
npm run supabase:stop   # Para Supabase local
npm run supabase:reset  # Reset do banco
```

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

---

Feito com ❤️ para a comunidade de sim racing 🏎️
