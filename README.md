# Nike Ops Studio — Agentic E-Commerce Admin & Inventory Management System

A full-stack, production-structured **Agentic E-Commerce Admin & Inventory Management Platform** built for Nike D2C internal operations. Combines a modern React/TypeScript enterprise console, Express + MongoDB/Mongoose backend, Google Gemini structured function calling, scoped Agent JSON APIs, Excel/CSV pipelines, and an official TypeScript MCP server.

> **Data Disclaimer**: Product records and sales transactions included in the seed dataset are clearly identified **sample D2C data** created for technical evaluation and do not represent actual Nike financial figures.

---

## Key Features

- **Admin Dashboard & Analytics**: Live KPIs, monthly sample revenue trends, category inventory distribution, low/out-of-stock alerts, recent transactions, and audit logs.
- **Product & Inventory Management**: Full CRUD, multi-filter search & sorting, stock-in / stock-out / cycle count adjustments, automatic status calculation, and movement ledger.
- **Excel & CSV Pipelines**: Upload `.xlsx` / `.csv` inventory and sales files with row-level Zod validation error reporting; export formatted `.xlsx` and `.csv` reports.
- **Human Auth & RBAC**: JWT authentication + `bcryptjs` hashing with **Admin**, **Inventory Manager**, and **Analyst** roles enforced on both backend routes and UI controls.
- **AI Operations Assistant (Gemini)**: Natural-language prompt interface powered by `@google/genai` (`gemini-4-hydrogen`) with strict function calling, RBAC checks, human confirmation gates for mutations, inline Recharts dashboards, and prompt-triggered Excel exports/uploads.
- **Agent-Ready JSON API**: Dedicated `/api/agent/*` endpoints authenticated via SHA-256 hashed `nk_agent_...` API keys with granular permission scopes and key revocation.
- **Official TypeScript MCP Server**: Standalone `@modelcontextprotocol/sdk` server exposing 7 authenticated tools (`get_products`, `get_product_details`, `check_inventory`, `get_low_stock_products`, `update_inventory`, `get_sales_report`, `get_analytics_summary`).

---

## System Architecture

```text
Admin Dashboard (React/Vite) ──▶ Express Backend (:3000) ──▶ MongoDB (Mongoose)
                                         ▲
AI Assistant Prompt ──▶ Gemini API ──────┤ (Validated Function Calling + RBAC)
                                         │
External AI Agent ────▶ /api/agent/* ────┤ (SHA-256 x-agent-key + Scoped Perms)
                                         │
MCP Client (Claude/CLI) ─▶ MCP Server ───┘ (7 Typed Tools over Stdio)
```

See [docs/architecture.md](docs/architecture.md) and [docs/auth-rbac.md](docs/auth-rbac.md) for full details.

---

## Project Structure

```text
├── server.ts                  # Full-stack Express + Vite entry point (port 3000)
├── backend/src/
│   ├── app.ts                 # Security middleware, rate limiting & Express router assembly
│   ├── config/                # env.ts, db.ts (Atlas + embedded fallback), seed.ts
│   ├── models/                # Mongoose schemas (User, Product, InventoryLog, Sale, Agent, AuditLog)
│   ├── middleware/            # JWT RBAC & SHA-256 Agent authentication
│   ├── routes/                # Auth, Products, Inventory, Sales, Excel, AI, Admin, Agent APIs
│   ├── services/              # ecommerceService.ts & aiAssistantService.ts
│   └── utils/                 # Password hashing, JWT, SHA-256 keys, regex/URL sanitization
├── src/                       # React + Vite + Tailwind + Recharts Admin Frontend
│   ├── components/            # ProductThumbnail, StatusText
│   ├── layouts/               # DashboardLayout (9-section sidebar + top bar)
│   ├── pages/                 # Overview, Products, Inventory, Sales, AI Assistant, Analytics, Agents, Users, Settings
│   ├── services/              # In-memory Bearer API client & protected file downloader
│   └── types/                 # Shared TypeScript interfaces
├── mcp-server/src/            # Official TypeScript MCP Server (7 tools + auth client)
├── sample-data/               # products.csv, inventory.xlsx, sales.csv
└── docs/                      # architecture.md, auth-rbac.md, setup-prompt.md
```

---

## Setup & Local Execution

### 1. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Set `GEMINI_API_KEY` (required for the AI Assistant). Leave `MONGODB_URI` blank for automatic embedded MongoDB in local development, or provide a MongoDB Atlas connection string.

### 2. Install & Seed
```bash
npm install
npm run seed
```

### 3. Run the Full-Stack Application
```bash
npm run dev
```
The dashboard and backend API run together on `http://localhost:3000`.

### 4. Run the MCP Server
Ensure the backend server is running, then launch the MCP server:
```bash
MCP_AGENT_API_KEY="nk_agent_demo_mcp_local_key_2026" npm run mcp
```
See `mcp-server/mcp-client-config.example.json` for Claude Desktop / Cursor integration.

---

## Demo Human Credentials (Development Only)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@nike-ops.demo` | `NikeAdmin!2026` |
| **Inventory Manager** | `inventory@nike-ops.demo` | `NikeStock!2026` |
| **Analyst** | `analyst@nike-ops.demo` | `NikeRead!2026` |

---

## Sample AI Assistant Prompts

- `"Show all products."`
- `"Find products with stock below 15."`
- `"Add a Nike Air Max 97 product with price 175 and stock 30."`
- `"Update the price of product NKE-PEG41-001 to 150."`
- `"Compare sales across product categories."`
- `"Show the top 5 selling products."`
- `"Display monthly revenue trends."`
- `"Export all products into Excel."`

---

## Agent JSON API Endpoints

Authenticate with header `x-agent-key: <nk_agent_...>`:

- `GET /api/agent/products` (`products:read`)
- `GET /api/agent/products/:id` (`products:read`)
- `GET /api/agent/inventory` (`inventory:read`)
- `GET /api/agent/inventory/low-stock` (`inventory:read`)
- `GET /api/agent/sales` (`sales:read`)
- `GET /api/agent/analytics/summary` (`analytics:read`)
- `POST /api/agent/inventory/update` (`inventory:update`)

Example curl:
```bash
curl -H "x-agent-key: nk_agent_demo_mcp_local_key_2026" \
  http://localhost:3000/api/agent/products/NKE-PEG41-001
```

---

## Deployment Instructions (MongoDB Atlas + Render + Vercel)

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with `readWriteAnyDatabase` (or `readWrite` on `nike_ops_studio`).
3. Under **Network Access**, allow access from Render's outbound IPs (or `0.0.0.0/0` for student evaluation).
4. Copy the SRV connection string (`mongodb+srv://<user>:<password>@<cluster>.mongodb.net/nike_ops_studio?retryWrites=true&w=majority`) as `MONGODB_URI`.

### 2. Backend Deployment on Render
1. Create a **New Web Service** connected to your GitHub repository.
2. Set **Build Command**: `npm install --include=dev && npm run build`
3. Set **Start Command**: `npm start`
4. Configure environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `JWT_SECRET=<32+-char-random-hex>`
   - `GEMINI_API_KEY=<your-gemini-api-key>`
   - `APP_URL=<your-render-service-url>`
   - `CORS_ORIGINS=<your-vercel-frontend-url>`
   - `DEMO_MODE=false` (or `true` only if evaluation demo login helpers are desired, along with `DEMO_ADMIN_PASSWORD`, `DEMO_MANAGER_PASSWORD`, `DEMO_ANALYST_PASSWORD`).
5. Run `npm run seed` once via Render Shell (with your seed passwords set) to populate the Nike catalog, sample sales, and initial RBAC users.

### 3. Frontend Deployment on Vercel
1. Import the same GitHub repository into **Vercel** (Framework Preset: **Vite**).
2. Set **Build Command**: `npm run build` and **Output Directory**: `dist`.
3. Add Environment Variable:
   - `VITE_API_BASE_URL=<your-render-backend-url>` (no trailing slash).
4. `vercel.json` handles SPA routing automatically. Ensure `<your-vercel-frontend-url>` is added to `CORS_ORIGINS` on Render.

### 4. MCP Server (Local Execution vs Remote Hosting)
- **Local Execution (Recommended)**: Standard MCP `StdioServerTransport` communicates over local stdin/stdout and cannot be hosted on serverless platforms like Vercel. Run it on your local machine targeting either local or deployed Render backend:
  ```bash
  BACKEND_API_URL="https://<your-render-backend>.onrender.com" \
  MCP_AGENT_API_KEY="<issued-nk_agent-key>" \
  npm run mcp
  ```
- **Remote Hosting Alternative**: If remote MCP access is required, deploy a persistent Node service (e.g., Render Web Service) wrapping `registerEcommerceTools(server)` with `@modelcontextprotocol/sdk`'s `StreamableHTTPServerTransport` instead of stdio.

### 5. GitHub Repository Preparation
1. Verify `.env` is **not** tracked (`git status` must never show `.env`; `.gitignore` ignores `.env*` while keeping `.env.example`).
2. Push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Nike Ops Studio Agentic E-Commerce Admin"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
