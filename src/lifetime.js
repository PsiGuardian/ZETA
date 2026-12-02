// Legacy profiles retain chronological expiry; VITALIS has no age deadline.
export const ageAvailable=(a,advance=0)=>a.maxAge===null||a.age+advance<a.maxAge;
export const validLifetime=(a,enabled)=>Number.isSafeInteger(a.age)&&a.age>=0&&(enabled?a.maxAge===null:Number.isInteger(a.maxAge)&&ageAvailable(a));
