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

Hub de Gestão e Memória Institucional. Dados e estilos independentes (`hubvp.memoria.v1`, classe `.mi-root`).
- `constants.js`: categorias, tipos de acontecimento e campos de cada tipo. `logic.js`: regras (atraso, pendências, diferenças de histórico).
- `store.jsx`: estado, permissões por perfil e ações (criar, atualizar preservando histórico, importar sem duplicar).
- Telas: `VisaoGeral`, `Registrar`, `Historico` (lista + detalhe com linha do tempo), `Analises` (engajamento, recebimentos, projetos, relatórios).
- Regra central: um registro nunca é apagado nem sobrescrito em silêncio; cada atualização guarda "de → para", quem e quando.
- Integração futura: o extrato é um exemplo fixo (`extratoDemo`); registros importados levam `origem: 'importado'` e `refExterna` para evitar duplicidade.
