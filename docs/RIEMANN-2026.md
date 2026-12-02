# ZETA / RIEMANN 2026 — mathematical provenance and contract

## Upstream results (checked externally, not rebuilt in this release)

- 20 November 2026: Levent Alpöge, with Claude, released Lean proofs of RH and GRH for Dirichlet L-functions. https://alpo.ge/remark.pdf
- Lean FRO / Mathlib Initiative validation: https://leanprover-community.github.io/blog/posts/riemann-hypothesis/
- 25 November: readable and compact rewritten versions, Luke Sernau and collaborators. https://github.com/lsernau/grh-lean ; reference revision `72fead102f663d5c7a407964a13dc0cf9d977207` (the revision identified by the community repository as the basis of its readable edition). Lean 4.35.0 per upstream build instructions. https://github.com/leanprover-community/riemann-hypothesis
- Independent checks and mathematical guide: https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/ ; https://math.mit.edu/~drew/grh/ . The reported checks concern the theorem statements and proof kernels. This is not a claim of Clay prize recognition.
- Relevant upstream theorem names: `riemannHypothesis`, `LFunction_ne_zero_of_half_lt_re`, `LFunction_eq_zero_re`, `LFunction_eq_zero_re_of_isPrimitive`. GRH here concerns Dirichlet L-functions, not arbitrary automorphic or motivic L-functions.

## ZETA-GRH-001 — operational application

Dudek, Grenié, Molteni, *Explicit short intervals for primes in arithmetic progressions on GRH*, International Journal of Number Theory 15(4), 825–862 (2019), Corollary 1.4, p. 3, DOI https://doi.org/10.1142/S1793042119500441 . Full text: https://air.unimi.it/retrieve/dfa8b99e-9aeb-748b-e053-3a05fe0a3a96/43-molteni-Explicit_short_intervals_for_primes_in_arithmetic_progressions_on_GRH.pdf

For q >= 3, gcd(a,q)=1 and n >= 8 φ(q) ln(q), the corollary (under GRH) asserts existence of a prime p congruent to a modulo q in the open interval

    n² < p < (n + φ(q)(12 + 2 ln(qn)))².

The 2026 proof supplies the previously conditional GRH premise. This is a new application of a now-discharged premise, not a new corollary claimed by ZETA and not an implementation of Alpöge's proof technique. DGM itself is an externally published mathematical result; the complete implication from the upstream Lean proof to DGM is not yet formalized in this project.

Specialization q=7, φ=6, residues 1 through 6. Choose integer 144 <= n <= 100000: ln(7)<3, so n>=144>48 ln(7). Let L(t) be the length of the ordinary base-two representation of a positive integer t. Since ln(t) <= log₂(t) < L(t), a conservative integer upper endpoint is

    B(n) = (n + 6(12 + 2 L(7n)))².

All endpoints, candidates, and products used in the domain are exact integers below 2^53. The largest upper endpoint is at most 100312² < 101000². Trial division by the complete sieve of primes up to 101000 proves primality for every accepted candidate in the domain. The implementation searches the reduced class in ascending order, returning the first prime and its witness data, never silently substituting a pseudo-random event. The window guarantee depends on the theorem; each returned witness can be checked independently without trusting GRH. The checker verifies membership/primality, not minimality; the ascending generator and tests check minimality.

For cell c, epoch e, n=256+8e+(c mod 8), in the engine's supported tick range. The six categories are assigned to six residues; keyed permutations provide each category exactly once in every aligned block of six epochs, per cell. The guarantee of category balance is by design, not by GRH. The prime-existence guarantee within the explicit arithmetic interval is the GRH contribution. Different cells can share n and p, and windows may overlap; witnesses are not unique world-wide and arithmetic time is not historical time.

Let d=p−n² and H=B(n)−n². With period P, the event offset is

    floor(P * (L(d)−1) / L(H)).

Since 1<=d<H, 0<=L(d)−1<L(H). Thus the offset is a legal integer in [0,P−1]. This dyadic compression is a deliberate game-model mapping, not a mathematical law of evolution. A contract failure aborts scheduling; it must not be hidden. The contract does not claim that a real agent discovers a technology, that GRH is necessary to generate the same finite prime witnesses, or that biological evolution follows number theory.

## Status matrix

| ID | Result | Status |
|---|---|---|
| UP-RH | RH | externally kernel-checked |
| UP-GRH | Dirichlet GRH | externally kernel-checked |
| ZETA-GRH-001 | DGM Cor. 1.4 specialized to q=7 | published theorem + discharged premise; local derivation documented, no end-to-end Lean proof |
| ZETA-GRH-002 | integer enlarged interval | elementary derivation + JS tests |
| ZETA-GRH-003 | finite witness verification | exact trial division, tested |
| ZETA-GRH-004 | legal mapped offset | elementary derivation + JS tests |
| ZETA-GRH-005 | equal category budget per aligned block | permutation by construction + JS tests |
| ZETA-CAUSE-001 | same-state action counterfactual | tested, not a population-wide causal estimate |

## Lean bridge (not executed here)

`formal/UpstreamCheck.lean` imports the upstream headline results and prints their axiom dependencies. It is not a standalone Lean project or a certification of the JavaScript. For an independent check, use a checkout of the reference revision of `lsernau/grh-lean`, follow its toolchain and Lake instructions in the `grh/` directory, then run `lake env lean /absolute/path/to/formal/UpstreamCheck.lean` there after building. The local environment had no Lean executable; no upstream code or cache is bundled. The future formal target is a Lean proof of DGM's result or integration of an independently verified formalization, followed by the integer bound and executable refinement. Do not mix the separate SyracuseFormal toolchain with this upstream version.

## Research beyond the current contract

The new proof's machinery (theta lifts, auxiliary character estimates and Stepanov-type arguments) is a research topic, not a demonstrated advantage in an agent simulation. Track new formally verified consequences and admit them only when their premises, explicit constants and operational interpretation are clear. A future module could control multiscale deviations with explicit Chebyshev bounds or use Dirichlet L-zero spectra with certified truncation. THETA is now implemented in v0.3.0; see THETA.md for its separate mathematical provenance and numerical limitations.
