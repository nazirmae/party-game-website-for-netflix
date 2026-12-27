// One codebase, several sites: the Same Brain and Heist Crew addresses show only their own game.
export const SOLO = /same-brain/.test(location.hostname) ? "brain" : /heist-crew/.test(location.hostname) ? "heist" : null;
