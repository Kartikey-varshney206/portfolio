import { PortfolioShellProvider } from './cli/shell';
import PortfolioCursor from './components/PortfolioCursor';
import PortfolioTerminal from './cli/PortfolioTerminal';
import Cover from './editorial/Cover';
import Masthead from './editorial/Masthead';
import ScrollStory from './editorial/ScrollStory';
import Work from './editorial/Work';
import Studio from './editorial/Studio';
import SplashScreen from './editorial/SplashScreen';
import Awards from './editorial/Awards';
import { useScrollMaterialize } from './editorial/useScrollMaterialize';

export default function App() {
  useScrollMaterialize();
  const basePath = import.meta.env.BASE_URL;
  const pathname = window.location.pathname;
  if (pathname !== basePath && pathname !== `${basePath}index.html`) {
    return <main className="frame" style={{paddingBlock:'15vh'}}><p>404 / Portfolio index</p><h1 style={{font:'clamp(48px,8vw,110px) var(--display)'}}>Page not found.</h1><a href={basePath}>Return to the portfolio ↗</a></main>;
  }
  return <PortfolioShellProvider><PortfolioCursor/><SplashScreen/><Masthead/><main><Cover/><div className="st-studio"><Awards/></div><PortfolioTerminal/><Work/><ScrollStory id="idea-to-making"/><Studio/></main></PortfolioShellProvider>;
}
