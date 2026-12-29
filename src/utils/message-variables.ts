// What can be put in a message, in the order of the chips. The API fills them for each booking.
export const MESSAGE_VARIABLES = ['patient', 'doctor', 'date', 'time', 'branch', 'fee'] as const;
export type MessageVariable = (typeof MESSAGE_VARIABLES)[number];

const VARIABLE = new RegExp(`\\{(${MESSAGE_VARIABLES.join('|')})\\}`, 'g');

export function replaceVariables(text: string, replace: (variable: MessageVariable) => string): string {
  return text.replace(VARIABLE, (_, variable) => replace(variable));
}
