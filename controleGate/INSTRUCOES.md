# 📋 INSTRUÇÕES GERAIS - GateFlow v1.1

## 🎯 Visão Geral

GateFlow é uma aplicação de controle de terminal com sistema de autenticação por roles. Possui:
- **Frontend**: Interface web com módulos JavaScript (HTML/CSS/JS)
- **Backend**: API REST com Node.js + Express + SQLite
- **Autenticação**: 3 tipos de usuários (Master, Operacional, Pátio)
- **Dados**: Dashboard com filtragem por semana atual

---

## 🔐 Sistema de Autenticação

### Tipos de Usuários

1. **Master** (Acesso Total)
   - Criar/deletar usuários
   - Acesso a todas as funcionalidades
   - Gerenciar tipos de usuários
   - Credencial padrão: `master` / `master123`

2. **Operacional** (Cadastro)
   - Cadastrar motoristas e clientes
   - Registrar movimentações
   - Ver relatórios

3. **Pátio** (Movimentação)
   - Registrar entrada/saída de contêineres
   - Controle de carretas
   - Rastreamento de movimentos

---

## 🚀 Como Iniciar

### 1. Iniciar Backend (API)

```bash
cd backend
npm run dev
```

Aguarde a mensagem:
```
✓ Servidor rodando em http://localhost:3000
✓ Usuário master criado (master/master123)
```

### 2. Iniciar Frontend (Navegador)

Abra em novo terminal:
```bash
cd C:\NewProject\controleGate
python -m http.server 5500 --bind 127.0.0.1
```

Abra navegador:
```
http://localhost:5500
```

### 3. Login

**Credencial padrão:**
- **Login:** master
- **Senha:** master123

---

## 👥 Gerenciar Usuários (Master)

1. **Login como Master** (master/master123)
2. **Menu:** Clique em "Gerenciar Usuários" (disponível apenas para Master)
3. **Criar Usuário:**
   - Login: nome do usuário
   - Tipo: Operacional ou Pátio
   - Senha: nova senha
   - Clique em "Criar usuário"

4. **Deletar Usuário:**
   - Na tabela, clique no botão "Deletar"

---

## 📊 Funcionalidades por Role

### Master
- ✅ Criar/deletar usuários
- ✅ Todas as funcionalidades
- ✅ Relatórios completos

### Operacional
- ✅ Cadastrar motoristas
- ✅ Cadastrar clientes
- ✅ Ver relatórios básicos

### Pátio
- ✅ Entrada/saída de contêineres
- ✅ Controle de carretas
- ✅ Rastreamento de movimentos

---

## 📝 Endpoints Principais da API

```
POST   /api/users/login          - Fazer login
POST   /api/users/create         - Criar usuário (Master)
GET    /api/drivers              - Listar motoristas
POST   /api/movements            - Registrar movimento
GET    /api/reports              - Gerar relatório
```

---

## ✅ Testes
   ```

---

## 📊 Funcionalidades Principais

### Dashboard (Visão Geral)
- ✅ Mostra dados **apenas da semana atual** (segunda a domingo)
- ✅ Exibe: Entradas, Saídas, Contêineres no terminal
- ✅ Filtrado por: Cheio, Vazio, Total
- ✅ **Reset automático** toda segunda-feira
- ✅ Histórico completo preservado

### Movimentação
- ✅ **Entrada**: Registrar chegada de contêiner
- ✅ **Saída**: Registrar saída de contêiner
- ✅ Dados: Cliente, Motorista, Carreta, Condição (Cheio/Vazio)

### Gerenciamento
- ✅ **Motoristas**: CRUD com possibilidade de bloqueio
- ✅ **Clientes**: CRUD de empresas
- ✅ **Carretas**: CRUD de trailers
- ✅ **Financeiro**: Cobranças e taxas

### Relatórios
- ✅ **Dashboard**: Totais e gráficos da semana
- ✅ **Período**: Filtrar por data início/fim
- ✅ **Cliente**: Totais por cliente
- ✅ **Export**: CSV para Excel

---

## 📱 Interface (11 Páginas)

| Página | Descrição |
|--------|-----------|
| **Visão Geral** | Dashboard com dados da semana |
| **Entrada / Gate** | Registrar entrada de contêiner |
| **Saída / Gate** | Registrar saída de contêiner |
| **Contêineres no Pátio** | Listar contêineres presentes |
| **Motoristas** | CRUD de motoristas (pode bloquear) |
| **Controle de Carretas** | CRUD de trailers |
| **Clientes** | CRUD de empresas |
| **Financeiro** | Cobranças e taxas |
| **Relatórios** | Dashboard, período, cliente |
| **Histórico** | Log de todas as operações |
| **Configurações** | Aviso importante do terminal |

---

## 🗄️ Banco de Dados

### Tabelas (8 total)
- **users**: Login e autenticação
- **drivers**: Motoristas (com flag de bloqueio)
- **trailers**: Carretas/trailers
- **clients**: Empresas/clientes
- **movements**: Entrada/saída de contêineres (principal)
- **charges**: Cobranças/taxas
- **settings**: Configurações do sistema
- **audit_logs**: Log de operações

### Acesso
- **Arquivo**: `backend/data/gateflow.db` (SQLite)
- **Local**: Automático ao iniciar backend

---

## 🔧 Arquitetura Técnica

### Frontend
```
modules/
├── data-store.js        → localStorage (dados)
├── ui-helpers.js        → funções de UI
├── page-handlers.js     → renderiza 11 páginas
├── movement-handlers.js → entrada/saída
├── driver-handlers.js   → CRUD motoristas
├── trailer-handlers.js  → CRUD carretas
├── client-handlers.js   → CRUD clientes
├── charge-handlers.js   → cobranças
├── file-handlers.js     → importação
└── week-utils.js        → filtro por semana ✨
```

### Backend
```
backend/src/
├── server.js                    → Express principal
├── config/database.js           → SQLite schema + init
├── middleware/errorHandler.js   → tratamento de erros
├── controllers/
│   ├── userController.js        → login/CRUD users
│   ├── driverController.js      → CRUD drivers
│   ├── trailerController.js     → CRUD trailers
│   ├── clientController.js      → CRUD clients
│   ├── movementController.js    → entrada/saída
│   ├── chargeController.js      → cobranças
│   └── reportController.js      → dashboard/relatórios
└── routes/
    ├── users.js, drivers.js, trailers.js, etc
    └── (7 arquivos de rotas)
```

---

## 📡 API REST (38 Endpoints)

### Users
- `POST /api/users/login` - Fazer login
- `GET /api/users` - Listar usuários
- `POST /api/users` - Criar usuário
- `PUT /api/users/:id` - Atualizar usuário
- `DELETE /api/users/:id` - Deletar usuário

### Drivers
- `GET /api/drivers` - Listar motoristas
- `POST /api/drivers` - Criar motorista
- `PUT /api/drivers/:id` - Atualizar
- `PUT /api/drivers/:id/block` - Bloquear motorista
- `DELETE /api/drivers/:id` - Deletar

### Movements
- `GET /api/movements` - Listar (com paginação/filtros)
- `POST /api/movements/entry` - Registrar entrada
- `POST /api/movements/exit` - Registrar saída
- `GET /api/movements/:id/status` - Status do contêiner

### Reports
- `GET /api/reports/dashboard` - Dashboard da semana
- `GET /api/reports/period` - Por período
- `GET /api/reports/client/:id` - Por cliente
- `GET /api/reports/export` - Export CSV

(+ 24 endpoints para trailers, clientes, cobranças)

---

## 🧪 Como Testar

### Teste Rápido (3 min)
```
1. Abrir: http://localhost:5500
2. Login: admin / admin
3. Menu: Entrada / Gate
4. Registrar: 1 entrada
5. Voltar: Visão Geral
6. Verificar: número aumentou ✅
```

### Teste Completo do Backend (10 min)
```bash
cd backend
python test_api.py
# Esperado: 10/10 testes passando
```

### Teste No Console (F12)
```javascript
// Ver semana atual
getCurrentWeek()
// Output: "2026-W1"

// Ver dados da semana
filterCurrentWeek(db.moves).length
// Output: número > 0

// Ver histórico completo
db.moves.length
// Output: número total (pode ser maior)

// Resetar manualmente (⚠️ cuidado)
manualWeekReset()
// Pede confirmação, depois limpa dados
```

---

## ⚙️ Semana de Dados (Novo)

### Como Funciona
- **Semana**: Segunda-feira (início) até Domingo (fim)
- **Período**: seg 20/01 até dom 26/01 (exemplo)
- **Reset**: Toda segunda-feira 00:00 (automático)
- **Histórico**: Dados antigos ficam em `db.moves` (nunca deletado)

### No Dashboard
- Banner no topo mostra: "Semana 1 de 2026 (seg 20/01 - dom 26/01)"
- Aviso: "Dados resetam toda segunda-feira"
- Números mostram: **apenas** dados desta semana
- Tabelas também filtradas: Movimentação por cliente (esta semana)

### Verificação
- Ao abrir app: checa se mudou de semana
- A cada 1 minuto: checa novamente
- Se mudou: reseta automaticamente `db.moves`
- Sem perda de dados (histórico preservado)

---

## 📂 Estrutura de Arquivos

```
controleGate/
├── index.html              → App principal
├── app.js                  → Inicialização
├── styles.css              → Estilos
├── INSTRUCOES.md           → Este arquivo
├── STATUS_SEMANA.txt       → Status de implementação
├── CHANGELOG.txt           → Changelog simples
│
├── modules/                → Frontend modular
│   ├── week-utils.js       → ✨ Semana de dados (novo)
│   ├── page-handlers.js    → Renderiza 11 páginas
│   ├── data-store.js       → Dados (localStorage)
│   └── ... (8 arquivos)
│
├── backend/                → API REST
│   ├── package.json        → Dependências
│   ├── .env                → Variáveis de ambiente
│   ├── test_api.py         → Testes automáticos
│   ├── data/
│   │   └── gateflow.db     → Banco SQLite
│   └── src/
│       ├── server.js       → Express
│       ├── config/
│       ├── controllers/    → 7 arquivos
│       ├── routes/         → 7 arquivos
│       └── middleware/
│
└── styles/                 → CSS modular
```

---

## 🔐 Login Padrão

```
Login: admin
Senha: admin
```

**Nota**: Em produção, trocar credenciais e usar hash de senha seguro.

---

## 🐛 Troubleshooting

### "Página em branco / Erro de carregamento"
1. F5 para recarregar
2. F12 para ver console (erros?)
3. Verificar se Live Server está rodando (port 5500)

### "Dados sumiram do dashboard"
1. Pode ter mudado de semana (segunda-feira reseta)
2. Ver histórico: Console → `db.moves`
3. Se precisa data anterior, não filtra (vê tudo em `db.moves`)

### "Backend não conecta"
1. Verificar se rodou: `npm run dev` em backend/
2. Deve estar em http://localhost:3000
3. Ver console do backend para erros

### "Teste do backend falha"
1. Verificar se backend está rodando
2. Executar: `python test_api.py`
3. Se não tem python: instalar (python.org)
4. Se falhar: ver mensagem de erro, pode ser DB

---

## 📊 Dados de Teste

### Usuário Padrão
- **Login**: admin
- **Senha**: admin
- **Papel**: Administrador

### Motoristas Pré-carregados
- Alguns motoristas vêm no DB (testar com CPFs diferentes)

### Como Adicionar Dados
1. Ir para: Motoristas, Clientes, Carretas
2. Clicar: Novo [item]
3. Preencher: Dados
4. Clicar: Salvar
5. Verificar: Lista atualiza

---

## 🚀 Próximas Etapas

### Curto Prazo
- [x] Implementar semana de dados
- [x] Reset automático
- [ ] Testar completo

### Médio Prazo
- [ ] Integrar frontend com backend via fetch()
- [ ] Usar `/api/reports/dashboard` ao invés de localStorage
- [ ] Autenticação real (JWT)
- [ ] Export em Excel

### Longo Prazo
- [ ] Gráfico de tendência
- [ ] Alertas e notificações
- [ ] Relatórios agendados
- [ ] Mobile app
- [ ] Integração EDI

---

## 📞 Dúvidas Frequentes

**P: Os dados persistem ao fechar o navegador?**
A: Sim! Usam localStorage. Dados ficam salvos permanentemente (ou até limpar cache).

**P: Posso usar dados reais neste protótipo?**
A: Não. Documento diz "Não utilizar dados reais neste teste". Para produção: adicionar autenticação forte, criptografia, backup.

**P: Como resetar dados manualmente?**
A: Console (F12) → `manualWeekReset()` → Confirmar. Use com cuidado!

**P: O backend é obrigatório?**
A: Não para funcionalidades básicas (frontend usa localStorage). Backend é opcional para persistência profissional.

**P: Quanto tempo leva para implementar tudo?**
A: Frontend: ~1 hora. Backend: ~2 horas. Testes: ~30 minutos. Total: ~3.5 horas.

**P: Funciona offline?**
A: Sim! Frontend usa localStorage. Backend precisa de rede.

---

## ✅ Checklist de Uso

- [ ] Abri em http://localhost:5500
- [ ] Fiz login com admin/admin
- [ ] Vi 11 páginas no menu
- [ ] Registrei 1 entrada (Entrada / Gate)
- [ ] Vi número aumentar (Visão Geral)
- [ ] Testei no console (F12)
- [ ] Vi que dados resetam segunda-feira
- [ ] Testei reset manual (manualWeekReset)
- [ ] Inicialsou backend (npm run dev)
- [ ] Rodou testes backend (python test_api.py)

---

## 📝 Notas Importantes

1. **Dados não são deletados**: Apenas filtrados na exibição
2. **Histórico preservado**: Pode ver semanas anteriores em `db.moves`
3. **Reset automático**: Toda segunda-feira (você não precisa fazer nada)
4. **Pronto para backend**: Pode integrar com API quando quiser
5. **Sem dados reais**: Use apenas para teste/prototipagem

---

## 🎓 Resumo Rápido

| Aspecto | Descrição |
|---------|-----------|
| **Frontend** | 11 páginas, HTML/CSS/JS modular, localStorage |
| **Backend** | 38 endpoints, Node.js/Express, SQLite |
| **Dashboard** | Dados da semana atual, reset segunda-feira |
| **Login** | admin / admin |
| **Frontend** | http://localhost:5500 |
| **Backend** | http://localhost:3000 |
| **Banco** | SQLite (backend/data/gateflow.db) |

---

**📅 Última atualização**: 02/12/2026  
**🔗 Repositório**: Yruc4/time-off-microservice  
**📂 Projeto**: GateFlow v1.1  
**✅ Status**: Pronto para uso
