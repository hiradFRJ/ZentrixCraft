import logo from "../assets/zentrixcraft.svg";

export default function BrandMark({ size = 42 }: { size?: number }) {
  return <img className="brand-mark" src={logo} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
