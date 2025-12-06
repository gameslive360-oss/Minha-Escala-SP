// === CONFIGURAÇÃO E VARIÁVEIS ===
const firebaseConfig = {
    apiKey: "AIzaSyAxnELdTEHPFauIuT-xWt7YOdNH3NmEdgw",
    authDomain: "extras-813a6.firebaseapp.com",
    projectId: "extras-813a6",
    storageBucket: "extras-813a6.firebasestorage.app",
    messagingSenderId: "563977496580",
    appId: "1:563977496580:web:10b7dd5765d7f0d07ead51"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const auth = firebase.auth();
const provider = new firebase.auth.GoogleAuthProvider();

let currentUser = null;
let dataAtual = new Date();
let mesAtual = dataAtual.getMonth() + 1;
let anoAtual = dataAtual.getFullYear();
let diasSelecionados = [];
let mapaFeriados = {}; // Armazena feriados do ano
const nomesMeses = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

// === INICIALIZAÇÃO ===
window.onload = () => {
    const selectSidebar = document.getElementById('mesSidebar');
    selectSidebar.innerHTML = '';
    nomesMeses.forEach((nome, i) => selectSidebar.add(new Option(nome, i + 1)));

    calcularFeriadosDoAno(anoAtual); // Prepara os feriados
    sincronizarInputs();
    atualizarCalendario();

    auth.onAuthStateChanged(user => {
        currentUser = user;
        atualizarInterfaceLogin();
        if (user) {
            carregarDaNuvem();
        }
    });
};

// === LOGICA DE FERIADOS (SP + Nacionais) ===
function calcularFeriadosDoAno(ano) {
    mapaFeriados = {};

    // 1. Feriados Fixos (Nacionais e SP)
    const fixos = [
        { d: 1, m: 1, nome: "Confraternização Universal" },
        { d: 25, m: 1, nome: "Aniversário de SP" },
        { d: 21, m: 4, nome: "Tiradentes" },
        { d: 1, m: 5, nome: "Dia do Trabalho" },
        { d: 9, m: 7, nome: "Revolução Constitucionalista (SP)" },
        { d: 7, m: 9, nome: "Independência do Brasil" },
        { d: 12, m: 10, nome: "Nossa Sra. Aparecida" },
        { d: 2, m: 11, nome: "Finados" },
        { d: 15, m: 11, nome: "Proclamação da República" },
        { d: 20, m: 11, nome: "Dia da Consciência Negra" },
        { d: 25, m: 12, nome: "Natal" }
    ];

    fixos.forEach(f => {
        // Chave "Mês-Dia" ex: "12-25"
        mapaFeriados[`${f.m}-${f.d}`] = f.nome;
    });

    // 2. Feriados Móveis (Baseados na Páscoa)
    const pascoa = calcularDataPascoa(ano);

    // Páscoa
    adicionarFeriadoMovel(pascoa, "Páscoa");

    // Sexta-feira Santa (2 dias antes da Páscoa)
    const sextaSanta = new Date(pascoa);
    sextaSanta.setDate(pascoa.getDate() - 2);
    adicionarFeriadoMovel(sextaSanta, "Sexta-feira Santa");

    // Carnaval (47 dias antes da Páscoa)
    const carnaval = new Date(pascoa);
    carnaval.setDate(pascoa.getDate() - 47);
    adicionarFeriadoMovel(carnaval, "Carnaval");

    // Corpus Christi (60 dias após a Páscoa)
    const corpus = new Date(pascoa);
    corpus.setDate(pascoa.getDate() + 60);
    adicionarFeriadoMovel(corpus, "Corpus Christi");
}

function calcularDataPascoa(ano) {
    // Algoritmo de Gauss para calcular Páscoa
    const a = ano % 19;
    const b = Math.floor(ano / 100);
    const c = ano % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);

    const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = Março, 4 = Abril
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(ano, mes - 1, dia);
}

function adicionarFeriadoMovel(data, nome) {
    const chave = `${data.getMonth() + 1}-${data.getDate()}`;
    mapaFeriados[chave] = nome;
}

// === AUTENTICAÇÃO ===
window.fazerLoginGoogle = () => {
    auth.signInWithPopup(provider).catch(error => alert("Erro no login: " + error.message));
};

window.fazerLogout = () => {
    auth.signOut().then(() => {
        alert("Desconectado.");
        diasSelecionados = [];
        atualizarCalendario();
    });
};

function atualizarInterfaceLogin() {
    const areaLogin = document.getElementById('areaLogin');
    const areaUsuario = document.getElementById('areaUsuario');
    const btnSalvar = document.getElementById('btnSalvar');
    const btnCarregar = document.getElementById('btnCarregar');

    if (currentUser) {
        areaLogin.style.display = 'none';
        areaUsuario.classList.add('visible');
        document.getElementById('userAvatar').src = currentUser.photoURL || 'icon.png';
        document.getElementById('userName').innerText = currentUser.displayName || 'Usuário';
        document.getElementById('userEmail').innerText = currentUser.email;
        btnSalvar.disabled = false;
        btnCarregar.disabled = false;
        btnSalvar.innerHTML = "☁️ Salvar";
    } else {
        areaLogin.style.display = 'block';
        areaUsuario.classList.remove('visible');
        btnSalvar.disabled = true;
        btnCarregar.disabled = true;
        btnSalvar.innerHTML = "🔒 Faça Login";
    }
}

// === FIRESTORE ===
window.salvarNaNuvem = function () {
    if (!currentUser) return alert("Faça login primeiro!");
    if (diasSelecionados.length === 0) return alert("Marque dias antes de salvar.");

    const valor = document.getElementById('valorDia').value;
    const docId = `${currentUser.uid}_${mesAtual}_${anoAtual}`;

    db.collection("escalas").doc(docId).set({
        uid: currentUser.uid,
        mes: String(mesAtual),
        ano: String(anoAtual),
        dias: diasSelecionados.join(','),
        valor: valor,
        data_update: new Date().toISOString()
    }).then(() => alert("✅ Escala salva!")).catch(e => alert("Erro: " + e.message));
}

window.carregarDaNuvem = function () {
    if (!currentUser) return;
    const docId = `${currentUser.uid}_${mesAtual}_${anoAtual}`;

    db.collection("escalas").doc(docId).get()
        .then((doc) => {
            if (doc.exists) {
                const dados = doc.data();
                if (dados.valor) document.getElementById('valorDia').value = dados.valor;
                if (dados.dias) diasSelecionados = dados.dias.split(',').map(Number).filter(n => n > 0);
                else diasSelecionados = [];
            } else {
                diasSelecionados = [];
            }
            atualizarCalendario();
        })
        .catch(console.error);
}

// === CALENDÁRIO ===
function sincronizarInputs() {
    document.getElementById('mesSidebar').value = mesAtual;
    document.getElementById('anoSidebar').value = anoAtual;
    document.getElementById('txtMes').innerText = nomesMeses[mesAtual - 1];
    document.getElementById('txtAno').innerText = anoAtual;
}

window.atualizarDataPeloMenu = function () {
    mesAtual = parseInt(document.getElementById('mesSidebar').value);
    anoAtual = parseInt(document.getElementById('anoSidebar').value);
    diasSelecionados = [];

    calcularFeriadosDoAno(anoAtual); // Recalcula se o ano mudou
    sincronizarInputs();
    animarTroca();
    atualizarCalendario();
    carregarDaNuvem();
}

window.mudarMes = function (delta) {
    mesAtual += delta;
    if (mesAtual > 12) { mesAtual = 1; anoAtual++; calcularFeriadosDoAno(anoAtual); }
    else if (mesAtual < 1) { mesAtual = 12; anoAtual--; calcularFeriadosDoAno(anoAtual); }

    diasSelecionados = [];
    sincronizarInputs();
    animarTroca();
    atualizarCalendario();
    carregarDaNuvem();
}

window.atualizarCalendario = function () {
    const grid = document.getElementById('gridCalendario');
    const listaFeriadosDiv = document.getElementById('listaFeriados');
    grid.innerHTML = '';
    listaFeriadosDiv.innerHTML = ''; // Limpa legenda

    const primeiroDia = new Date(anoAtual, mesAtual - 1, 1).getDay();
    const ultimoDia = new Date(anoAtual, mesAtual, 0).getDate();
    let feriadosNoMes = [];

    for (let i = 0; i < primeiroDia; i++) grid.appendChild(criarDiv('day-empty'));

    for (let dia = 1; dia <= ultimoDia; dia++) {
        const div = criarDiv('day-box');
        div.innerText = dia;

        let diaSem = new Date(anoAtual, mesAtual - 1, dia).getDay();

        // Verifica se é feriado
        const chaveFeriado = `${mesAtual}-${dia}`;
        const nomeFeriado = mapaFeriados[chaveFeriado];

        if (nomeFeriado) {
            div.classList.add('feriado'); // Pinta de vermelho
            // Se ainda não adicionou na lista de legenda, adiciona
            if (!feriadosNoMes.some(f => f.dia === dia)) {
                feriadosNoMes.push({ dia, nome: nomeFeriado });
            }
        } else if (diaSem === 0) {
            div.style.color = 'var(--sunday-color)';
        }

        if (diasSelecionados.includes(dia)) div.classList.add('selected');

        div.onclick = () => {
            const idx = diasSelecionados.indexOf(dia);
            if (idx > -1) diasSelecionados.splice(idx, 1);
            else diasSelecionados.push(dia);
            diasSelecionados.sort((a, b) => a - b);
            atualizarCalendario();
        };
        grid.appendChild(div);
    }

    // Exibe a legenda dos feriados encontrados
    if (feriadosNoMes.length > 0) {
        feriadosNoMes.forEach(f => {
            listaFeriadosDiv.innerHTML += `<span class="holiday-item">★ Dia ${f.dia}: ${f.nome}</span>`;
        });
    }

    calcularAutomatico();
}

function criarDiv(classe) { const d = document.createElement('div'); d.className = classe; return d; }
function animarTroca() { const g = document.getElementById('gridCalendario'); g.classList.remove('fade-anim'); void g.offsetWidth; g.classList.add('fade-anim'); }

window.calcularAutomatico = function () {
    const valor = parseFloat(document.getElementById('valorDia').value) || 0;
    let html = ''; let total = 0;
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    window.dadosExcel = [];

    diasSelecionados.forEach(dia => {
        let dObj = new Date(anoAtual, mesAtual - 1, dia);
        let dSem = diasSemana[dObj.getDay()];
        total += valor;
        let dataFmt = `${String(dia).padStart(2, '0')}/${String(mesAtual).padStart(2, '0')}/${anoAtual}`;

        html += `<div class="summary-item"><div class="summary-date"><b>${dia}</b> <small>${dSem}</small></div><div>R$ ${valor.toFixed(2)}</div></div>`;
        window.dadosExcel.push({ data: dataFmt, dia: dSem, valor: valor });
    });
    document.getElementById('tabelaAgenda').innerHTML = html;
    document.getElementById('totalBox').innerText = `R$ ${total.toFixed(2)}`;
}

// Utils
window.toggleMenu = () => { document.getElementById('sideMenu').classList.toggle('active'); document.getElementById('overlay').classList.toggle('active'); }
window.marcarFinaisSemana = () => {
    const ultimo = new Date(anoAtual, mesAtual, 0).getDate();
    diasSelecionados = [];
    for (let d = 1; d <= ultimo; d++) {
        let s = new Date(anoAtual, mesAtual - 1, d).getDay();
        if (s === 0 || s === 6) diasSelecionados.push(d);
    }
    atualizarCalendario(); toggleMenu();
}
window.limparTudo = () => { if (confirm("Limpar?")) { diasSelecionados = []; atualizarCalendario(); toggleMenu(); } }

window.gerarExcel = async function () {
    if (!window.dadosExcel || !window.dadosExcel.length) return alert("Nada para baixar.");
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Escala");
    ws.addRow(["Data", "Dia", "Valor"]);
    ws.getRow(1).font = { bold: true };
    window.dadosExcel.forEach(d => ws.addRow([d.data, d.dia, d.valor]));
    ws.addRow(["", "TOTAL:", document.getElementById('totalBox').innerText]);
    const buf = await wb.xlsx.writeBuffer();
    saveAs(new Blob([buf]), `Escala.xlsx`);
}

// Swipe
let ts = 0;
const sa = document.getElementById('swipeArea');
if (sa) {
    sa.addEventListener('touchstart', e => ts = e.changedTouches[0].screenX, { passive: true });
    sa.addEventListener('touchend', e => { if (e.changedTouches[0].screenX - ts > 50) mudarMes(-1); else if (e.changedTouches[0].screenX - ts < -50) mudarMes(1); }, { passive: true });
}