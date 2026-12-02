import {RELEASE_VERSION,SIMULATION_VERSIONS} from '../src/release.js';
const el=document.querySelector('[data-release-banner]');if(el)el.textContent='ZETA '+RELEASE_VERSION+(document.getElementById('biologyProfile')?'':' · protocole expérimental historique '+SIMULATION_VERSIONS.legacy);
