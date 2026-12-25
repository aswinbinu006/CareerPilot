// Buttons stay anchored in place for crisp, predictable pointer targeting.
export default function MagneticButton({ children, className = '' }) {
  if (!className) return children;
  return <div className={className}>{children}</div>;
}
