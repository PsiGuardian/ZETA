// Gaussian fusion is opt-in: caller asserts independent errors for one stable quantity.
export function fuseIndependent(rows) {
 if (!Array.isArray(rows) || !rows.length || rows.length>4096) throw new RangeError('invalid evidence');
 const ids=new Set(); let mean=0, variance=0;
 for (const [i,r] of rows.entries()) {
  if(typeof r?.id!=='string'||!r.id||ids.has(r.id)||!Number.isFinite(r.value)||!Number.isFinite(r.sigma)||r.sigma<1e-100||r.sigma>1e100||Math.abs(r.value)>1e100) throw new RangeError('invalid evidence');
  ids.add(r.id);const v=r.sigma**2;
  if(i===0){mean=r.value;variance=v;continue;}
  const gain=variance/(variance+v);mean+=(r.value-mean)*gain;variance=variance<=v?variance/(1+variance/v):v/(1+v/variance);
 }
 return {mean,sigma:Math.sqrt(variance),count:ids.size,assumption:'independent-gaussian-stationary'};
}
