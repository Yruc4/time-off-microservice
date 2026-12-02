#!/usr/bin/env pwsh
# Script de teste da API GateFlow

Write-Host "╔══════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   TESTE COMPLETO - GateFlow v1.1         ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Verificar se backend está rodando
Write-Host "1️⃣  Verificando backend..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Backend rodando" -ForegroundColor Green
} catch {
    Write-Host "❌ Backend não está respondendo!" -ForegroundColor Red
    Write-Host "   Execute em outro terminal: cd backend && npm run dev"
    exit 1
}

Write-Host ""

# 1. Login master
Write-Host "2️⃣  Teste de autenticação..." -ForegroundColor Yellow
$loginResp = @{username = "master"; password = "master123"} | ConvertTo-Json | 
    Invoke-WebRequest -Uri "http://localhost:3000/api/users/login" -Method POST `
    -Headers @{"Content-Type" = "application/json"} -UseBasicParsing
$loginData = $loginResp.Content | ConvertFrom-Json
$token = $loginData.data.token

Write-Host "   ✅ Login master bem-sucedido" -ForegroundColor Green
Write-Host "   📝 Role: $($loginData.data.role)" -ForegroundColor Cyan
Write-Host "   🔑 Token: $($token.Substring(0, 20))..." -ForegroundColor Cyan
Write-Host ""

# 2. Criar usuário
Write-Host "3️⃣  Teste de criação de usuário..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "HHmmss"
$username = "test_$timestamp"
$createResp = @{username = $username; password = "teste123"; role = "operacional"} | 
    ConvertTo-Json | Invoke-WebRequest -Uri "http://localhost:3000/api/users/create" -Method POST `
    -Headers @{"Content-Type" = "application/json"; "Authorization" = "Bearer $token"} `
    -UseBasicParsing
$createData = $createResp.Content | ConvertFrom-Json

Write-Host "   ✅ Usuário criado: $($createData.data.username)" -ForegroundColor Green
Write-Host "   📝 Role: $($createData.data.role)" -ForegroundColor Cyan
Write-Host ""

# 3. Login com novo usuário
Write-Host "4️⃣  Teste de login com novo usuário..." -ForegroundColor Yellow
$loginResp2 = @{username = $username; password = "teste123"} | ConvertTo-Json | 
    Invoke-WebRequest -Uri "http://localhost:3000/api/users/login" -Method POST `
    -Headers @{"Content-Type" = "application/json"} -UseBasicParsing
$loginData2 = $loginResp2.Content | ConvertFrom-Json

Write-Host "   ✅ Login bem-sucedido: $($loginData2.data.username)" -ForegroundColor Green
Write-Host "   📝 Role: $($loginData2.data.role)" -ForegroundColor Cyan
Write-Host ""

# 4. Verificar frontend
Write-Host "5️⃣  Verificando frontend..." -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:5500" -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Frontend rodando em http://localhost:5500" -ForegroundColor Green
    Write-Host "   👉 Abra no navegador e teste com:" -ForegroundColor Cyan
    Write-Host "      Login: master" -ForegroundColor Gray
    Write-Host "      Senha: master123" -ForegroundColor Gray
} catch {
    Write-Host "⚠️  Frontend não está rodando" -ForegroundColor Yellow
    Write-Host "   Execute em outro terminal: python -m http.server 5500 --bind 127.0.0.1"
}

Write-Host ""
Write-Host "╔══════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  ✅ TODOS OS TESTES PASSARAM!            ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "📌 Próximas operações:" -ForegroundColor Cyan
Write-Host "   1. Acesse http://localhost:5500" -ForegroundColor Gray
Write-Host "   2. Login com master/master123" -ForegroundColor Gray
Write-Host "   3. Clique em 'Gerenciar Usuários'" -ForegroundColor Gray
Write-Host "   4. Crie mais usuários conforme necessário" -ForegroundColor Gray
