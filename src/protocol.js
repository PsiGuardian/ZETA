import {ZetaEngine,opportunity} from './index.js';
/** Stateful request handler for Web Workers or other isolated simulation hosts. */
export function createProtocol(dependencies={}){
  let engine=null;
  const requireEngine=()=>{if(!engine)throw new Error('Initialize first');return engine;};
  return function handle(message){
    const {id,command,args={}}=message??{};
    try{
      let value;
      switch(command){
        case 'init':engine=new ZetaEngine(args.config,dependencies);value=engine.snapshot();break;
        case 'restore':engine=ZetaEngine.restore(args.snapshot,dependencies);value=engine.snapshot();break;
        case 'step':{const e=requireEngine();value=e.step(args.n??1);break;}
        case 'snapshot':value=requireEngine().snapshot();break;
        case 'enableConfluence':value=requireEngine().enableConfluence();break;
        case 'confluenceReport':value=requireEngine().confluenceReport(args.agentId);break;
        case 'enableDivergence':value=requireEngine().enableDivergence();break;
        case 'trackDivergence':value=requireEngine().trackDivergence(args.agentId);break;
        case 'divergenceReport':value=requireEngine().divergenceReport(args.agentId);break;
        case 'enableCoevolution':value=requireEngine().enableCoevolution(args);break;
        case 'coevolutionReport':value=requireEngine().coevolutionReport();break;
        case 'enableInstitution':value=requireEngine().enableInstitution(args);break;
        case 'institutionReport':value=requireEngine().institutionReport();break;
        case 'enableLingua':value=requireEngine().enableLingua(args);break;
        case 'linguaReport':value=requireEngine().linguaReport(args.agentId);break;
        case 'enableLogos':value=requireEngine().enableLogos(args);break;
        case 'logosReport':value=requireEngine().logosReport(args.agentId);break;
        case 'enableMatter':value=requireEngine().enableMatter(args);break;
        case 'cognitionReport':value=requireEngine().cognitionReport(args.agentId);break;
        case 'matterReport':value=requireEngine().matterReport();break;
        case 'setFluidField':requireEngine().setFluidField(args.cell,args.fluid);value=true;break;
        case 'enableEntropy':value=requireEngine().enableEntropy();break;
        case 'topologyReport':value=requireEngine().topologyReport(args);break;
        case 'entropyReport':value=requireEngine().entropyReport();break;
        case 'summary':value=requireEngine().summary();break;
        case 'influence':requireEngine().setInfluence(args.agentId,args.action,args.strength,args.duration);value=true;break;
        case 'clearInfluence':requireEngine().clearInfluence(args.agentId);value=true;break;
        case 'traceStep':{const e=requireEngine();e.traceNext(args.agentId);const summary=e.step();value={summary,trace:e.lastTrace};break;}
        case 'opportunity':{const e=requireEngine();if(!Number.isInteger(args.epoch)||args.epoch<0||args.epoch*e.config.period>=e.config.maxTicks||!Number.isInteger(args.cell)||args.cell<0||args.cell>=e.state.cells.length)throw new RangeError('Opportunity coordinates');value=opportunity(e.config,args.epoch,args.cell);break;}
        case 'assertInvariants':value=requireEngine().assertInvariants();break;
        default:throw new Error('Unknown command');
      }
      return {id,ok:true,value};
    }catch(error){return {id,ok:false,error:String(error.message??error)};}
  };
}
