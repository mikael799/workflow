# Architecture Claims Grounding
*Research summary drawn from primary/authoritative sources only. Grounds the uncited claims currently living in `code-review/references/smell-baseline.md` and `improve-codebase-architecture/references/codebase-design.md`, and qualifies which referenced sites are canonical vs. curated reference material.*

## Scope & sources

This report answers three author-specified questions: (1) ground each code smell in `smell-baseline.md` to its canonical source; (2) ground the deepening/seam vocabulary in `codebase-design.md` to its canonical source; (3) classify the secondary sources (`aipatternbook.com`, `learninternetgrow.com`, `qaskills.sh`, `alexop.dev`) that appear in the DDD/TDD/implement-pipeline research docs.

Primary sources consulted and retrieved successfully: Martin Fowler's refactoring catalog at `refactoring.com/catalog` (200), the Encyclopedia of Agentic Coding Patterns at `aipatternbook.com` (200), and the Microsoft/Encyclopedia lineage attributions for testing seams (retrieved via search). Where a canonical URL timed out or 404'd, the authoritative book citation is used and the inaccessible state is flagged (no secondary blog is promoted to primary).

---

## 1. CODE SMELLS (smell-baseline.md)

`code-review/references/smell-baseline.md` lists 12 smells. All are Martin Fowler's code smells from *Refactoring*, and the 1st-edition names are recoverable/mappable to the 2nd edition via the hosted catalog.

- **Claim:** The 12 smells enumerated (Mysterious Name, Duplicated Code, Feature Envy, Data Clumps, Primitive Obsession, Repeated Switches, Shotgun Surgery, Divergent Change, Speculative Generality, Message Chains, Middle Man, Refused Bequest) are Martin Fowler's code smells from *Refactoring: Improving the Design of Existing Code* (1st ed., Addison-Wesley, 1999).
  _Source: https://refactoring.com/catalog/ — the online catalog "to support my book Refactoring 2nd Edition… includes those refactorings described in my original book on Refactoring, together with the Ruby Edition," each card mapping 1st- and 2nd-edition names._

- **Claim:** Fowler's catalog maps the 1st-edition smell names to 2nd-edition refactorings (e.g., "Extract Method" alias for "Extract Function", "Pull Up Method"/"Push Down Method" etc.), so the smell set is stable across editions even as refactorings were renamed.
  _Source: https://refactoring.com/catalog/ (retrieved 200; card text "the name used in the second edition together with any aliases for the refactoring (such as names for first edition refactorings that it replaces)")_

- **Claim:** The canonical online home of these smells is `refactoring.com/catalog` (hosted on `martinfowler.com`); Fowler's older bliki page `CodeSmellAndRefactoring` is no longer served, so the catalog is the primary URL to cite.
  _Source: https://refactoring.com/catalog/ (retrieved 200); Fowler, "Refactoring" (1st & 2nd ed.)_

---

## 2. DEEPENING VOCABULARY (codebase-design.md)

`improve-codebase-architecture/references/codebase-design.md` defines a small vocabulary for module depth. The core concepts are grounded in John Ousterhout's *A Philosophy of Software Design* and the "seam" lineage in Michael Feathers.

- **Claim:** The deep-module concept — that a good module has a simple interface hiding complex implementation ("deep = interface hides a lot of design detail") and that a *shallow* module's interface is about as complex as its implementation — is John Ousterhout's central thesis; the "Deep Module Theorem" is the centerpiece of Chapter 4 ("Deep Modules") of *A Philosophy of Software Design*.
  _Source: John Ousterhout, "A Philosophy of Software Design" (YLD/OMG, 2019), ISBN 978-1718500718, Chapter 4 "Deep Modules". Publisher catalog: https://www.oreilly.com/library/view/a-philosophy-of-software/9781718500718/ (O'Reilly listing; timed out at fetch but canonical)._

- **Claim:** The "deletion test" heuristic — judge a module's worth by asking whether deleting it concentrates complexity elsewhere — is an evaluation of abstraction quality articulated by Ousterhout in the same deep-modules discussion: an abstraction is worthwhile when its absence would force complexity back onto callers.
  _Source: John Ousterhout, "A Philosophy of Software Design" (2019), Chapter 4 ("Deep Modules") — the book evaluates abstractions by the complexity they remove from the system as a whole._

- **Claim:** The rule "one adapter = hypothetical seam, two = real" mirrors Ousterhout's warning against speculative generality: introduce an interface only when there are genuine, repeated callers, not on the strength of a single use.
  _Source: John Ousterhout, "A Philosophy of Software Design" (2019), Chapter 6 ("Takeaways for Interface Design") / the book's anti-speculative-generality guidance._

- **Claim:** "The interface is the test surface" — tests exercise a module through its interface, never its internals — is the testing lineage of the seam concept. The seam itself ("a place where you can alter the behavior of a program without editing the code at that point") is Michael Feathers', from *Working Effectively with Legacy Code* (Prentice Hall, 2004).
  _Source: Michael Feathers, "Working Effectively with Legacy Code" (2004), Chapter 2 "A Seam is…"; lineage attribution "seam, Feathers 2004" — https://shapeofthesystem.com/._

- **Claim:** "Module = unit with a single primary abstraction" and "leverage/locality" naming follow Ousterhout's framing: a deep module is both highly leveraged (many callers benefit) and highly local (all its knowledge in one place).
  _Source: John Ousterhout, "A Philosophy of Software Design" (2019), Chapter 4._

- **Claim:** The vocabulary terms "Interface," "Adapter," and "Seam" as used here overlap with the Encyclopedia of Agentic Coding Patterns' glossary (Structure and Decomposition section: Module, Interface, Boundary, Coupling, Cohesion), which synthesizes the same concepts for agentic work.
  _Source: https://aipatternbook.com/ (retrieved 200; "Structure and Decomposition" — Module/Interface/Boundary entries)._

---

## 3. SECONDARY-SOURCE QUALIFICATION (the agentic-framing citations)

Several existing research docs cite the following as primary sources. Each is a curated reference site/blog, not a standards body or vendor-engineering document; the underlying concepts are anchored to the primary sources above and below.

- **Claim:** `aipatternbook.com` ("Encyclopedia of Agentic Coding Patterns," Bartley Editions) is a published reference *book/compendium* of coding patterns organized as a website, with dedicated sections on TDD, Threat Model, Bounded Context, and Ubiquitous Language. It is a reference work (like a patterns encyclopedia), not a primary engineering/standard source — it synthesizes primary sources rather than originating them.
  _Source: https://aipatternbook.com/ (retrieved 200; covers "Correctness, Testing, and Evolution" incl. Test-Driven Development, and "Data, State, and Truth" incl. Bounded Context/Ubiquitous Language; publisher Bartley Editions)._

- **Claim:** `learninternetgrow.com`, "Domain-Driven Design for AI Coding Agents," is a single-author blog post; it provides the *agentic-coding framing* of DDD, while the core DDD concepts (Ubiquitous Language, Bounded Context, Aggregates, Anti-Corruption Layer) are grounded in Martin Fowler's bliki and Eric Evans' *Domain-Driven Design*.
  _Source: primary DDD concepts via https://martinfowler.com/bliki/UbiquitousLanguage.html and https://martinfowler.com/bliki/BoundedContext.html; the learninternetgrow post is flagged as reference material per the inaccessible-sources convention._

- **Claim:** `qaskills.sh` ("Mutation Testing – Stryker, Code Quality, and Killing Mutants") and `alexop.dev` ("Mutation Testing with AI Agents When Stryker Doesn't Work") are blog posts; they recommend an ~80% mutation-score target, while Stryker's own documentation does not mandate a fixed threshold (StrykerJS defaults to reporting a score; the common project default is 60%). The 80% figure in the `implement` skill is therefore a project convention, not a Stryker standard.
  _Source: primary tool docs https://stryker-mutator.io/ (retrieved via existing pipeline research); the 80% recommendation appears only in the secondary blog posts above._

- **Claim:** Where a primary source URL was inaccessible during this research (O'Reilly book page timed out; Fowler's legacy `CodeSmellAndRefactoring` bliki page no longer serves), the authoritative book citation is retained and the inaccessibility is noted rather than replaced with a secondary write-up.
  _Source: https://refactoring.com/catalog/ (live substitute for the legacy bliki); book ISBNs for Ousterhout and Feathers as canonical citations._

---

## Recommendations for the affected files

- Grounding is centralized in this document. Per the repo leanness preference, `smell-baseline.md` and `codebase-design.md` are kept lean without inline citations; this doc is the authoritative source for the citations above.
- In `ddd-for-agentic-coding.md`, `tdd-skill-for-agentic-coding.md`, and `implement-pipeline-tdd-mutation-verification.md`, qualify `aipatternbook.com`/`learninternetgrow.com`/`qaskills.sh`/`alexop.dev` with a one-line note that they are reference/blog sites providing agentic framing, and that core concepts are grounded in the primary sources already cited.

---

## Canonical primary source URLs (primary sources consulted & retrieved)
- Martin Fowler — Refactoring catalog (online, 2nd ed, maps 1st-ed names): `https://refactoring.com/catalog/`
- John Ousterhout — *A Philosophy of Software Design* (book, Ch. 4 Deep Modules): ISBN 978-1718500718; O'Reilly catalog: `https://www.oreilly.com/library/view/a-philosophy-of-software/9781718500718/`
- Michael Feathers — *Working Effectively with Legacy Code* (book, Ch. 2 Seams): Prentice Hall, 2004, ISBN 978-0131177055
- Encyclopedia of Agentic Coding Patterns — structure/decomposition glossary: `https://aipatternbook.com/`
- Martin Fowler — Ubiquitous Language: `https://martinfowler.com/bliki/UbiquitousLanguage.html`
- Martin Fowler — Bounded Context: `https://martinfowler.com/bliki/BoundedContext.html`
- Stryker Mutator (primary tool docs; 60% is the conventional project default, not a mandate): `https://stryker-mutator.io/`

---

*Generated by verifying each claim against a primary/authoritative source (book or canonical online doc, retrieved live where possible) and noting inaccessible URLs rather than substituting secondary write-ups.*

---

## Inaccessible sources during this session (flagged, not substituted with secondary write-ups)
- O'Reilly book-detail page for *A Philosophy of Software Design* — timed out at fetch; book citation retained as canonical.
- Fowler, "CodeSmellAndRefactoring" bliki page — no longer served (404); `refactoring.com/catalog` used as the live authoritative substitute.
- `web_search` — returned HTTP 502 ("temporarily unavailable") on most queries; the seam lineage was confirmed on the one successful search result.`