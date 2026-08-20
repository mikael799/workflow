# Smell baseline
Read as the rubric for the Standards sub-agent. Each smell is a heuristic (never a hard violation); skip tooling-enforced checks, and let documented repo standards override.

Each smell reads *what it is* → *how to fix*. Match against the diff:

- **Mysterious Name** — a name that doesn't reveal what it does or holds. → rename; if no honest name comes, the design's murky.
- **Duplicated Code** — the same logic shape in more than one hunk/file. → extract and reuse.
- **Feature Envy** — a method reaching into another object's data more than its own. → move the method onto the data it envies.
- **Data Clumps** — the same fields/params keep travelling together. → bundle into one type.
- **Primitive Obsession** — a primitive/string for a concept needing its own type. → give it a small type.
- **Repeated Switches** — the same if-cascade/switch recurs. → polymorphism or one shared map.
- **Shotgun Surgery** — one change forces scattered edits across files. → gather what changes together.
- **Divergent Change** — one module edited for several unrelated reasons. → split by reason.
- **Speculative Generality** — abstractions/params for needs the spec lacks. → delete; inline until a real need shows.
- **Message Chains** — long `a.b().c().d()` walks the caller shouldn't own. → hide behind one method.
- **Middle Man** — a class/function that just delegates onward. → cut it, call the target direct.
- **Refused Bequest** — a subclass/implementer ignoring most of what it inherits. → drop the inheritance, compose instead.
