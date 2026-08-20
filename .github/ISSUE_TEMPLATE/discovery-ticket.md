---
name: Discovery ticket
about: A single question whose resolution is a decision or example, not code to write
title: ""
labels: ["discovery", "wayfinder"]
body:
  - type: dropdown
    id: type
    attributes:
      label: Ticket type
      description: Match to Example Mapping colors
      options:
        - Rule (blue — acceptance criterion / constraint)
        - Example (green — concrete scenario that illustrates a rule)
        - Question (red — unknown that blocks scenario writing)
        - Research (AFK — fact from outside the codebase)
    validations:
      required: true
  - type: textarea
    id: question
    attributes:
      label: The question
      description: State the question precisely, sized for one grilling round
      placeholder: "What happens when a user edits a scheduled post?"
    validations:
      required: true
  - type: textarea
    id: recommended
    attributes:
      label: Recommended answer
      description: Your recommended answer — the user confirms or corrects
      value: ""
  - type: textarea
    id: context
    attributes:
      label: Context
      description: Link to the discovery map, spec, or CONTEXT.md terms
      value: ""
---
