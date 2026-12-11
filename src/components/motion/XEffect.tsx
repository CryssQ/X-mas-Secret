/** Original CSS-only effect, mounted once after a confirmed action. */
export default function XEffect() {
  return <span className="xm-effect" aria-hidden="true">{Array.from({length: 8}, (_, i) => <span key={i} style={{transform: `rotate(${i * 45}deg)`}}><i/></span>)}</span>;
}
