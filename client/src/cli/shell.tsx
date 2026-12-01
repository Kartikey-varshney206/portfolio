import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { projects, type Project } from '../data/projects';
import { initialSession, sessionReducer, type CliEntry } from './session';

type PortfolioShell = {
  selectedProject: Project | null;
  cwd: string;
  entries: CliEntry[];
  history: string[];
  focusRequest: number;
  run: (raw: string) => void;
  selectProject: (repo: string) => void;
  launchCli: (repo?: string) => void;
};

const ShellContext = createContext<PortfolioShell | null>(null);

export function PortfolioShellProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialSession);
  const run = useCallback((raw: string) => dispatch({ type: 'run', raw }), []);
  const selectProject = useCallback((repo: string) => dispatch({ type: 'select', repo }), []);
  const launchCli = useCallback((repo?: string) => dispatch({ type: 'launch', repo }), []);
  const value = useMemo(() => ({
    selectedProject: projects.find(project => project.repo === state.selectedRepo) ?? null,
    cwd: state.cwd,
    entries: state.entries, history: state.history, focusRequest: state.focusRequest,
    run, selectProject, launchCli,
  }), [state, run, selectProject, launchCli]);
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

export function usePortfolioShell(): PortfolioShell {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error('Portfolio CLI must be inside its provider.');
  return shell;
}
