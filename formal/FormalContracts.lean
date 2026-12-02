/- Candidate proofs. No local Lean compilation in release 1.1.0.
   These are mathematical abstractions, not a refinement proof of JS. -/
import Mathlib

namespace ZetaFormal

-- ZETA-GRH-004: dyadic projection, assuming the established bit-length inequality.
theorem mappedOffset (p k b : ℕ) (hp : 0 < p) (hk : k < b) :
    p * k / b < p := by
  have hb : 0 < b := by omega
  apply (Nat.div_lt_iff_lt_mul hb).2
  exact Nat.mul_lt_mul_of_pos_left hk hp

-- ZETA-DYN: row and column balances for surviving populations.
theorem demographicBalance (n next deaths births survivors : ℕ)
    (h₁ : n = survivors + deaths) (h₂ : next = survivors + births) :
    n + births = next + deaths := by omega

-- ZETA-MAT: discrete stock conservation.
theorem stockBalance (stock spent total consumption : ℕ)
    (h : stock + spent = total) (hc : consumption ≤ stock) :
    stock - consumption + (spent + consumption) = total := by omega

-- ZETA-THETA-003: denominator positivity and error bound in exact reals.
theorem cdfError (L E r ea ex eb : ℝ)
    (hE : 0 ≤ E) (hL : 2 * E < L) (hr0 : 0 ≤ r) (hr1 : r ≤ 1)
    (ha : |ea| ≤ E) (hx : |ex| ≤ E) (hb : |eb| ≤ E) :
    |(ex - (1-r)*ea - r*eb) / (L+eb-ea)| ≤ 2*E/(L-2*E) := by
  have aa := abs_le.mp ha
  have xx := abs_le.mp hx
  have bb := abs_le.mp hb
  have hD : 0 < L + eb - ea := by linarith
  have hD' : 0 < L - 2*E := by linarith
  have hDle : L - 2*E ≤ L + eb - ea := by linarith
  have hnum : |ex - (1-r)*ea - r*eb| ≤ 2*E := by
    apply abs_le.mpr
    constructor <;> nlinarith [mul_nonneg (sub_nonneg.mpr hr1) (sub_nonneg.mpr aa.2),
      mul_nonneg (sub_nonneg.mpr hr1) (sub_nonneg.mpr aa.1),
      mul_nonneg hr0 (sub_nonneg.mpr bb.2), mul_nonneg hr0 (sub_nonneg.mpr bb.1)]
  rw [abs_div, abs_of_pos hD]
  calc
    _ ≤ 2*E/(L+eb-ea) := div_le_div_of_nonneg_right hnum hD.le
    _ ≤ _ := div_le_div_of_nonneg_left (by linarith) hD' hDle

-- ZETA-EVO: bounded tension (unclipped expression with the prototype coefficients).
theorem tensionNonnegative (T q e : ℝ) (hT : 0 ≤ T) (hq : 0 ≤ q) (he : 0 ≤ e) :
    0 ≤ (92/100 : ℝ)*T + (16/100 : ℝ)*q + (25/1000 : ℝ)*e := by positivity

theorem clippedTension (x : ℝ) : 0 ≤ max 0 (min 1 x) ∧ max 0 (min 1 x) ≤ 1 := by
  constructor
  · exact le_max_left _ _
  · exact max_le (by norm_num) (min_le_left _ _)

-- Exact polynomial identity behind the monotonicity of the Euler substep.
def gapStep (x h d : ℝ) : ℝ := x + d * (h + x - x^3)

theorem gapDifference (x y h d : ℝ) :
    gapStep y h d - gapStep x h d = (y-x)*(1+d*(1-(x*x+x*y+y*y))) := by
  unfold gapStep
  ring

-- Positive Euler factors, for a single capability. Product induction remains future work.
theorem eulerFactor (c p : ℝ) (hc0 : 0 ≤ c) (hc1 : c ≤ 1) (hp : 1 < p) :
    0 < p^2-c ∧ 1 ≤ p^2/(p^2-c) := by
  have hp2 : 1 < p^2 := by nlinarith [sq_nonneg (p-1)]
  have hd : 0 < p^2-c := by linarith
  exact ⟨hd, (le_div_iff₀ hd).2 (by linarith)⟩

-- ZETA-COG: normalized binary posterior (positive evidence).
theorem binaryPosterior (a b : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b) (h : 0 < a+b) :
    a/(a+b)+b/(a+b)=1 := by
  rw [← add_div, div_self (ne_of_gt h)]

-- ZETA-INTEGRATION: a successful step never exceeds the horizon.
theorem stepHorizon (tick count horizon : ℕ) (h : tick+count ≤ horizon) :
    tick ≤ horizon ∧ tick+count ≤ horizon := by omega

end ZetaFormal

#print axioms ZetaFormal.mappedOffset
#print axioms ZetaFormal.demographicBalance
#print axioms ZetaFormal.stockBalance
#print axioms ZetaFormal.cdfError
#print axioms ZetaFormal.tensionNonnegative
#print axioms ZetaFormal.clippedTension
#print axioms ZetaFormal.gapDifference
#print axioms ZetaFormal.eulerFactor
#print axioms ZetaFormal.binaryPosterior
#print axioms ZetaFormal.stepHorizon
