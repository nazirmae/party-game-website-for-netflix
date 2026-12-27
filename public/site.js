// One codebase, several sites: the Same Brain, Heist Crew and Last One Standing addresses show only their own game.
export const SOLO = /same-brain/.test(location.hostname) ? "brain" : /heist-crew/.test(location.hostname) ? "heist" : /last-one-standing/.test(location.hostname) ? "last" : /tall-tales/.test(location.hostname) ? "tale" : null;
