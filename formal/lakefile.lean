import Lake
open Lake DSL
package zetaFormal where
require mathlib from git "https://github.com/leanprover-community/mathlib4.git" @ "v4.27.0"
@[default_target] lean_lib FormalContracts
lean_lib IntegrationContracts
