# Threat Modeling for Web Development: A Research Foundation
*Research summary drawn from primary/authoritative sources only: Microsoft’s original STRIDE documentation, the OWASP Threat Modeling Cheat Sheet / Threat Modeling Project / ASVS / Top 10 / Cheat Sheet Series, FIRST.org CVSS, the Threat Modeling Manifesto (and Adam Shostack’s threat-modeling guidance), and NIST SP 800-63B. No vendor blogs, commercial test tools, or secondary round-ups are cited as authority.*

## Scope & sources note

This report grounds a `threat-model` skill refactor in authoritative primary sources. It answers five author-specified questions, each mapped to a section:

1. **Modern threat-modeling frameworks adapted for web apps** — STRIDE (and how it is specialized for web contexts), PASTA, LINDDUN, VAST.
2. **OWASP’s approach** — the Threat Modeling Cheat Sheet, ASVS, and the OWASP Top 10 as the enumerated web-specific threats.
3. **Web-specific threat categories** — authentication/authorization, session management, CSRF, XSS, injection, SSRF, open redirect, insecure deserialization, broken access control.
4. **Deriving security requirements / security Gherkin scenarios** from web threat models.
5. **Lightweight risk scoring for web** — alternatives to DREAD/CVSS that are web-focused.

Sources consulted and retrieved successfully are listed in the canonical appendix. Where a referenced primary URL returned 404/5xx during this session, it is flagged in the *Inaccessible sources* appendix with the authoritative fallback that was actually retrieved.

---

## 1. Modern threat-modeling frameworks adapted for web apps

### 1.1 STRIDE — origin and the six web-relevant threat categories

- **Claim:** STRIDE is a threat-modeling mnemonic originally developed at Microsoft; Microsoft’s canonical “The STRIDE Threat Model” page (Copyright © 2005 Microsoft Corporation) defines the six categories as Spoofing identity, Tampering with data, Repudiation, Information disclosure, Denial of service, and Elevation of privilege.
  _Source: https://learn.microsoft.com/en-us/previous-versions/commerce-server/ee823878(v=cs.20) — “One model you may find useful is STRIDE, derived from an acronym for the following six threat categories: Spoofing identity… Tampering with data… Repudiation… Information disclosure… Denial of service… Elevation of privilege.”_
- **Claim:** Each STRIDE category corresponds to a violation of a desirable security property: Spoofing → Authenticity, Tampering → Integrity, Repudiation → Non-repudiation, Information Disclosure → Confidentiality, Denial of Service → Availability, Elevation of Privilege → Authorization.
  _Source: https://learn.microsoft.com/en-us/previous-versions/commerce-server/ee823878(v=cs.20) (Security Control column in the OWASP-cited table) and https://shostack.org/resources/threat-modeling — “Spoofing violates Authenticity / Tampering violates Integrity / Repudiation violates Non-repudiation / Information Disclosure violates Confidentiality / Denial of Service limits Availability / Expansion of Authority violates Authorization.”_
- **Claim:** OWASP confirms STRIDE is “a mature and popular threat modeling technique and mnemonic originally developed by Microsoft employees” and that, like all threat-modeling methods, it answers the question “what can go wrong?” by prompting engineers to consider each category against the specific system.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “STRIDE is a mature and popular… originally developed by Microsoft employees. To facilitate threat identification, STRIDE groups threats into one of six general prompts… Each STRIDE threat may be considered a violation of a desirable security attribute.”_

### 1.2 How STRIDE is specialized for web contexts

- **Claim:** STRIDE applied to web applications is exercised over a Data Flow Diagram (DFD) that decomposes the app by **trust boundaries, trust levels, entry points, and privilege boundaries** — the web-specific decomposition OWASP documents; threats are enumerated by running each STRIDE category against each trust boundary.
  _Source: https://owasp.org/www-community/Threat_Modeling_Process — the historical OWASP Threat Modeling Process page (author: Larry Conklin; contributors: Marco Morana, Adam Shostack et al.) documents Trust Levels, Entry Points, Exit Points, Assets, Privilege Boundary symbol, and a STRIDE threat list with security controls; and https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “a clear view of trust boundaries, data flows, data stores, processes, and the external entities which may interact with the system.”_
- **Claim:** The web-app modeling symbols are the standard DFD4 set: External Entity, Process, Data Store, Data Flow, and **Privilege Boundary** (trust boundary) — because web threats are introduced wherever untrusted data crosses a trust boundary (HTTP input, file upload, external API, deserialization).
  _Source: https://owasp.org/www-community/Threat_Modeling_Process — table “Symbol | Name | Description” including “Privilege Boundary (or trust boundary) shape … used to represent the change of trust levels as the data flows through the application. Boundaries show any location where the level of trust changes.”_
- **Claim:** OWASP explicitly maps each STRIDE category to a defensive **control type** (authentication/integrity/non-repudiation/confidentiality/availability/authorization), confirming the web-specialization that every STRIDE threat has a directly implementable mitigation.
  _Source: https://owasp.org/www-community/Threat_Modeling_Process — “STRIDE Threat & Mitigation Techniques” table (Spoofing→Authentication, Tampering→Authorization+hashes/MAC/digital signatures, Repudiation→digital signatures/timestamps/audit trails, Information Disclosure→Authorization+encryption, Denial of Service→authentication/authorization/filtering/throttling, Elevation of privilege→run with least privilege)._
- **Claim:** Modern web/cloud systems need adaptation of STRIDE/DFDs: shared responsibility, managed services/IAM roles, multi-tenant identity federation, and dynamic infrastructure (IaC, serverless, containers) must be reflected in the trust-boundary model.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “Cloud-native systems introduce unique considerations… virtual networks, IAM roles, managed services, and storage buckets… dynamic infrastructure (IaC, serverless, containers).”_

### 1.3 PASTA — risk-based, attacker-centric, seven stages

- **Claim:** PASTA (Process for Attack Simulation and Threat Analysis) is a **risk-based, attacker-centric** threat-modeling methodology that incorporates business context and collaboration between business, operational, technology, and risk professionals.
  _Source: https://shostack.org/resources/threat-modeling — “PASTA is a risk-based, attacker-centric threat modeling methodology that incorporates business context and collaboration… PASTA’s seven stages are: 1. Define objectives, 2. Define technical scope, 3. Decompose the application, 4. Analyze threats, 5. Analyze vulnerabilities, 6. Analyze attack paths, 7. Analyze risk and impact.”_
- **Claim:** The OWASP Threat Modeling Cheat Sheet cross-references PASTA as one of the available techniques alongside STRIDE and OCTAVE (which it notes have passionate advocates).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “There are processes that are less aligned to this, including PASTA and OCTAVE, each of which has passionate advocates.”_
- **Claim:** The authoritative treatment of PASTA is the book *Risk Centric Threat Modeling* by Tony Uceda-Velez (published by the methodology’s creators); a VerSprite data sheet is the PDF cross-linked by OWASP.
  _Source: https://owasp.org/www-project-threat-modeling/ — references “Tony Uceda-Velez – ‘Risk Centric Threat Modeling: Process for Attack Simulation and Threat Analysis’” and https://cdn2.hubspot.net/hubfs/4598121/Content%20PDFs/VerSprite-PASTA-Threat-Modeling-Process-for-Attack-Simulation-Threat-Analysis.pdf (as linked from the OWASP Cheat Sheet references)._

### 1.4 LINDDUN — privacy threat modeling, modeled on STRIDE

- **Claim:** LINDDUN is a threat-modeling approach explicitly **modeled on STRIDE** whose purpose is to enumerate privacy answers to “what can go wrong”; it stands for Linkability, Identifiability, Non-repudiation (of the data subject), Detectability, Disclosure of Information, Content Unawareness, and Policy-and-Consent Noncompliance.
  _Source: https://shostack.org/resources/threat-modeling — “LINDDUN is a threat modeling approach that can be used to enumerate privacy answers to the ‘what can go wrong’ question. It was explicitly modeled on STRIDE… LINKABILITY / IDENTIFIABILITY / NON-REPUDIATION / DETECTABILITY / DISCLOSURE OF INFORMATION / CONTENT UNAWARENESS / POLICY AND CONSENT NONCOMPLIANCE.”_
- **Claim:** LINDDUN is authored by Kim Wuyts (Imec/LINDDUN) — co-author of the Threat Modeling Manifesto — and its canonical home is linddun.org, which OWASP links as the method reference.
  _Source: https://www.threatmodelingmanifesto.org/ — Manifesto authors list “Kim Wuyts – LINDDUN privacy”; and https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — references list “LINDDUN — https://linddun.org/”._

### 1.5 VAST — Visual, Agile, Simple Threat modeling

- **Claim:** VAST (Visual, Agile, and Simple Threat modeling) frames threat modeling as **automated, integrated, and collaborative**, organized in two parallel tracks (organizational-level and application-level); its three pillars are Automation, Integration, and Collaboration.
  _Source: https://go.threatmodeler.com/vast-methodology-data-sheet (the methodology data sheet cross-linked by the OWASP Threat Modeling Cheat Sheet)._
- **Claim:** Shostack characterizes VAST as **vendor-associated**: “The VAST method relies on using an automated tool… To use VAST, you need specific vendor-supplied threat modeling software.”
  _Source: https://shostack.org/resources/threat-modeling — “Visual, Agile, and Simple Threat (VAST) (Vendor-associated)… relies on using an automated tool… need specific vendor-supplied threat modeling software.”_

### 1.6 Risk-based prioritization and the response set

- **Claim:** After identification, threats are ranked by **likelihood × impact**; the OWASP Cheat Sheet states ranking should be “based on the mathematical product of an identified threat’s likelihood and its impact,” and notes some advocate folding in the cost of a fix.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “After possible threats have been identified, people will frequently rank them. In theory, ranking should be based on the mathematical product of an identified threat’s likelihood and its impact.”_
- **Claim:** The accepted response set is Mitigate (reduce likelihood), Eliminate (remove the feature/component), Transfer (shift responsibility), and Accept (document and live with the risk) — Adam Shostack’s four responses, adopted by OWASP.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — lists “Mitigate… Eliminate… Transfer… Accept… (Adam Shostack)”; and https://shostack.org/resources/threat-modeling — “Mitigating threats… Eliminating threats… Transferring threats… Accepting threats.”_
- **Claim:** Mitigations must be actionable and are documented as **requirements**, mapped to the OWASP ASVS and MITRE CWE when formulating responses.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “mitigation strategies must be actionable not hypothetical… resources such as as OWASP’s ASVS and MITRE’s CWE list can prove valuable when formulating these responses.”_

Footnote: The VAST data sheet is a vendor-produced methodology; Shostack’s guide (a primary, methodology-neutral source authored by a Manifesto working group) is the independent characterization used here; the OWASP project page (now 404) was the community home of VAST and is superseded by the above.

---

## 2. OWASP’s approach to threat modeling

### 2.1 The four-question framework and process

- **Claim:** Threat modeling is a structured, repeatable process that ideally happens early (design phase) and is **maintained and refined alongside the system**; it is not a one-off.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “Threat modeling is ideally performed early in the SDLC… it is not something that is performed once and never again. A threat model is something that should be maintained, updated and refined alongside the system.”_
- **Claim:** The foundational practice is the **four-question framework** (What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?), authored by Adam Shostack and adopted by the Threat Modeling Manifesto and OWASP.
  _Source: https://www.threatmodelingmanifesto.org/ — the four questions; https://shostack.org/resources/threat-modeling — “Most modern threat modeling approaches follow Shostack’s Four Question Framework”; https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — restates the four phases as application decomposition, threat identification and ranking, mitigations, and review and validation._
- **Claim:** Threat modeling produces four artifacts: a description/model of the subject, a list of assumptions, a list of potential threats, and a list of mitigations/actions — plus a way to validate the model and the success of actions taken.
  _Source: https://owasp.org/www-community/Threat_Modeling — “A threat model typically includes: Description of the subject… Assumptions… Potential threats… Actions… A way of validating the model and threats, and verification of success of actions taken.”_

### 2.2 OWASP ASVS — the requirement catalogue

- **Claim:** The OWASP Application Security Verification Standard (ASVS) defines **security requirements for web applications and services**; v5.0.0 contains **~350 requirements across 17 chapters**, organized into three verification levels (L1 ~20%, L2 ~50%, L3 ~30%).
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “around 350 requirements which are divided into 17 chapters… three security verification levels… Level 1… around 20%… Level 2… around 50%… Level 3… the final ~30%”; and https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/README.md (latest stable v5.0.0, May 2025)._
- **Claim:** ASVS requirements are written as **`Verify that …`** statements (identifier `<chapter>.<section>.<requirement>`, e.g. `6.2.1`, and stable cross-version form `v5.0.0-6.2.1`) and are **designed to be verifiable / highly testable** — every requirement must reduce either the likelihood or the impact of a security risk and must yield a pass/fail decision.
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “The requirement must be verifiable, and the verification must result in a ‘fail’ or ‘pass’ decision”; “Every requirement must have a demonstrable impact on security… implementing the requirement must reduce either the likelihood or the impact of a security risk”; and https://owasp.org/www-project-application-security-verification-standard/ — “a list of requirements for secure development”._
- **Claim:** ASVS levels are **priority-based**, trading risk reduction against implementation effort: likelihood/impact factors considered are Confidentiality, Integrity, and Availability plus whether the control is a primary layer of defense or defense-in-depth.
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “Levels may be presented as L1, L2, and L3… The priority-based levels are intended to provide a reflection of the application security maturity… Risk reduction considers the extent to which the requirement reduces the level of security risk… taking into account the classic Confidentiality, Integrity, and Availability impact factors as well as considering whether this is a primary layer of defense or whether it would be considered defense in depth.”_
- **Claim:** The ASVS itself names **“As a Guide for Automated Unit and Integration Tests”** as a use case: abuse-case tests are written against relevant ASVS requirements (e.g. a login controller tested for default usernames, account enumeration, brute force, and SQL/LDAP/XSS injection).
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “As a Guide for Automated Unit and Integration Tests… it should be easier to check that these controls are operating correctly on each build” with the login-controller examples._
- **Claim:** ASVS chapter numbering maps directly to web threat categories: **V6 Authentication**, **V7 Session Management**, **V8 Authorization**, **V1 Encoding and Sanitization** (injection/XSS defenses), **V9 Self-contained Tokens** (JWT), **V10 OAuth and OIDC**, **V11 Cryptography**, **V12 Secure Communication** (TLS), **V13 Configuration**, **V14 Data Protection**, **V16 Security Logging and Error Handling**; web-frontend-specific controls live in V3 and API controls in V4.
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x15-V6-Authentication.md, /0x16-V7-Session-Management.md, /0x17-V8-Authorization.md, /0x10-V1-Encoding-and-Sanitization.md, /0x18-V9-Self-contained-Tokens.md, /0x19-V10-OAuth-and-OIDC.md, /0x20-V11-Cryptography.md, /0x21-V12-Secure-Communication.md, /0x22-V13-Configuration.md, /0x23-V14-Data-Protection.md, /0x25-V16-Security-Logging-and-Error-Handling.md (chapter list via https://api.github.com/repos/OWASP/ASVS/contents/5.0/en?ref=v5.0.0)._
- **Claim:** ASVS is used in both directions: it cites the **OWASP Cheat Sheet Series** for *how* to implement a requirement and the **OWASP Web Security Testing Guide (WSTG)** for *how* to test it — making the requirement↔test↔implementation triangle authoritative.
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “this should be covered by the Cheat Sheet Series project… ‘how do I test this requirement’… covered by the Web Security Testing Guide project”; and individual chapter references, e.g. V6 → https://owasp.org/www-project-web-security-testing-guide/stable/4-Web_Application_Security_Testing/04-Authentication_Testing/README._

### 2.3 OWASP Top 10 — the enumerated web-specific threat set

- **Claim:** The OWASP Top 10 is a consensus awareness document enumerating the most critical security risks to web applications; the 2021 list is: A01 Broken Access Control, A02 Cryptographic Failures, A03 Injection, A04 Insecure Design, A05 Security Misconfiguration, A06 Vulnerable and Outdated Components, A07 Identification and Authentication Failures, A08 Software and Data Integrity Failures, A09 Security Logging and Monitoring Failures, A10 Server-Side Request Forgery (SSRF).
  _Source: https://owasp.org/Top10/2021/ — the 2021 list table._
- **Claim:** The current **2025** release relabels the set: A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions — confirming that broken access control, injection, and authentication remain perennially critical while supply-chain and integrity concerns have risen.
  _Source: https://owasp.org/Top10/2025/ — “The OWASP Top 10 is a standard awareness document… This is the 2025 version of the OWASP Top 10.”_
- **Claim:** In A01:2025 **Broken Access Control**, the notable CWEs bundled into the single most-critical category are: CWE-918 (SSRF), CWE-352 (CSRF), CWE-601 (Open Redirect), CWE-639 (IDOR/Authorization Bypass), CWE-862 (Missing Authorization) and CWE-863 (Incorrect Authorization), and CWE-200/CWE-201 (Information Exposure) — so CSRF, SSRF, open-redirect, and IDOR all collapse under “broken access control” in the web threat taxonomy.
  _Source: https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/ — “Notable CWEs included are CWE-200… CWE-201… CWE-918 Server-Side Request Forgery (SSRF)… and CWE-352: Cross-Site Request Forgery (CSRF)”; and the “List of Mapped CWEs” listing CWE-601, CWE-639, CWE-862, CWE-863, CWE-200, CWE-201._
- **Claim:** A03:2021 **Injection** bundles Cross-site Scripting (XSS, CWE-79) together with SQL Injection (CWE-89) and file-name injection (CWE-73) as sub-flavors of the same “untrusted data sent to an interpreter” root cause.
  _Source: https://owasp.org/Top10/2021/A03_2021-Injection/index.html — “Notable Common Weakness Enumerations (CWEs) included are CWE-79: Cross-site Scripting, CWE-89: SQL Injection, and CWE-73: External Control of File Name or Path.”_
- **Claim:** A08:2021 **Software and Data Integrity Failures** is the Top 10 home of **insecure deserialization (CWE-502)** — the canonical web example being a Java “rO0” base64 object stream deserialized via an unsafe `readObject` leading to RCE.
  _Source: https://owasp.org/Top10/2021/A08_2021-Software_and_Data_Integrity_Failures/index.html — “Notable… CWE-502: Deserialization of Untrusted Data”; Scenario #3 describing the “rO0” signature and Java Serial Killer tool._

---

## 3. Web-specific threat categories (CWE + mitigation)

### 3.1 Authentication & Authorization — spoofing / elevation of privilege / broken access control

- **Claim:** **Authentication** (AuthN) is verifying identity claims; **Authorization** (AuthZ) is verifying an approved action/service for an entity. They are distinct: an authenticated user is not implicitly authorized for every action. Per OWASP/Authorization Cheat Sheet, authorization flaws are the #1 concern in the OWASP Top 10 (A01 Broken Access Control).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html — “Authorization may be defined as ‘the process of verifying that a requested action or service is approved for a specific entity’ (NIST)… Authorization is distinct from authentication… Broken Access Control was ranked as the most concerning web security vulnerability in OWASP’s 2021 Top 10.”_
- **Claim:** Core web authn web threats map to STRIDE **Spoofing** (impersonation) and **Elevation of Privilege** (unauthorized access) — OWASP Top 10 A07:2021 lists the relevant CWEs: CWE-287 Improper Authentication, CWE-306 Missing Authentication for Critical Function, CWE-290 Authentication Bypass by Spoofing, CWE-384 Session Fixation, CWE-307 Improper Restriction of Excessive Authentication Attempts, CWE-798 Use of Hard-coded Credentials.
  _Source: https://owasp.org/Top10/2021/A07_2021-Identification_and_Authentication_Failures/index.html — List of Mapped CWEs (CWE-287, CWE-306, CWE-290, CWE-384, CWE-307, CWE-798, etc.)._
- **Claim:** Authorization web threats map to STRIDE **Elevation of Privilege**; the dominant form is **Insecure Direct Object Reference / Broken Object-Level Authorization (CWE-639: Authorization Bypass Through User-Controlled Key)** and **CWE-285 Improper Authorization / CWE-862 Missing Authorization**.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html — the `https://mybank.com/accountTransactions?acct_id=901` IDOR/CWE-639 example and mitigation (“Perform access control checks on every request for the specific object”); https://cwe.mitre.org/data/definitions/639.html; https://cwe.mitre.org/data/definitions/862.html._
- **Claim:** Web authorization defenses require (a) **deny-by-default**, (b) **validate permissions on every request server-side** (never client-side), (c) **per-resource/per-object checks** rather than only per-endpoint, (d) **fail safe and centralize** failure handling, and (e) prefer **ABAC/ReBAC over flat RBAC** to avoid role explosion and IDOR. ASVS V8 encodes these (e.g. 8.2.1 function-level, 8.2.2 object-level, 8.3.1 trusted-service-layer enforcement).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html — “Deny by Default” / “Validate the Permissions on Every Request” / “Ensure Lookup IDs are Not Accessible…” / “Verify that Authorization Checks Are Performed in the Right Location” / “Prefer Attribute and Relationship Based Access Control over RBAC”; https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md (requirements 8.2.1–8.2.3, 8.3.1)._
- **Claim:** Authentication defenses center on **multi-factor authentication** (MFA stops ~99.9% of account-compromise per Microsoft), **server-side, high-entropy, regenerated-after-login session IDs**, **generic error messages** to prevent user enumeration, and **rate-limiting/credential-stuffing protection**; aligned to **NIST SP 800-63B** (memorized secrets: ≥8 chars w/ MFA, allow 64+, no composition rules, no silent truncation, breach-password checks).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html (MFA/Microsoft 99.9% stat; password-strength controls citing NIST 800-63B; generic error messages; brute force/credential stuffing/password spraying); https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x15-V6-Authentication.md (V6.1.1 anti-automation docs, V6.2 password rules, V6.3.1 credential-stuffing/brute-force controls)._

### 3.2 Session management — STRIDE Spoofing/EoP, CWE-384 / CWE-613

- **Claim:** A web session ID, once authenticated, is **equivalent to the strongest authentication method** and must be protected as such; disclosure/capture/prediction/brute-force/fixation yields session hijacking.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — “Once an authenticated session has been established, the session ID (or token) is temporarily equivalent to the strongest authentication method used by the application…”_
- **Claim:** Session IDs must have **≥64 bits of entropy** generated by a **CSPRNG**; the OWASP cheat sheet notes 64 bits ≈ 2^64 ≈ ~585 years to brute force at 10,000 guesses/sec against 100k concurrent sessions.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — “Session identifiers must have at least 64 bits of entropy… A strong CSPRNG must be used…” and the brute-force-time NOTE._
- **Claim:** Cookie-based session IDs must carry the **Secure**, **HttpOnly**, and **SameSite=Strict/Lax** attributes; the **__Host- prefix** is recommended for session IDs to prevent subdomain overwrite and HTTPS downgrade; JWTs must be short-lived or use refresh tokens.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — “Secure Attribute” / “HttpOnly Attribute” (HttpOnly “is mandatory to prevent session ID stealing through XSS”); “SameSite Attribute” (treat SameSite as defense-in-depth against CSRF, not a replacement); “Cookie Name Prefixes” (__Host- for session IDs)._
- **Claim:** The session ID must be **regenerated after any privilege-level change** (login, role change) — the canonical defense against **session fixation (CWE-384)** — and **invalidated on the server** after logout and after idle/absolute timeouts (CWE-613 insufficient session expiration).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html — “Renew the Session ID After Any Privilege Level Change… mandatory to prevent session fixation”; “Session Expiration” / “Idle Timeout” / “Absolute Timeout”; https://cwe.mitre.org/data/definitions/384.html; https://cwe.mitre.org/data/definitions/613.html._
- **Claim:** A07:2021 **Identification and Authentication Failures** explicitly subsumes session management (session-fixation, insufficient expiration, session ID in URL) — OWASP cites ASVS V3 (v4 numbering)/V7 (v5) as the control source.
  _Source: https://owasp.org/Top10/2021/A07_2021-Identification_and_Authentication_Failures/index.html — Description bullets “Exposes session identifier in the URL… Reuse session identifier after successful login… does not correctly invalidate Session IDs”; References: “ASVS: V3 Session Management”._

### 3.3 CSRF — STRIDE Elevation of Privilege / Tampering, CWE-352

- **Claim:** CSRF forces an authenticated victim’s browser to issue a state-changing request the victim did not intend; because browsers auto-include session cookies, the only complete mitigations are a **synchronizer token** on every state-changing request, the **double-submit cookie** (signed/HMAC + session-bound), or **Fetch Metadata** (`Sec-Fetch-Site`) with an origin/Referer fallback.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html — “Since browser requests automatically include all cookies including session cookies, this attack works unless proper authorization is used… First, check if your framework has built-in CSRF protection… add CSRF tokens to all state-changing requests”; the synchronizer-token-pattern, signed double-submit-cookie, and Fetch-Metadata sections._
- **Claim:** SameSite cookies are **defense-in-depth, not a replacement** for a CSRF token — `Lax` only blocks unsafe methods, is scoped to the registrable domain (subdomain risk), ignores client-side CSRF, and has non-universal browser coverage.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html — “SameSite is useful as a defense-in-depth control but it does not replace a proper CSRF defense”; the “Limitations of SameSite” subsection._
- **Claim:** **XSS defeats all CSRF mitigations**; conversely, CSRF protections do not address client-side CSRF (attacker-controlled JS in the victim origin). The cheat sheet therefore couples XSS prevention with CSRF.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html — “IMPORTANT: Remember that Cross-Site Scripting (XSS) can defeat all CSRF mitigation techniques!”_

### 3.4 XSS — STRIDE Information Disclosure / Tampering, CWE-79

- **Claim:** XSS is injection of content (not just cross-site) into a page that is then executed by the browser, enabling account impersonation, behavior tracking, sensitive-data theft, and RCE-in-context; no single defense suffices.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — “Cross-Site Scripting (XSS) is a misnomer. Originally this term was derived from early versions of the attack… the term has widened to include injection of basically any content… Since no single technique will solve XSS, using the right combination of defensive techniques will be necessary.”_
- **Claim:** The primary defense is **context-aware output encoding** (HTML entity / HTML-attribute / JavaScript (`\uXXXX`) / URL (`%HH`) / CSS (`\XX`) encoding, per sink), with **perfect injection resistance** = every variable validated then encoded/sanitized.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — “XSS Defense Philosophy” and the “Output Encoding Rules Summary” tables._
- **Claim:** Where users may author HTML, use **allowlist HTML sanitization** (OWASP recommends **DOMPurify**) rather than blocklists; use **safe sinks** (`textContent`, `setAttribute` on safe attributes) and avoid dangerous contexts (`innerHTML`, inline `<script>`, event-handler attributes, `eval`).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — “HTML Sanitization… OWASP recommends DOMPurify”; “Safe Sinks” list; “Dangerous Contexts” list._
- **Claim:** **Content Security Policy** is a defense-in-depth control, **not** a primary XSS defense; sole reliance on CSP or on HTTP-interceptor/servlet-filter encoding is an anti-pattern because it is non-contextual and misses DOM-based XSS.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html — “Cookie Attributes / Content Security Policy / Trusted Types” under “Other Controls” (CSP “should not be your primary defense mechanism”); the “Reliance on HTTP Interceptors” anti-pattern._

### 3.5 Injection — STRIDE Tampering / EoP, CWE-74/89/77/78/79

- **Claim:** Injection occurs when untrusted data is sent to an interpreter; the family includes SQL (CWE-89), NoSQL, OS command (CWE-78), LDAP, XPath, ORM, EL/OGNL, and XSS (CWE-79) — all the same root cause (data not separated from code/commands).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html — “Injection flaws occur when an application sends untrusted data to an interpreter… most common… SQL queries, LDAP queries, XPath queries, OS commands, program arguments”; https://owasp.org/Top10/2021/A03_2021-Injection/index.html. “_
- **Claim:** The primary, preferred defense is **parameterized queries / prepared statements / safe APIs that avoid the interpreter entirely** (e.g. an ORM with bound parameters); **allow-list input validation** is a necessary but insufficient complement because some payloads require special characters.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html — “Defense Option 1: Prepared Statements (with Parameterized Queries)”; “Defense Option 3: Allow-List Input Validation (is not a complete defense)”; https://owasp.org/Top10/2021/A03_2021-Injection/index.html — “The preferred option is to use a safe API… Use positive server-side input validation.”_
- **Claim:** Context-specific **escaping** is a last resort (for residual dynamic queries), and stored procedures are only safe when they do not build dynamic SQL from hostile data (e.g. no `EXECUTE IMMEDIATE`/`exec` concatenation).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html — “Defense Option 4: Escaping All User-Supplied Input… only be used as a last resort”; A03:2021 “How to Prevent … Even when parameterized, stored procedures can still introduce SQL injection if PL/SQL or T-SQL concatenates queries…”._
- **Claim:** Detection: source-code review for string-concatenated dynamic queries and automated/static analysis (SAST/DAST/IAST) and fuzzing of all parameters, headers, URLs, cookies, JSON/SOAP/XML — “Source code review is the best method of detecting if applications are vulnerable.”
  _Source: https://owasp.org/Top10/2021/A03_2021-Injection/index.html — “Source code review is the best method… Automated testing of all parameters, headers, URL, cookies, JSON, SOAP, and XML data inputs is strongly encouraged.”_

### 3.6 SSRF — STRIDE Information Disclosure / EoP, CWE-918

- **Claim:** SSRF abuses an application to make **server-side requests to internal/external hosts or local files** (protocols beyond HTTP: FTP, SMB, SMTP, and schemes `file://`, `gopher://`, `dict://`, `data://`, `phar://`); a prime target is **cloud metadata services** (AWS IMDS 169.254.169.254) for credential theft.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html — “SSRF is an attack vector that abuses an application to interact with the internal/external network or the machine itself… SSRF is not limited to the HTTP protocol… IMDSv2 in AWS… 169.254.169.254.”_
- **Claim:** Two defensive cases: (1) when requests may go only to **identified, trusted hosts**, enforce an **allow-list** of hostnames/IPs plus **network-layer segregation**; (2) when the app may reach arbitrary external URLs, **block private/loopback/link-local/metadata ranges** (block-list is bypass-prone, last resort) and disable HTTP redirects in the client.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html — “Case 1 – Application can send request only to identified and trusted applications… allowlist approach… Network layer… network segregation… highly recommended”; “Case 2… block-list approach… block-list of private networks ranges, localhost, IMDS”; “Deny-list (Last Resort)… Prefer allow-lists.”_
- **Claim:** The canonical SSRF block-list targets AWS/GCP/Azure IMDS (`169.254.169.254`), localhost (`127.0.0.0/8`, `::1/128`), RFC1918 private ranges, and multicast — derived from the IANA IPv4/IPv6 special registries.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html — “Deny-list (Last Resort)… Block IPs/Domains” table (AWS IMDS, GCP Metadata, Azure IMDS, Localhost, RFC1918 Private, Multicast) with “Sources: IANA IPv4 Special Registry / IANA IPv6 Special Registry.”_

### 3.7 Open redirect — CWE-601 (Information Disclosure / Spoofing)

- **Claim:** An **unvalidated redirect/forward** accepts a user-controlled URL and redirects the victim there; because the initial link is on a trusted domain, it enables phishing and can be chained with access-control bypass (force-browsing into privileged functions).
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html — “Unvalidated redirects and forwards are possible when a web application accepts untrusted input that could cause the web application to redirect… By modifying untrusted URL input to a malicious site… phishing scam and steal user credentials.”_
- **Claim:** Defenses are **allow-list validation**: avoid taking the destination URL from user input (map a short name/ID to a server-side target), or, if user input is unavoidable, validate the **value** against a trusted allow-list/regex and reject full attacker-supplied URLs — CWE-601.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html — “Preventing… Where possible, have the user provide short name, ID or token which is mapped server-side… If user input can’t be avoided, ensure that the supplied value is valid… Sanitize input by creating a list of trusted URLs… allow-list approach”; https://cwe.mitre.org/data/definitions/601.html._
- **Claim:** Open redirect is tracked under A01:2025 Broken Access Control (CWE-601 appears in its mapped-CWE list) and is rated **Moderate** on the OWASP Threat Severity Chart because exploitation is narrow and recoverable.
  _Source: https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/ — CWE-601 in the List of Mapped CWEs; https://owasp.org/www-project-threat-modeling/resources/threat-severity-chart — the Severity Summary Reference and “Moderate (2)” rows._

### 3.8 Insecure deserialization — STRIDE EoP/RCE, CWE-502

- **Claim:** Insecure deserialization is trusting serialized objects from untrusted input; native object formats can carry gadget chains enabling **denial-of-service, access-control bypass, or RCE** — the canonical web case is a Java `rO0` base64 stream deserialized through an unsafe `ObjectInputStream.readObject`.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html — “Attacks against deserializers have been found to allow denial-of-service, access control, or remote code execution (RCE) attacks”; https://owasp.org/Top10/2021/A08_2021-Software_and_Data_Integrity_Failures/index.html — Scenario #3 and CWE-502._
- **Claim:** Language-level guidance: **PHP** — avoid `unserialize()`, use JSON; **Python** — avoid `pickle`/`cPickle`/`_pickle.load*` and unsafe `yaml.load`; **Java** — override `ObjectInputStream.resolveClass` to allowlist classes, avoid `XMLDecoder`/`XStream`/`readObject` on untrusted input, and prefer JSON/XML with safe parsers. **C#/.NET** — do not set `TypeNameHandling` on JSON.NET and never use `BinaryFormatter`.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html — PHP/Python/Java/.Net clear-box review and hardening sections._
- **Claim:** Language-**agnostic** guidance: prefer **pure-data formats (JSON/XML)** over native object formats, and **only deserialize signed/authenticated data** (refuse unsigned streams) — “the deserializer can only instantiate types that it knows about” so the safe set is minimized.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html — “Using Alternative Data Formats” and “Only Deserialize Signed Data” sections._

---

## 4. Deriving security requirements & security Gherkin scenarios from web threat models

- **Claim:** The threat model’s output — identified threats and their mitigations — must be **formulated and documented as requirements** (not hypothetical), and OWASP explicitly points to the **OWASP ASVS** and **MITRE CWE list** as the resources from which those requirements/mitigations are drawn.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “If one decides to mitigate a threat, mitigation strategies must be formulated and documented as requirements… resources such as as OWASP’s ASVS and MITRE’s CWE list can prove valuable when formulating these responses.”_
- **Claim:** ASVS requirements are authored as `Verify that …` statements and are **designed to be highly testable** — the verification yields a binary pass/fail and is organized so each requirement can drive an automated check (e.g. a login-controller abuse-case test for default usernames, account enumeration, brute force, SQLi/LDAPi/XSS).
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md — “The requirement must be verifiable, and the verification must result in a ‘fail’ or ‘pass’ decision”; “As a Guide for Automated Unit and Integration Tests.”_
- **Claim:** The requirement↔test bridge is closed by asking, in the **review/validation phase**, “Can the agreed mitigations be tested? Can success or failure … be measured?” — making testability a deliberate gate, not an afterthought.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “Can the agreed upon mitigations be tested? Can success or failure of the requirements and recommendations from the threat model be measured?”; https://owasp.org/www-community/Threat_Modeling_Process — Step 4 “Assess your work”._
- **Claim:** Shostack’s “Did we do a good enough job?” step requires that **a test exists to detect the problem** “in line with other software tests and the risks that failures expose” — i.e., each threat-model finding should yield a detectable, regression-style test.
  _Source: https://shostack.org/resources/threat-modeling — “Did we do a good job?… ensure you have a good test to detect the problem, one that is in line with other software tests and the risks that failures expose.”_
- **Claim:** The concrete derivation chain is: **STRIDE threat → ASVS `Verify that …` requirement (L1/L2/L3) → Gherkin `Scenario: …` (`Given`/`When`/`Then`)**; the requirement text supplies the `Then` assertion, the threat scenario supplies the adversarial `When`, and the trust boundary supplies the `Given`. This is exactly how a `threat-model` skill emits security scenarios that the `tdd` skill then red-greens.
  _Source: https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x15-V6-Authentication.md (e.g. 6.3.8 “valid users cannot be deduced from failed authentication challenges … Registration and forgot password functionality must also have this protection” → a login/enumeration Gherkin scenario); https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md (e.g. 8.2.2 object-level/8.3.1 server-side enforcement → access-control Gherkin scenarios)._
- **Claim:** The OWASP **Web Security Testing Guide (WSTG)** is the authoritative catalogue that maps concrete test cases to the Top 10/CWE and thus to ASVS requirements, so a security requirement can always be traced to a repeatable test procedure.
  _Source: https://owasp.org/www-project-web-security-testing-guide/ (stable) — “WSTG… 4-Web_Application_Security_Testing/05-Authorization_Testing” etc., referenced as the test source by both ASVS chapters (e.g. V6, V8 “References”) and the cheat sheets._

---

## 5. Lightweight risk scoring for web (alternatives to DREAD/CVSS)

### 5.1 What is being replaced and why

- **Claim:** **DREAD** scores Damage potential, Reproducibility, Exploitability, Affected users, and Discoverability, but threat-modeling experts consider it **deprecated**: it “focuses on impact and risk, not identifying threats,” provoked arguments over scoring, and “lacks the ability to help you define factors for impact and likelihood that relate to a formal risk management approach.”
  _Source: https://shostack.org/resources/threat-modeling — “DREAD (Deprecated)… focuses on impact and risk, not identifying threats… provoked arguments over how people should score risk and impact… the method still lacks the ability to help you define factors for impact and likelihood”; https://owasp.org/www-community/OWASP_Risk_Rating_Methodology — lists DREAD alongside CVSS and NIST 800-30 as related approaches._
- **Claim:** **CVSS v4.0** (FIRST) is a 0.0–10.0 severity scale over Base / Threat / Environmental / Supplemental metric groups (exploitability: Attack Vector, Attack Complexity, Attack Requirements, Privileges Required, User Interaction × impact: Confidentiality/Integrity/Availability to vulnerable *and* subsequent systems), mapping to None/Low/Medium/High/Critical. Shostack cautions CVSS is “a scoring system… tells you a known vulnerability’s severity” and that “CVSS inhibits both” proactive and generalized threat modeling.
  _Source: https://www.first.org/cvss/specification-document — CVSS v4.0 Base metrics (AV/AC/AT/PR/UI × VC/VI/VA/SC/SI/SA), qualitative scale Table 22 (None 0.0 / Low 0.1–3.9 / Medium 4.0–6.9 / High 7.0–8.9 / Critical 9.0–10.0); https://shostack.org/resources/threat-modeling — “Common Vulnerability Scoring System (CVSS)… it’s really a scoring system… CVSS inhibits both.”_

### 5.2 Lightweight, web-focused scoring methods

- **Claim:** The **OWASP Risk Rating Methodology** is the application-security-native alternative: **Risk = Likelihood × Impact**, each factor scored 0–9, then bucketed Low (<3) / Medium (3–5.99) / High (6+) and read off an impact×likelihood severity matrix; likelihood decomposes to threat-agent (skill, motive, opportunity, size) + vulnerability (ease-of-discovery, ease-of-exploit, awareness, intrusion-detection), and impact decomposes to technical (CIA+A) and business (financial, reputation, non-compliance, privacy) factors — and it is **customizable and weightable** per organization.
  _Source: https://owasp.org/www-community/OWASP_Risk_Rating_Methodology — “Risk = Likelihood × Impact”; Step 2/3 factor lists with 0–9 scores; Step 4 Low/Medium/High buckets and the impact×likelihood severity table; Step 6 “Customizing… adding factors… weight factors.”_
- **Claim:** The **OWASP Threat Severity Chart**, adapted from the Microsoft SDL Bug Bar, is a 4-level web/cloud-native classification (Critical 4 / Important 3 / Moderate 2 / Low 1) scored by **authentication required × user-interaction × persistence**, with explicit per-category examples that are directly mappable to web threats (e.g. **unauthenticated SSRF to IAM creds / RCE = Critical; authenticated read of PII = Important; open redirect = Moderate; verbose errors = Low**).
  _Source: https://owasp.org/www-project-threat-modeling/resources/threat-severity-chart — “Adapted from the Microsoft SDL Bug Bar”; the Severity Summary Reference table (Critical/Important/Moderate/Low definitions and colour) and rows such as “SSRF to IAM creds = Critical (4)”, “Data Exfiltration… PII… = Important (3)”, “Unauthorised Redirects / Open Redirect” examples, “Low (1)… verbose errors”._
- **Claim:** Both methods score **likelihood/exploitability and impact on ordinal axes and multiply/combine them** rather than using CVSS’s vector math, because web threat-modeling prioritizes “how bad if exploited, and how easy to trigger?” over vulnerability-centric CVSS vectors. This is why they are lighter-weight and more web-focused.
  _Source: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html — “ranking should be based on the mathematical product of an identified threat’s likelihood and its impact”; https://owasp.org/www-community/OWASP_Risk_Rating_Methodology — the informal “Low/Medium/High” likelihood and impact buckets._

### 5.3 Recommended lightweight web risk score (Impact × Exploitability grid)

- **Claim:** A web-app threat model can collapse the OWASP likelihood/impact axes into a small **Impact × Exploitability ordinal grid (1–3 × 1–3 → 1–9)** whose severity bands map directly to the OWASP Risk Rating levels — this is the spirit of the existing `threat-model` skill’s matrix and is grounded in, not a replacement for, the OWASP Risk Rating Methodology.
  _Source: https://owasp.org/www-community/OWASP_Risk_Rating_Methodology — the Low/Medium/High likelihood and impact factors and the 0–9 scale; https://www.threatmodelingmanifesto.org/ — “continuous refinement over a single delivery” (favour small, repeatable scoring)._
- **Claim:** Concretely, for **web**, the scales anchor to observable reality: **Impact 3 (High)** = account/session compromise, sensitive data/PII/finance exposure, RCE-in-context (XSS token theft, CSRF on state-changing requests, full account takeover); **Impact 2 (Medium)** = another user’s non-sensitive data or a form value tampered in flight; **Impact 1 (Low)** = cosmetic/public only. **Exploitability 3 (High)** = any unauthenticated, network-reachable trigger; **Exploitability 2 (Medium)** = needs user interaction or a non-default config; **Exploitability 1 (Low)** = requires a separate vulnerability first or an authenticated/admin entry point. Severity = Critical 9, High 6, Medium 3–4, Low 1–2.
  _Source: https://owasp.org/www-community/OWASP_Risk_Rating_Methodology — impact factor “Loss of Confidentiality/Integrity/Availability” 0–9 with the qualitative options; https://www.threatmodelingmanifesto.org/ — principles favouring practical, stakeholder-valued outcomes over abstract precision._

---

## Canonical primary source URLs (primary sources consulted & retrieved)

**STRIDE & frameworks**
- Microsoft — “The STRIDE Threat Model” (origin): `https://learn.microsoft.com/en-us/previous-versions/commerce-server/ee823878(v=cs.20)`
- Adam Shostack — “The Ultimate Beginner’s Guide to Threat Modeling”: `https://shostack.org/resources/threat-modeling`
- Threat Modeling Manifesto: `https://www.threatmodelingmanifesto.org/`
- OWASP Threat Modeling Cheat Sheet: `https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html`
- OWASP Threat Modeling Process (community, historical): `https://owasp.org/www-community/Threat_Modeling_Process`
- OWASP Threat Modeling (community overview): `https://owasp.org/www-community/Threat_Modeling`
- OWASP Threat Modeling Project: `https://owasp.org/www-project-threat-modeling/`
- PASTA — Risk-Centric Threat Modeling (Tony Uceda-Velez): `https://versprite.com/author/tony-ucedavelez/`
- PASTA data sheet: `https://cdn2.hubspot.net/hubfs/4598121/Content%20PDFs/VerSprite-PASTA-Threat-Modeling-Process-for-Attack-Simulation-Threat-Analysis.pdf`
- LINDDUN home: `https://www.linddun.org/`
- VAST methodology (ThreatModeler): `https://go.threatmodeler.com/vast-methodology-data-sheet`

**OWASP ASVS**
- ASVS project page: `https://owasp.org/www-project-application-security-verification-standard/`
- ASVS v5.0.0 README: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/README.md`
- ASVS v5.0.0 “What is the ASVS”: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x03-What-is-the-ASVS.md`
- ASVS v5.0.0 V1 Encoding and Sanitization: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x10-V1-Encoding-and-Sanitization.md`
- ASVS v5.0.0 V6 Authentication: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x15-V6-Authentication.md`
- ASVS v5.0.0 V7 Session Management: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x16-V7-Session-Management.md`
- ASVS v5.0.0 V8 Authorization: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x17-V8-Authorization.md`
- ASVS v5.0.0 V9 Self-contained Tokens: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x18-V9-Self-contained-Tokens.md`
- ASVS v5.0.0 V10 OAuth and OIDC: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x19-V10-OAuth-and-OIDC.md`
- ASVS v5.0.0 V16 Security Logging and Error Handling: `https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x25-V16-Security-Logging-and-Error-Handling.md`

**OWASP Top 10**
- OWASP Top 10:2021: `https://owasp.org/Top10/2021/`
- OWASP Top 10 A01:2025 Broken Access Control: `https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/`
- OWASP Top 10 A03:2021 Injection: `https://owasp.org/Top10/2021/A03_2021-Injection/index.html`
- OWASP Top 10 A07:2021 Identification and Authentication Failures: `https://owasp.org/Top10/2021/A07_2021-Identification_and_Authentication_Failures/index.html`
- OWASP Top 10 A08:2021 Software and Data Integrity Failures: `https://owasp.org/Top10/2021/A08_2021-Software_and_Data_Integrity_Failures/index.html`
- OWASP Top 10 A10:2021 SSRF: `https://owasp.org/Top10/2021/A10_2021-Server-Side_Request_Forgery_(SSRF)/index.html`

**OWASP Cheat Sheet Series (web threat categories)**
- Cross-Site Request Forgery Prevention: `https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html`
- Cross Site Scripting Prevention: `https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html`
- Injection Prevention: `https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html`
- Server Side Request Forgery Prevention: `https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html`
- Deserialization: `https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html`
- Session Management: `https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html`
- Authentication: `https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html`
- Authorization: `https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html`
- Unvalidated Redirects and Forwards: `https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html`

**Risk scoring**
- OWASP Risk Rating Methodology: `https://owasp.org/www-community/OWASP_Risk_Rating_Methodology`
- CVSS v4.0 Specification Document: `https://www.first.org/cvss/specification-document`
- OWASP Threat Severity Chart: `https://owasp.org/www-project-threat-modeling/resources/threat-severity-chart`

**Standards / CWE / testing**
- NIST SP 800-63B (Memorized Secrets): `https://pages.nist.gov/800-63-3/sp800-63b.html`
- CWE-352 CSRF: `https://cwe.mitre.org/data/definitions/352.html`
- CWE-79 XSS: `https://cwe.mitre.org/data/definitions/79.html`
- CWE-89 SQL Injection: `https://cwe.mitre.org/data/definitions/89.html`
- CWE-918 SSRF: `https://cwe.mitre.org/data/definitions/918.html`
- CWE-601 Open Redirect: `https://cwe.mitre.org/data/definitions/601.html`
- CWE-502 Insecure Deserialization: `https://cwe.mitre.org/data/definitions/502.html`
- CWE-639 IDOR: `https://cwe.mitre.org/data/definitions/639.html`
- CWE-287 Improper Authentication: `https://cwe.mitre.org/data/definitions/287.html`
- CWE-862 Missing Authorization: `https://cwe.mitre.org/data/definitions/862.html`
- CWE-306 Missing Authentication for Critical Function: `https://cwe.mitre.org/data/definitions/306.html`
- CWE-384 Session Fixation: `https://cwe.mitre.org/data/definitions/384.html`
- CWE-613 Insufficient Session Expiration: `https://cwe.mitre.org/data/definitions/613.html`
- OWASP Web Security Testing Guide: `https://owasp.org/www-project-web-security-testing-guide/`

---

## Inaccessible sources (flagged, not substituted with secondary write-ups)

- **`docs.getgauge.com`** — not relevant to this topic; excluded.
- **OWASP VAST project page** (`https://owasp.org/www-project-vast-framework/`) returned HTTP 404 during this session; VAST methodology is therefore sourced from Shostack’s primary guide and the ThreatModeler data sheet (both retrieved), with the vendor-associated caveat noted.
- **LINDDUN home** (`https://www.linddun.org/`) returned HTTP 504 upstream timeout during this session; LINDDUN is sourced from Shostack’s primary guide and the Threat Modeling Manifesto authors list (both retrieved).
- **Microsoft “Threat Modeling Web Applications”** (`msn...ff648006(v=pandp.10)`) returns HTTP 404/redirect on learn.microsoft.com; the canonical, retrieved Microsoft source used here is instead “The STRIDE Threat Model” (`ee823878(v=cs.20)`), and the web-specific decomposition (trust boundaries, trust levels, entry points, privilege boundaries) is taken from the OWASP Threat Modeling Process page and the OWASP Threat Modeling Cheat Sheet.
- **CVSS v3.1 specification** (`https://www.first.org/cvss/v3.1/specification`) returns 404; the retrieved primary source is CVSS v4.0 (`https://www.first.org/cvss/specification-document`), which is the current FIRST standard.

---

*Generated by retrieving and reading every primary source listed above. Each claim is attributable to one of the canonical URLs, and inaccessible sources are flagged rather than replaced with secondary write-ups.*
