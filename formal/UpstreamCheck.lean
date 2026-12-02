/- To run INSIDE the pinned upstream grh-lean/grh project, after lake build.
   This only audits imported headline theorems; it does not prove DGM Cor. 1.4.
   Status in ZETA 0.2.0: provided, NOT executed. -/
import Main
#check riemannHypothesis
#check LFunction_ne_zero_of_half_lt_re
#check LFunction_eq_zero_re
#check LFunction_eq_zero_re_of_isPrimitive
#print axioms riemannHypothesis
#print axioms LFunction_eq_zero_re_of_isPrimitive
