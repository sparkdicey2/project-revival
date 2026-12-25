export function SessionConfetti() {
  return <div className="session-confetti" aria-hidden="true">{Array.from({length:32},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${(i%6)*.07}s`,transform:`rotate(${i*31}deg)`}} />)}</div>;
}