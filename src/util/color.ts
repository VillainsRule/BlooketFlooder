export const red = (text: string): string => `\x1b[31m${text}\x1b[0m`;
export const yellow = (text: string): string => `\x1b[33m${text}\x1b[0m`;
export const orange = (text: string): string => `\u001b[38;5;208m${text}\u001b[0m`;
export const green = (text: string): string => `\x1b[32m${text}\x1b[0m`;
export const purple = (text: string): string => `\u001b[38;5;129m${text}\u001b[0m`;
export const bold = (text: string): string => `\x1b[1m${text}\x1b[0m`;