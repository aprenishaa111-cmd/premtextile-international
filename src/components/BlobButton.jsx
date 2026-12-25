export default function BlobButton({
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
      className={`btn btn--blob ${className}`.trim()}
      {...props}
    >
      <span className="btn__label">{children}</span>
      <span className="btn__inner" aria-hidden="true">
        <span className="btn__blobs">
          <span className="btn__blob" />
          <span className="btn__blob" />
          <span className="btn__blob" />
          <span className="btn__blob" />
        </span>
      </span>
    </Tag>
  );
}