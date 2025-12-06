# Minha-Escala-SP
Aplicação Web (SPA) para gestão de escalas de trabalho e cálculo de plantões. Possui integração com Firebase, geração de relatórios em Excel, calendário interativo com feriados nacionais/SP e suporte mobile (swipe). Feito com HTML, CSS e JS Puro.
# 📅 Minha Escala SP

![Status do Projeto](https://img.shields.io/badge/Status-Funcional-brightgreen)
![Firebase](https://img.shields.io/badge/Backend-Firebase-orange)
![Javascript](https://img.shields.io/badge/Code-Vanilla%20JS-yellow)

Uma **Single Page Application (SPA)** leve e responsiva desenvolvida para profissionais que trabalham por escala/plantão. O aplicativo permite selecionar os dias trabalhados, calcular automaticamente os ganhos mensais, salvar os dados na nuvem e exportar relatórios detalhados.

## ✨ Funcionalidades

- **🗓️ Calendário Interativo:** Selecione os dias de trabalho com um clique.
- **☁️ Sincronização na Nuvem:** Login com Google e persistência de dados via **Firebase Firestore**. Seus dados salvos em um dispositivo aparecem em outro.
- **🇧🇷 Feriados Automáticos:** Exibe feriados Nacionais e Estaduais (SP) com destaque visual e legenda. Calcula automaticamente feriados móveis (Páscoa, Carnaval, Corpus Christi).
- **💰 Cálculo Financeiro:** Defina o valor da diária e veja o total acumulado em tempo real.
- **📊 Exportação Excel:** Gera planilhas `.xlsx` formatadas com datas, dias da semana e valores.
- **📱 Mobile-First:** Design 100% responsivo com suporte a gestos (Swipe) para trocar de mês no celular.
- **🎨 Interface Limpa:** Feedback visual imediato e animações suaves.

## 🛠️ Tecnologias Utilizadas

* **Frontend:** HTML5, CSS3 (Variáveis CSS, Flexbox, Grid), JavaScript (ES6+).
* **Backend as a Service:** Firebase Auth (Google Sign-in) e Firebase Firestore.
* **Bibliotecas:**
    * [ExcelJS](https://github.com/exceljs/exceljs) (Geração de planilhas).
    * [FileSaver.js](https://github.com/eligrey/FileSaver.js) (Download de arquivos).

## 📂 Estrutura do Projeto

```text
/
├── index.html   # Estrutura HTML e importação de bibliotecas
├── style.css    # Estilização, responsividade e animações
└── script.js    # Lógica de calendário, feriados, Firebase e Excel
