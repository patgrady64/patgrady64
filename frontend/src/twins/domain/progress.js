export const TASKS = Object.freeze(['reader','morse','detective','drawing']);
export function completeTask(previous,id) {return TASKS.includes(id)?[...new Set([...previous.filter(x=>TASKS.includes(x)),id])]:previous;}
export function progressPercent(done) {return Math.round(TASKS.filter(t=>done.includes(t)).length/TASKS.length*100);}
export function clampPage(page,total) {const n=Number(page); return Math.max(1,Math.min(total,Number.isInteger(n)?n:1));}
