/- Draft mathematical lemmas, not compiled in this release.
   These abstract integer contracts are not refinement proofs of JavaScript. -/
import Mathlib

namespace ZetaIntegration

theorem populationBalance (n next deaths births survivors : Nat)
    (h₁ : n = survivors + deaths) (h₂ : next = survivors + births) :
    n + births = next + deaths := by omega

theorem boundedOffset (offset period : Nat) (h : offset < period) :
    offset + 1 ≤ period := by omega

theorem massAfterExperiment (stock spent total consumption : Nat)
    (h : stock + spent = total) (hc : consumption ≤ stock) :
    (stock - consumption) + (spent + consumption) = total := by omega

theorem appendStep (tick n horizon : Nat) (h : tick + n ≤ horizon) :
    tick ≤ horizon ∧ tick + n ≤ horizon := by omega

end ZetaIntegration
