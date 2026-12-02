> Addendum 1.7.1 : fournisseur physique externe injecté, voir ../src/physics-port.js et ../README.md. Les références à HYDROS embarqué et aux anciennes commandes sont historiques.

> Historique 0.6.0 : depuis 0.6.1, la partie physique est implémentée dans HYDROS 0.1.0. Voir DECOUPLING.md. Les équations et paramètres restent inchangés.

# MATTER — ZETA 0.6.0

## Scope and scientific status

An optional physical-experiment sidecar. Actual autonomous `experiment`, `communicate` and `reproduce` decisions in ZETA drive the module; no recipe unlock or historical epoch gate. The original abstract knowledge, demographics, opportunities, entropy and topology are unchanged. Physical findings do not yet affect survival, economic production or the original knowledge masks. The two cultural ledgers are intentionally separate.

Inspired by the closed-loop experimental design protocol of MADE (Malik et al., ICML 2026, https://proceedings.mlr.press/v306/malik26a.html) and *Self-driving manufacturing* (npj Computational Materials 12, 350, 2026, https://doi.org/10.1038/s41524-026-02204-9). These are methodological references, not implemented algorithms or a claim of reproduction. See also *Designing physics experiments with artificial intelligence*, Nature 657, 47–58 (2026), https://doi.org/10.1038/s41586-026-10898-6. No new RH proof technique or Navier–Stokes result is implemented in this release; all nine historical arithmetic schedulers are preserved.

## Specimen design space

Four dry solids: stone, wood, fiber, clay. Each has representative illustrative SI constants: mass density kg/m³, thermal conductivity W/(m K), specific heat J/(kg K), Young modulus Pa, nominal indentation hardness Pa, combustion potential J/kg. Values are design parameters, not traceable material grades, validated measurements, or universal physical values. The last two are metadata only (no fracture, fire, combustion reaction or measured composite hardness). Water is an external fluid, and heat is an energy budget, not a solid material.

Specimen: 120 g; one or two solids; mass fraction of second solid in {0, 25, 50, 75}%; open porosity in {0, .2, .4}; aspect ratio L/w in {.25,1,4}; solid phases in axial series or parallel. Pure specimens ignore orientation. Ordering is canonical, so the unique count is 4×9 + 6×3×9×2 = 360. There are no named artifacts or hard-coded combinations of ingredients as recipes. The model still defines a restricted discrete parametric space, not unrestricted materials or chemistry.

Let m_i be mass in kg, rho_i the density, phi open porosity, V_s = sum(m_i/rho_i), V = V_s/(1-phi), w=(V/r)^(1/3), L=rw and A=w². Bulk density = m/V. Volumetric weights f_i=(m_i/rho_i)/V_s. Ideal axial mixture properties P_parallel = sum(f_i P_i); P_series = 1/sum(f_i/P_i). Pores are ideal connected longitudinal channels; E=(1-phi) E_solid, k=(1-phi) k_solid + phi k_air, k_air=.026 W/(m K). This is an idealized reduced geometry, not a constitutive model for arbitrary composites. K=EA/L, R=L/(kA). A nominal adiabatic probe adds Q=60 J, delta T=Q/sum(m_i c_i). This probe is not a dynamic heat solver, phase transition or temperature-dependent material model. Its energy is recorded as cumulative energy delivered, not a claim of complete world energy conservation.

Physics references: https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus ; https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer ; https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy .

## Experiment and knowledge cycle

Stock per cell: 24 kg of each locally present solid (legacy material bits 0,1,2,4); no regeneration. An independent energy allocation of 120 kJ per cell funds probes. Failed resource requests do not debit stock. A successful test consumes 120 g and 60 J, recording cumulative specimen mass; actual pieces are not individually placed on the map or recoverable. All tests are initiated only after an eligible agent chooses `experiment` in the pre-existing action policy. The objective is independently keyed by seed/tick/agent among four goals: log(1+K/m), log(1+R), relative net buoyant force in reference water, liters of pore volume per kg. Logs are applied to numerical SI ratios normalized by unit reference values (1 N/(m kg), 1 K/W); scores are model utilities, not a universal measure of technology. A proposal may use local solids and no unobserved score. Random control samples the discrete parameters, not uniformly over canonical configurations. Adaptive policy selects its best locally feasible *remembered* specimen for the chosen objective and mutates one parameter with probability .7 when possible; otherwise uses the random proposal. Both share the keyed random coordinates, but their stocks and knowledge can differ after the first experiment. Repeated specimens cost resources too. Improvement means a strict gain against the agent's previous best score for that objective, not global progress or a new invention. Agents retain at most 24 unique designs (FIFO eviction), can learn from a communicating peer, inherit one parental design at birth, and lose memories on death. No actual teaching, fabrication of functional devices, or construction exists yet.

## HYDROS interface

`world.enableMatter({policy:'adaptive'})`; `world.setFluidField(cell,{density:998,viscosity:.001,temperature:293.15,velocity:[.2,0,0]})` (SI, cell-level, 3-vector m/s). `world.matterReport()` returns latest specimen and fluid measurement, counters, stock and best designs; `world.snapshot().matter` is the checkpoint. Equivalent worker commands `enableMatter`, `setFluidField`, `matterReport`. `probeFluid(specimen,fluid)` exported independently. At fully immersed equilibrium, open pores fill, so displaced volume is V_s, not V. F_b = rho_f g V_s and net = F_b - mg; Re = rho_f |u| w / mu for stationary specimen. No hydrodynamic drag law, pressure transport, fluid evolution, two-way force feedback, surface tension, saturation kinetics or buoyancy dynamics; temperature is carried by interface but not yet used to alter solid properties. Adaptive buoyancy utility uses fixed reference water (not varying external field) for comparability; actual local field appears in the latest measurement. Field changes and new module state are saved and validated. Coupling to HYDROS and Three.js remains future work.

## Mathematical contracts

| ID | Contract | Status |
| --- | --- | --- |
| ZETA-MAT-001 | Canonical 360 specimen space; integer mass fractions | Enumeration and tests |
| ZETA-MAT-002 | rho V = m; mixture laws, axial geometry and positive stiffness | Algebra in idealized model; float tests |
| ZETA-MAT-003 | Per-cell and global component mass ledger: initial = stock + specimen mass | Exact integer checks |
| ZETA-MAT-004 | Initial probe budget = remaining + delivered; delivered = 60 × completed | Exact integer checks |
| ZETA-MAT-005 | Attempts = completed + unavailable + exhausted; catalog count = completed | Exact integer checks |
| ZETA-MAT-006 | Living incidences = learned − forgotten − lost | Exact integer checks |
| ZETA-MAT-007 | Fully immersed open-pore buoyancy and Reynolds diagnostic | Model equations and tests |
| ZETA-MAT-008 | Non-interference with core state and ENTROPY | Paired execution tests |

`assertInvariants()` verifies ledger and checkpoint consistency, including per-material mass from catalog counts, canonical IDs, score recomputation, and current living memories. It is not a formal Lean proof, hostile-input cryptographic validation, or a full replay proof. Use same runtime for exact snapshot reproduction. No external dependencies.

## Experimental protocol

`npm run matter -- 3 256 results/matter` reproduces the delivered 54 runs (9 arithmetic modes × 3 seeds × 2 policies; 13,824 total ticks). The full intended 12 × 816 run exceeded the available execution limit and was not completed; larger experiments can be run locally. CSV and JSON contain every result, mode-specific descriptive statistics and paired differences. Pooling is descriptive; same seeds across modes are not independent replicates. The two policies have the same legacy state and entropy at each paired endpoint. Report resource budgets, proposal counts, discovery diversity and score metrics; do not infer evolutionary superiority from this short run. The maximum score may saturate quickly because the space has only 360 canonical designs. Search quality should be tested on much larger, physically richer domains and matched completed evaluation budgets.
