# 🚀 QUICK START - GateFlow v1.1

## ⚡ Começar em 2 Minutos

### Terminal 1 - Backend
```bash
cd C:\NewProject\controleGate\backend
npm run dev
```

Aguarde ver:
```
✓ Servidor rodando em http://localhost:3000
✓ Usuário master criado (master/master123)
```

### Terminal 2 - Frontend
```bash
cd C:\NewProject\controleGate
python -m http.server 5500 --bind 127.0.0.1
```

### Browser
Abra: http://localhost:5500

---

## 🔐 Login

**Credencial Padrão:**
```
Login: master
Senha: master123
```

---

## 👤 Criar Novo Usuário

1. Clique em **"Gerenciar Usuários"** (menu lateral)
2. Preencha:
   - **Login:** nome do usuário
   - **Tipo:** Operacional ou Pátio
   - **Senha:** nova senha
3. Clique em **"Criar usuário"**
4. Faça logout e teste o novo login

---

## 🛑 Parar Tudo

- **Backend:** Pressione `CTRL+C`
- **Frontend:** Pressione `CTRL+C`

---

## 📋 Tipos de Usuário

| Tipo | Acesso | Criar Usuários |
|------|--------|----------------|
| **Master** | Tudo | ✅ Sim |
| **Operacional** | Operações | ❌ Não |
| **Pátio** | Movimentos | ❌ Não |

---

## 📌 Próximas Funcionalidades

- [ ] Restrições de menu por role
- [ ] JWT ao invés de Base64
- [ ] 2FA (Two-Factor Authentication)
- [ ] Auditoria completa de operações
- [ ] Integração com AD/LDAP

---

**Versão**: 1.1  
**Status**: ✅ Produção Local
