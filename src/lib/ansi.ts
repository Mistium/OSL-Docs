/* Match terminal controls, including an unfinished sequence at the end of a
   worker update. The next update contains the entire output so far. */
export const controls = /(?:\x1b\[|\x9b)[0-?]*[ -/]*(?:[@-~]|$)|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\|$)|\x1b(?:[ -/]*[0-~])?/g;
export const plainOutput = (text: string) => text.replace(controls, "");
