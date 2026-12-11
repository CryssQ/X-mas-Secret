import XPassportSeal from "./XPassportSeal";
export default function XPassportReverse({active,unlocked,onDiscover}: {active:boolean;unlocked:boolean;onDiscover:(angle:number)=>Promise<void>}) {
  return <div className="xp-reverse-wrap"><svg viewBox="0 0 1580 1000" role="img" aria-label="Reverse of Xmas Passport, engraved Christmas seal" className="xp-reverse-art">
    <defs><linearGradient id="xp-reverse-bg" x2="1" y2="1"><stop stopColor="#315b46"/><stop offset=".48" stopColor="#192820"/><stop offset="1" stopColor="#0b100e"/></linearGradient></defs>
    <rect width="1580" height="1000" fill="url(#xp-reverse-bg)"/>
    <rect x="24" y="24" width="1532" height="952" fill="none" stroke="#d4b87a" strokeWidth="3"/>
    <g fill="none" stroke="#d4b87a" opacity=".12">{Array.from({length:24},(_,i)=><ellipse key={i} cx="790" cy="500" rx={300+i*19} ry={130+i*12} transform={`rotate(${i*7.5} 790 500)`}/>)}</g>
    <g fill="#ead7a9" textAnchor="middle"><text x="790" y="135" fontSize="38" letterSpacing="12">THE CHRISTMAS ARCHIVE</text><text x="790" y="840" fontFamily="Georgia, serif" fontStyle="italic" fontSize="48">Not everything is written in ink.</text><text x="790" y="925" fontSize="28" letterSpacing="8">EST. 2026 · NORTH POLE</text></g>
  </svg><XPassportSeal active={active} unlocked={unlocked} onDiscover={onDiscover}/></div>;
}
