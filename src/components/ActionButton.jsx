export default function ActionButton({
  href,
  type = 'button',
  className = '',
  onClick,
  children,
  ...props
}) {
  const Tag = href ? 'a' : 'button';

  return (
    <Tag
      href={href}
      type={href ? undefined : type}
      onClick={onClick}
      className={`btn btn--pulse ${className}`.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
}
