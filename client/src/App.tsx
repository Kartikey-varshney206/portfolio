import { PortfolioShellProvider } from './cli/shell';
import PortfolioTerminal from './cli/PortfolioTerminal';
import Cover from './editorial/Cover';
import Masthead from './editorial/Masthead';
import Work from './editorial/Work';
import Studio from './editorial/Studio';
import { useScrollMaterialize } from './editorial/useScrollMaterialize';

export default function App() {
  useScrollMaterialize();
  if (window.location.pathname !== '/' && window.location.pathname !== '/index.html') {
    return <main className="frame" style={{paddingBlock:'15vh'}}><p>404 / Portfolio index</p><h1 style={{font:'clamp(48px,8vw,110px) var(--display)'}}>Page not found.</h1><a href="/">Return to the portfolio ↗</a></main>;
  }
  return <PortfolioShellProvider><Masthead/><main><Cover/><PortfolioTerminal/><Work/><Studio/></main></PortfolioShellProvider>;
}
