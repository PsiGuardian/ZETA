import {thetaWindow,thetaDiagnostics} from '../src/theta.js';
const result={epochs:102,period:8,cells:36,meanWidths:{leeNosal:0,schoenfeld:0},narrower:0,maxObservedCDF:0,maxTheoreticalCDF:0,maxObservedPrefix:0};
for(let e=0;e<result.epochs;e++){const a=thetaWindow(e,8),b=thetaWindow(e,8,'schoenfeld');result.meanWidths.leeNosal+=(a.b-a.a)/result.epochs;result.meanWidths.schoenfeld+=(b.b-b.a)/result.epochs;result.narrower+=Number(a.b<b.b);result.maxObservedCDF=Math.max(result.maxObservedCDF,a.observed);result.maxTheoreticalCDF=Math.max(result.maxTheoreticalCDF,a.delta);result.maxObservedPrefix=Math.max(result.maxObservedPrefix,thetaDiagnostics(a,36).prefixError);}
console.log(JSON.stringify(result,null,2));
