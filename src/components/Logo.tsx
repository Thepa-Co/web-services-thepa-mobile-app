const Logo: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <span className="logo" style={{ fontSize: size }} aria-label="Thépa">
    thépa
    <span className="dot" style={{ width: size * 0.32, height: size * 0.32 }} />
  </span>
);

export default Logo;
