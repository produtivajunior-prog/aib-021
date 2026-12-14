import { Icon } from './icons.jsx';

// Card de acesso a uma ferramenta EXTERNA. É apenas um link: o Hub não integra nem altera a ferramenta.
export default function LinkCard({ item, acao }) {
  const ativo = !!item.url;
  const Tag = ativo ? 'a' : 'div';
  const props = ativo ? { href: item.url, target: item.url.startsWith('/') ? undefined : '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Tag className={'hub-link' + (ativo ? '' : ' off')} {...props}>
      <span className="hl-ic"><Icon name={item.icon || 'link'} /></span>
      <div className="hl-tx"><b>{item.nome}</b><span>{item.desc}</span></div>
      <span className="hl-st">{ativo ? <>Acessar <Icon name="ext" /></> : 'Link a configurar'}</span>
      {acao}
    </Tag>
  );
}
