# Arquitetura do Hub da VP

O Hub é a "casca" (menu, identidade visual, rotas). Cada módulo é independente e fica numa pasta própria.

```
src/
  main.jsx                      ponto de entrada (só abre o Hub)
  hub/                          pertence ao HUB (nunca a um módulo)
    hub.css                     IDENTIDADE VISUAL: cores, fontes, menu lateral, cartões
    HubApp.jsx                  menu lateral + rotas (#/planejamento, #/memoria ...)
    modules.js                  REGISTRO de módulos (única lista a editar)
    Home.jsx / EmBreve.jsx      página inicial e página de reserva
  modules/
    planejamento/               módulo Planejamento Estratégico (preservado)
      index.jsx                 entrada do módulo (cabeçalho, abas, perfis demo)
      store.jsx, data.js        estado e dados DO MÓDULO (chave localStorage própria)
      Planejamento / ui .jsx
      planejamento.css          estilos restritos a .pe-root; usam os tokens do Hub
    memoria/                    (a criar) Memória Institucional
```

## Regras de independência
- **Dados:** cada módulo tem seu próprio estado e sua própria chave de armazenamento (`hubvp.<módulo>.v1`). Um módulo não importa arquivos de outro.
- **Visual:** cores, fontes, raios e sombras vêm das variáveis de `src/hub/hub.css` (`--accent`, `--panel`, `--line`...). O CSS do módulo fica dentro de uma classe raiz própria (ex.: `.pe-root`) para não afetar outros módulos.
- **Navegação:** o Hub controla a rota (`#/<path>`). Dentro do módulo, as abas e telas são do módulo.

## Como adicionar um módulo
1. Crie `src/modules/<nome>/index.jsx` exportando o componente do módulo (com seu CSS raiz próprio).
2. Em `src/hub/modules.js`, troque `component: null` pelo `lazy(() => import(...))` do módulo (ou adicione uma nova entrada).
3. Pronto: menu, página inicial e rota passam a incluí-lo.

## Módulo Memória Institucional (`src/modules/memoria/`)

Camada de **memória e acompanhamento**: guarda acontecimentos e histórico, sem duplicar controles financeiros/operacionais existentes.
Dados e estilos independentes (`hubvp.memoria.v2`, classe `.mi-root`).
- Categorias (uma página cada): Projetos (RAF e jantar de finalização; reconhecimentos agora ficam no módulo próprio), Engajamento dos núcleos, Pendências institucionais, Decisões e acontecimentos. Mais: Visão geral, Busca e consulta, Painéis e indicadores.
- `constants.js`: categorias, tipos de registro e campos de cada tipo (o formulário se monta a partir daqui). `logic.js`: regras (atrasos, prazos de bonificação, informações pendentes, diferenças "de → para").
- `store.jsx`: estado, permissões por perfil (VP / diretor de núcleo) e ações. Regra central: registro nunca é apagado nem sobrescrito em silêncio; cada atualização guarda o que mudou, quem e quando.
- Preparado para integração futura: o estado fica isolado em `store.jsx`; trocar o armazenamento local por Neon exige mexer só nele.


## Estrutura do Hub (dois ambientes)

- **Entrada**: tela inicial que pede para escolher "Hub da VP" ou "Área dos membros". É só uma demonstração: **ainda não existe login nem proteção real**. A escolha fica no navegador (`hubvp.ambiente`). Próxima etapa: login real (Neon) e lista de membros da VP.
- **Área dos membros** (`src/hub/AreaMembros.jsx`): só cards de links. Para ativar um card, preencha o `url` em `src/hub/links.js`. Sem `url`, aparece "Link a configurar". Nenhuma informação interna da VP é carregada nesse ambiente.
- **Hub da VP** (`src/hub/modules.js`): Acompanhamento Financeiro (prévia demonstrativa), Reconhecimento e Bonificações (módulo próprio, `hubvp.reconhecimento.v1`), Planejamento Estratégico, Memória Institucional (`hubvp.memoria.v3`), Central de Links (`hubvp.links.v1`) e Central de Processos (`hubvp.processos.v1`).
- **Central de Processos**: começa vazia de propósito. Arquivos HTML de execução guiada vão em `public/processos/<nome>/index.html` e são informados como `/processos/<nome>/index.html`.
- **Como adicionar um módulo**: criar a pasta em `src/modules/<nome>/` (com `index.jsx`) e registrar em `src/hub/modules.js`.
- Os links e processos ficam salvos só no navegador. Nenhuma ferramenta externa é integrada: são apenas atalhos.

## Módulos operacionais (prévias para migração)

- `pipj` (Gestão de PIPJ): Visão geral, Aprovação, Gerenciamento e Registros de alterações. Chave `hubvp.pipj.v1`, compartilhada com os formulários da Área dos membros (`src/hub/FormulariosMembro.jsx`: Solicitar PIPJ e Registrar ausência), que só enviam dados. A estrutura está pronta para a importação futura do sistema atual.
- `pagamentos` (kanban de Processos de Pagamento, como no Monday), `gasolina` (Gestão de Gasolina) e `ausencias` (Gestão de Ausências, lê as ausências enviadas pelos membros): dados fictícios no navegador. O sistema real não é alterado.
- Peças comuns: `src/hub/ui.jsx` (janela, campo, selo, aviso) e `src/hub/useLocal.js` (guarda no navegador + formatadores).
- A sigla correta é **PIPJ** (não PPJ).

## Central de Processos (formato do sistema atual)

`src/modules/processos/seed.js` traz os 3 processos transcritos da gravação do "Central VP" (Retirada de PIPJ, Adição de saldo no Caju, Fechamento financeiro mensal) e as siglas. Novos processos são criados pelo botão "Novo processo", com um texto simples (`# Fase`, `PAPEL: passo`, `! aviso`, `@desvio`, `| tabela`). Fluxogramas: coloque o arquivo em `public/processos/` e informe o caminho no processo. Todos os nomes e valores das prévias são fictícios (sobrenome "Exemplo", valores redondos).
