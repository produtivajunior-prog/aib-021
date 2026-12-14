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
      Constelacao / Planejamento / MeuNucleo / ui .jsx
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
- Categorias (uma página cada): Projetos (RAF, jantar de finalização, reconhecimento de consultores), Engajamento dos núcleos, Pendências institucionais, Decisões e acontecimentos. Mais: Visão geral, Busca e consulta, Painéis e indicadores.
- `constants.js`: categorias, tipos de registro e campos de cada tipo (o formulário se monta a partir daqui). `logic.js`: regras (atrasos, prazos de bonificação, informações pendentes, diferenças "de → para").
- `store.jsx`: estado, permissões por perfil (VP / diretor de núcleo) e ações. Regra central: registro nunca é apagado nem sobrescrito em silêncio; cada atualização guarda o que mudou, quem e quando.
- Preparado para integração futura: o estado fica isolado em `store.jsx`; trocar o armazenamento local por Neon exige mexer só nele.
