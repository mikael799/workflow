# Codebase design vocabulary

The shared vocabulary and principles for scanning codebases for deepening opportunities. Use these terms exactly — don't drift into "component," "service," "API," or "boundary."

## Vocabulary

- **Module**: a unit of code with a single primary abstraction. The deletion test applies to it.
- **Interface**: the public API of a module — its seam.
- **Depth**: how much complexity the interface hides. Deep = simple interface, complex implementation. Shallow = interface as complex as implementation.
- **Seam**: the boundary between a module's interface and implementation. Where tests observe behavior.
- **Adapter**: a bridge between two modules across a seam.
- **Leverage**: how much future work the module saves. High leverage = many callers benefit from one abstraction.
- **Locality**: cohesion within a module. High locality = understanding one concept requires reading one place.

## Principles

- **Deletion test**: If you deleted this module, would complexity concentrate (yes = real abstraction) or just move (no = shallow)?
- **"The interface is the test surface"**: tests observe behavior through the interface. If you can't test it through the interface, the seam is wrong.
- **"One adapter = hypothetical seam, two = real"**: one calling module means the seam might not be needed; two or more means it's real.
