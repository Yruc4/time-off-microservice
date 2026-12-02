/**
 * @file page-handlers.js
 * @description Funções para renderizar as diferentes páginas/menus da aplicação
 */

/** Lista de menus disponíveis */
const menus = [
    'Visão geral',
    'Entrada / Gate',
    'Saída / Gate',
    'Contêineres no pátio',
    'Motoristas',
    'Controle de carretas',
    'Clientes',
    'Financeiro',
    'Relatórios',
    'Histórico',
    'Configurações'
];

/** Página atual exibida */
let page = 'Visão geral';

/** Flag de autenticação */
let logged = false;

/** Motorista selecionado para operação */
let selected = null;

/**
 * Navega para uma página
 * @param {string} newPage - Nome da página
 */
function go(newPage) {
    page = newPage;
    selected = null;
    render();
}

/**
 * Navega para uma página (versão melhorada com suporte a dinâmico)
 * @param {string} pageName - Nome da página
 */
function goToPage(pageName) {
    if (pageName === 'Gerenciar Usuários') {
        if (db.userRole !== 'master') {
            alert('Apenas usuários Master podem acessar esta página');
            return;
        }
        page = 'Gerenciar Usuários';
    } else {
        page = pageName;
    }
    selected = null;
    render();
}

/**
 * Renderiza a interface completa da aplicação
 */
function render() {
    const app = $('app');
    
    // Tela de login
    if (!logged) {
        app.innerHTML = `
            <section id="login">
                <h1><b class="gold">GATEFLOW</b></h1>
                <p>CONTROLE DE TERMINAL</p>
                <form onsubmit="event.preventDefault();handleLogin(this)">
                    <input name="login" placeholder="Login" required>
                    <input name="password" type="password" placeholder="Senha" required>
                    <button>Entrar no sistema</button>
                </form>
                <div style="margin-top: 30px; padding: 15px; background: #f0f0f0; border-radius: 4px; font-size: 12px;">
                    <p><b>Acesso padrão:</b></p>
                    <p><b>Master:</b> master / master123 (criar usuários)</p>
                    <p><b>Operacional:</b> (cadastrar motoristas e clientes)</p>
                    <p><b>Pátio:</b> (entrada/saída e controle de carretas)</p>
                </div>
            </section>
        `;
        return;
    }
    
    // Interface logada
    const userRole = db.userRole || 'operacional';
    let navMenu = [...menus];
    
    // Adiciona menu de gerenciamento de usuários apenas para master
    if (userRole === 'master') {
        navMenu.push('Gerenciar Usuários');
    }
    
    app.innerHTML = `
        <aside>
            <h2><b class="gold">▣ GATEFLOW</b></h2>
            <small>CONTROLE DE TERMINAL</small>
            <small style="color: #FFD700; margin-bottom: 10px; display: block;">👤 ${userRole}</small>
            <nav>
                ${navMenu.map((m, i) => 
                    `<button class="${m === page ? 'active' : ''}" onclick="goToPage('${m}')">${esc(m)}</button>`
                ).join('')}
            </nav>
            <small>GATEFLOW · PROTÓTIPO LOCAL</small>
        </aside>
        <main>
            <header>
                <div>
                    <small>PAINEL OPERACIONAL</small>
                    <h1>${page}</h1>
                </div>
                ${btn('Sair', 'logout()')}
            </header>
            <div class="bar">AVISO IMPORTANTE · ${esc(db.notice)}</div>
            <div id="content"></div>
            <p class="muted">GateFlow V1 · Dados armazenados neste navegador · Não utilizar dados reais neste teste.</p>
        </main>
    `;
    
    renderContent();
}

/**
 * Renderiza o conteúdo específico da página atual
 */
function renderContent() {
    const content = $('content');
    
    if (page === menus[0]) {
        renderDashboard(content);
    } else if (page === menus[1]) {
        renderEntry(content);
    } else if (page === menus[2]) {
        renderExit(content);
    } else if (page === menus[3]) {
        renderStock(content);
    } else if (page === menus[4]) {
        renderDrivers(content);
    } else if (page === menus[5]) {
        renderTrailers(content);
    } else if (page === menus[6]) {
        renderClients(content);
    } else if (page === menus[7]) {
        renderFinancial(content);
    } else if (page === menus[8] || page === menus[9]) {
        renderReports(content);
    } else if (page === menus[10]) {
        renderSettings(content);
    } else if (page === 'Gerenciar Usuários') {
        renderUserManagement(content);
    }
}

/**
 * Renderiza dashboard/visão geral
 */
function renderDashboard(content) {
    // Filtra apenas movimentos da semana atual
    const weekMoves = filterCurrentWeek(db.moves);
    const groups = ['Cheio', 'Vazio', 'Total'];
    
    content.innerHTML = `
        <div style="background: #f0f0f0; padding: 12px; margin-bottom: 20px; border-radius: 4px; border-left: 4px solid #FFD700;">
            <strong>📅 ${getWeekRangeText()}</strong>
            <small style="display: block; margin-top: 6px; color: #666;">Todos os números abaixo referem-se apenas aos dados da semana atual e serão resetados toda segunda-feira.</small>
        </div>
    ` + groups.map(group => {
        const filtered = weekMoves.filter(m => 
            group === 'Total' || m.condition === group
        );
        
        return `
            <section>
                <h3>CONTÊINERES ${group.toUpperCase()}</h3>
                <div class="grid">
                    ${[
                        ['Entradas', filtered.filter(m => m.action === 'Entrada').length],
                        ['Saídas', filtered.filter(m => m.action === 'Saída').length],
                        ['No terminal', stock().filter(m => group === 'Total' || m.condition === group).length]
                    ].map(([label, value]) =>
                        `<div class="stat">${label}<strong>${value}</strong></div>`
                    ).join('')}
                </div>
            </section>
        `;
    }).join('') + `
        <section>
            <h3>Movimentação do terminal (esta semana)</h3>
            ${movementTable(weekMoves.slice().reverse().slice(0, 10))}
        </section>
        <section>
            <h3>Movimentação por cliente (esta semana)</h3>
            ${table(['Cliente', 'Entradas', 'Saídas', 'Saldo'],
                [...new Set(weekMoves.map(m => m.client))].map(clientName => [
                    esc(clientName),
                    weekMoves.filter(m => m.client === clientName && m.action === 'Entrada').length,
                    weekMoves.filter(m => m.client === clientName && m.action === 'Saída').length,
                    stock().filter(m => m.client === clientName).length
                ])
            )}
        </section>
    `;
}

/**
 * Renderiza página de entrada
 */
function renderEntry(content) {
    content.innerHTML = `
        <section>
            <h3>Identificação do motorista</h3>
            ${form(field('cpf', 'CPF do motorista', 'text', true), 'lookup', 'Consultar CPF')}
        </section>
        <div id="entry"></div>
    `;
    if (selected) entryForm();
}

/**
 * Renderiza página de saída
 */
function renderExit(content) {
    content.innerHTML = `
        <section>
            <h3>Registro de saída</h3>
            ${stock().length 
                ? form(
                    select('entry', 'Contêiner no terminal', 
                        stock().map(m => [m.id, m.container + ' · ' + m.client])) +
                    select('driver', 'Motorista',
                        db.drivers.filter(d => !d.blocked).map(d => [d.id, d.name])) +
                    field('truck', 'Cavalo') +
                    field('trailer', 'Carreta') +
                    field('notes', 'Observações') +
                    field('photo', 'Foto da saída', 'file'),
                    'out',
                    'Registrar saída'
                )
                : 'Não há unidades no terminal.'
            }
        </section>
    `;
}

/**
 * Renderiza página de estoque
 */
function renderStock(content) {
    content.innerHTML = `
        <section>
            <h3>Estoque atual (${stock().length})</h3>
            <input placeholder="Buscar contêiner ou cliente" oninput="filterTable(this.value)">
            ${movementTable(stock())}
        </section>
    `;
}

/**
 * Renderiza página de motoristas
 */
function renderDrivers(content) {
    content.innerHTML = `
        <section>
            <h3>Cadastro de motorista</h3>
            ${form(
                field('name', 'Nome completo', 'text', true) +
                field('cpf', 'CPF', 'text', true) +
                field('cnh', 'CNH') +
                field('phone', 'WhatsApp') +
                field('truck', 'Cavalo') +
                field('trailer', 'Carreta') +
                field('photo', 'Foto', 'file'),
                'driverAdd'
            )}
        </section>
        <section>
            ${table(['Nome', 'CPF', 'CNH', 'Telefone', 'Status', 'Ações'],
                db.drivers.map(d => [
                    esc(d.name),
                    esc(d.cpf),
                    esc(d.cnh),
                    esc(d.phone),
                    d.blocked ? 'Bloqueado' : 'Ativo',
                    btn(d.blocked ? 'Desbloquear' : 'Bloquear', `toggle('${d.id}')`)
                ])
            )}
        </section>
    `;
}

/**
 * Renderiza página de carretas
 */
function renderTrailers(content) {
    content.innerHTML = `
        <section>
            <h3>Cadastro de carreta</h3>
            ${form(
                field('plate', 'Placa', 'text', true) +
                field('type', 'Tipo') +
                select('status', 'Situação', ['Disponível', 'Em operação', 'Manutenção']) +
                field('location', 'Localização') +
                field('notes', 'Defeitos / observações') +
                field('cost', 'Custo de manutenção', 'number'),
                'trailerAdd'
            )}
        </section>
        <section>
            ${table(['Placa', 'Tipo', 'Situação', 'Localização', 'Observações', 'Custo', 'Ação'],
                db.trailers.map(t => [
                    esc(t.plate),
                    esc(t.type),
                    esc(t.status),
                    esc(t.location),
                    esc(t.notes),
                    esc(t.cost),
                    btn('Alterar situação', `trailerStatus('${t.id}')`)
                ])
            )}
        </section>
    `;
}

/**
 * Renderiza página de clientes
 */
function renderClients(content) {
    content.innerHTML = `
        <section>
            <h3>Cadastro de cliente</h3>
            ${form(
                field('name', 'Razão social', 'text', true) +
                field('cnpj', 'CNPJ') +
                field('contact', 'Contato'),
                'clientAdd'
            )}
        </section>
        <section>
            ${table(['Cliente', 'CNPJ', 'Contato'],
                db.clients.map(d => [esc(d.name), esc(d.cnpj), esc(d.contact)])
            )}
        </section>
    `;
}

/**
 * Renderiza página de financeiro
 */
function renderFinancial(content) {
    content.innerHTML = `
        <section>
            <h3>Lançamento financeiro</h3>
            ${form(
                field('client', 'Cliente', 'text', true) +
                field('container', 'Contêiner') +
                select('type', 'Tipo', ['Frete', 'Estadia', 'Movimentação', 'Adicional', 'Manutenção']) +
                `<label>Valor (R$)<input name="amount" type="number" min="0" step="0.01" required></label>` +
                select('status', 'Status', ['Pendente', 'Pago']),
                'chargeAdd'
            )}
        </section>
        <section>
            <h3>Total: ${money(db.charges.reduce((sum, d) => sum + Number(d.amount), 0))}</h3>
            ${table(['Cliente', 'Contêiner', 'Tipo', 'Valor', 'Status', 'Ação'],
                db.charges.map(d => [
                    esc(d.client),
                    esc(d.container),
                    esc(d.type),
                    money(d.amount),
                    esc(d.status),
                    btn('Alterar status', `chargeStatus('${d.id}')`)
                ])
            )}
        </section>
    `;
}

/**
 * Renderiza página de relatórios
 */
function renderReports(content) {
    content.innerHTML = `
        <section>
            <h3>${page === 'Relatórios' ? 'Relatório de movimentações' : 'Histórico de movimentações'}</h3>
            <input placeholder="Filtrar por cliente, contêiner ou motorista" oninput="filterTable(this.value)">
            <p>${btn('Exportar CSV', 'csv()')}</p>
            ${movementTable(db.moves.slice().reverse())}
        </section>
    `;
}

/**
 * Renderiza página de configurações
 */
function renderSettings(content) {
    content.innerHTML = `
        <section>
            <h3>Comunicado operacional</h3>
            ${form(field('notice', 'Aviso'), 'noticeSave')}
        </section>
        <section>
            <h3>Backup local</h3>
            ${btn('Exportar backup', "download(JSON.stringify(db),'gateflow-backup.json','application/json')")}
            <label>Importar backup<input type="file" accept=".json" onchange="restore(this)"></label>
            <p>
                ${btn('Carregar dados fictícios', 'demo()')}
                ${btn('Limpar dados', 'clearAll()', 'danger')}
            </p>
        </section>
    `;
}

/**
 * Renderiza página de gerenciamento de usuários (apenas para Master)
 */
function renderUserManagement(content) {
    const users = db.users || [];
    
    content.innerHTML = `
        <section>
            <h3>Criar novo usuário</h3>
            <form onsubmit="event.preventDefault();createNewUser(this)">
                <input name="login" placeholder="Login" required>
                <select name="role" required>
                    <option value="">Selecionar tipo</option>
                    <option value="operacional">Operacional (Cadastro de motoristas e clientes)</option>
                    <option value="patio">Pátio (Entrada/saída e controle de carretas)</option>
                    <option value="master">Master (Acesso completo)</option>
                </select>
                <input name="password" type="password" placeholder="Senha" required>
                <button>Criar usuário</button>
            </form>
        </section>
        
        <section>
            <h3>Usuários cadastrados</h3>
            ${users.length === 0 ? '<p class="muted">Nenhum usuário cadastrado</p>' : `
                <table>
                    <thead>
                        <tr>
                            <th>Login</th>
                            <th>Tipo</th>
                            <th>Criado por</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(u => `
                            <tr>
                                <td>${esc(u.login)}</td>
                                <td><strong>${esc(u.role)}</strong></td>
                                <td>${esc(u.createdBy || 'Sistema')}</td>
                                <td>
                                    ${btn('Deletar', `deleteUser('${esc(u.id)}')`, 'danger', 'small')}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `}
        </section>
    `;
}

/**
 * Cria um novo usuário via API
 */
async function createNewUser(form) {
    const username = form.login.value.trim();
    const password = form.password.value.trim();
    const role = form.role.value.trim();
    
    if (!username || !password || !role) {
        alert('Preencha todos os campos');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:3000/api/users/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionStorage.getItem('token')}`
            },
            body: JSON.stringify({ username, password, role })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Usuário criado com sucesso!');
            form.reset();
            // Recarrega a página
            goToPage('Gerenciar Usuários');
        } else {
            alert('Erro: ' + (data.message || 'Falha ao criar usuário'));
        }
    } catch (error) {
        alert('Erro de conexão: ' + error.message);
    }
}

/**
 * Deleta um usuário via API
 */
async function deleteUser(userId) {
    if (!confirm('Tem certeza que deseja deletar este usuário?')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${sessionStorage.getItem('token')}`
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Usuário deletado com sucesso!');
            goToPage('Gerenciar Usuários');
        } else {
            alert('Erro: ' + (data.message || 'Falha ao deletar usuário'));
        }
    } catch (error) {
        alert('Erro de conexão: ' + error.message);
    }
}


/**
 * Realiza logout do usuário
 */
function logout() {
    logged = false;
    db.userId = null;
    db.userRole = null;
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('userRole');
    render();
}

/**
 * Realiza login do usuário
 * @param {HTMLFormElement} form - Formulário de login
 */
async function handleLogin(form) {
    const login = form.login.value.trim();
    const password = form.password.value.trim();
    
    if (!login || !password) {
        alert('Preencha login e senha');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:3000/api/users/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: login, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Armazena informações do usuário
            logged = true;
            db.userId = data.data.id;
            db.userRole = data.data.role;
            sessionStorage.setItem('token', data.data.token);
            sessionStorage.setItem('userId', data.data.id);
            sessionStorage.setItem('userRole', data.data.role);
            render();
        } else {
            alert('Login ou senha inválidos');
        }
    } catch (error) {
        alert('Erro de conexão com o servidor: ' + error.message);
    }
}
