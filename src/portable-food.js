// Contract only; no mass arithmetic or storage implementation in ZETA.
export function requirePortableFood(port){const p=port?.portableFood;if(p?.version!==1||!['initialize','carried','collect','eat','abandon','assert'].every(k=>typeof p[k]==='function'))throw Error('NATURA portable food port v1 required');return p;}
