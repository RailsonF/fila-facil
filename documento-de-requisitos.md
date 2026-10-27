# DOCUMENTO DE ESPECIFICAÇÃO DE REQUISITOS

| Data | Versão | Descrição | Responsável |
| :--- | :--- | :--- | :--- |
| 07/09/2026 | 1.0 | Versão inicial baseada na documentação do projeto de extensão | Michely Costa Dantas |

---

## Identificação

* **Código do Projeto:** EXT-SI-FF01
* **Nome do Projeto:** Fila Fácil - Sistema de Senhas para UBS e Clínicas
* **Gerente do Projeto:** Equipe do Projeto de Extensão III
* **Cliente:** Unidades Básicas de Saúde (UBS) e Clínicas

---

## 1. Introdução

O objetivo deste documento é descrever e especificar as necessidades do projeto Fila Fácil, com o intuito de servir de agente facilitador no gerenciamento dos requisitos do projeto e no posterior desenvolvimento do software. O sistema propõe a substituição das senhas físicas de papel por senhas virtuais acessíveis via navegador web, permitindo que os pacientes aguardem o atendimento de forma externa e organizada.

---

## 2. Visão Geral do Sistema

O Fila Fácil é um sistema digital de gerenciamento de filas voltado para estabelecimentos de saúde (como Unidades Básicas de Saúde, clínicas e laboratórios) que operam por ordem de chegada.

* **Perspectiva da Solução:** Aplicação web responsiva (frontend em React/TypeScript, backend em Express.js, banco de dados PostgreSQL) que opera sem a necessidade de instalação prévia de aplicativos ou de hardwares específicos de impressão de senhas.
* **Principais Funcionalidades:** Retirada de senha via leitura de QR Code, preenchimento de formulário unificado, acompanhamento da fila em tempo real pelo paciente, painel administrativo (*dashboard*) para a recepção gerenciar o fluxo e disparo automatizado de notificações via WhatsApp.
* **Características dos Usuários:**
  * **Pacientes:** Usuários comuns que acessam o sistema via smartphone para retirar senha e monitorar sua vez.
  * **Recepcionistas / Equipe de Atendimento:** Funcionários do estabelecimento que operam o painel para chamar senhas, controlar status (em atendimento, ausente) e gerenciar o fluxo diário.
* **Restrições:** O escopo exclui agendamentos prévios para dias futuros e integrações complexas com prontuários eletrônicos externos ou sistemas do SUS nesta versão de protótipo.

---

## 3. Requisitos do Sistema

Cada requisito levantado deve ter seu nível de prioridade identificado pelos envolvidos, conforme legenda e tabela abaixo:

### Legenda de Prioridade

| Código | Nome | Descrição |
| :--- | :--- | :--- |
| **O** | Obrigatório | Requisitos sem o qual o sistema não poderá entrar em funcionamento. |
| **I** | Importante | Requisitos fundamentais, mas que não impedem que parte do sistema entre em funcionamento. |
| **D** | Desejável | Requisitos que não impedem a entrada em funcionamento do sistema sem sua implementação, podendo ser contemplado posteriormente. |

### Tipos de Requisitos

| Tipo de Requisito | Sigla |
| :--- | :--- |
| Requisitos de Negócio | RN |
| Requisitos Funcionais | RF |
| Requisitos Não Funcionais | RNF |
| Casos de Uso | UC |

---

### 3.1. Requisitos Funcionais

#### REQUISITOS DE GESTÃO DE FILAS E ATENDIMENTO

##### Macro Requisito: Módulo do Paciente

* **Retirada de Senha Virtual**
  * **Identificador:** RF-001
  * **Descrição:** O sistema deve permitir que o paciente acesse a plataforma via leitura de QR Code ou link, preencha um formulário unificado (Nome Completo, CPF, Telefone, Tipo de Atendimento e Motivo) e receba uma senha numérica para o atendimento do dia.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** O formulário deve validar campos obrigatórios (CPF e Telefone).

* **Acompanhamento da Fila em Tempo Real**
  * **Identificador:** RF-002
  * **Descrição:** O sistema deve disponibilizar uma página web para o paciente acompanhar em tempo real a sua posição atual na fila e o status do atendimento.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** A página deve atualizar dinamicamente conforme a recepção chama os próximos números.

* **Notificação Automática**
  * **Identificador:** RF-003
  * **Descrição:** O sistema deve disparar um alerta automático via WhatsApp (utilizando a API `whatsapp-web.js`) avisando o paciente quando faltar apenas 3 pessoas para o seu atendimento.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Requer integração estável com o serviço de mensageria.

##### Macro Requisito: Módulo da Recepção (Dashboard)

* **Painel de Controle (Dashboard) da Recepção**
  * **Identificador:** RF-004
  * **Descrição:** O sistema deve prover um painel administrativo para a equipe da recepção visualizar a lista completa de pacientes em fila, discriminados por status (Aguardando, Em Atendimento, Ausente) e Tipo de Atendimento.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Interface central para a operação diária da unidade.

* **Acionamento de Próximo Atendimento**
  * **Identificador:** RF-005
  * **Descrição:** O dashboard deve conter um botão "Chamar Próximo" que atualiza a ordem da fila, altera o status do paciente atual e dispara a notificação correspondente.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Automatiza o fluxo operacional da recepção.

* **Gestão de Ausências**
  * **Identificador:** RF-006
  * **Descrição:** O sistema deve permitir que a recepcionista marque um paciente como "Ausente", registrando a ocorrência e chamando automaticamente o próximo da fila.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Evita retenção da fila por pacientes que não estão presentes no momento do chamado.

---

### 3.2. Requisitos Não Funcionais

#### REQUISITOS DE USABILIDADE

* **Facilidade de Acesso (Operacionalidade)**
  * **Identificador:** RNF-001 *(Nota: ajustado de RF-001 conforme contexto de não funcional)*
  * **Descrição:** O sistema deve ser acessível diretamente via navegador web de smartphones e dispositivos móveis comuns, dispensando a necessidade de download de aplicativos nativos nas lojas de app.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Focado na inclusão digital de pacientes de diferentes faixas etárias nas UBS.

#### REQUISITOS DE DESEMPENHO E CONFIABILIDADE

* **Eficiência de Resposta**
  * **Identificador:** RNF-002
  * **Descrição:** A geração de senhas e a atualização do painel em tempo real na interface web devem ocorrer de maneira instantânea (em poucos segundos), garantindo agilidade no fluxo presencial.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Essencial para evitar aglomerações e filas físicas no balcão.

#### REQUISITOS DE CUSTO E INFRAESTRUTURA

* **Viabilidade Econômica (Custo Zero de Hardware)**
  * **Identificador:** RNF-003
  * **Descrição:** O sistema não deve exigir aquisição de hardwares dedicados, impressoras térmicas de senhas ou papéis especiais, operando inteiramente via infraestrutura de nuvem e dispositivos já existentes.
  * **Fonte:** Documentação Fila Fácil
  * **Prioridade:** O
  * **Data:** 07/09/2026
  * **Observação:** Fator crítico para a adoção em unidades públicas de saúde de baixo orçamento.

---

## 4. Referências

| Título do documento | Data | Fonte de origem |
| :--- | :--- | :--- |
| Documentação do Projeto Fila Fácil | 07/09/2026 | Projeto de Extensão III Sistemas de Informação (UNINASSAU) |
| Norma NBR ISO/IEC 9126-1 Engenharia de Software | 07/09/2026 | ABNT/ISO |

---

## 5. Aprovação

* **Davi Emanuel Reis Costa** (UI/UX) — Data: \_\_\_\_\_\_\_\_\_
* **Felipe Davids de Lima Angelo** (Desenvolvedor) — Data: \_\_\_\_\_\_\_\_\_
* **Karolayne Lira da Silva** (QA) — Data: \_\_\_\_\_\_\_\_\_
* **Railson Furtado da Silva** (Desenvolvedor) — Data: \_\_\_\_\_\_\_\_\_
