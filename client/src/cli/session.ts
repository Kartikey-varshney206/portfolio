import { projects } from '../data/projects';
import { runCommand, type CliResult } from './engine';
import { projectDirectory } from './directory';

export type CliEntry = { id: number; command: string; cwd: string; result: CliResult };
export type Session = {
  selectedRepo: string | null;
  cwd: string;
  entries: CliEntry[];
  history: string[];
  sequence: number;
  focusRequest: number;
  followUp: string | null;
};

export const initialSession: Session = {
  selectedRepo: null, cwd: '~', entries: [], history: [], sequence: 0, focusRequest: 0, followUp: null,
};

export type SessionAction =
  | { type: 'run'; raw: string }
  | { type: 'select'; repo: string }
  | { type: 'launch'; repo?: string };

/** In-memory only. `clear` clears the transcript, not the working project or input history. */
export function sessionReducer(state: Session, action: SessionAction): Session {
  if (action.type === 'select') {
    const project = projects.find(project => project.repo === action.repo);
    return project
      ? { ...state, selectedRepo: action.repo, cwd: projectDirectory(project), followUp: 'projects this' }
      : state;
  }
  if (action.type === 'launch') {
    const next = { ...state, focusRequest: state.focusRequest + 1 };
    if (!action.repo || !projects.some(project => project.repo === action.repo)) return next;
    return sessionReducer({ ...next, selectedRepo: action.repo }, {
      type: 'run', raw: 'Kartikey projects this',
    });
  }
  const command = action.raw.trim();
  if (!command) return state;
  const result = runCommand(command, state.selectedRepo, state.history, state.followUp, state.cwd);
  const id = state.sequence + 1;
  return {
    ...state, sequence: id, selectedRepo: result.selectedRepo ?? state.selectedRepo,
    cwd: result.cwd ?? state.cwd,
    followUp: result.followUp ?? state.followUp,
    history: [...state.history.slice(-99), command],
    entries: result.clear ? [] : [...state.entries.slice(-39), { id, command, cwd: state.cwd, result }],
  };
}
