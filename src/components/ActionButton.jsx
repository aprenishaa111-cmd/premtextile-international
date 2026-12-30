export function ButtonLabel({ children }) {
  return <span className="button-label">
    <span className="button-label__track">
      <span>{children}</span><span aria-hidden="true">{children}</span>
    </span>
  </span>;
}

export default function ActionButton({ href, type = 'button', className = '', onClick, children, ...props }) {
  const Tag = href ? 'a' : 'button';
  return <Tag href={href} type={href ? undefined : type} onClick={onClick}
    className={('btn ' + className).trim()} {...props}>
    <ButtonLabel>{children}</ButtonLabel>
  </Tag>;
}
