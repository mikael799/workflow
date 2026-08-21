# HTML report scaffold

Self-contained HTML report for architecture review. Uses Tailwind CDN + Mermaid CDN. No build step — opens in any browser.

## Table of contents

- [Scaffold](#scaffold)
- [Card template](#card-template)
- [Mermaid diagram patterns](#mermaid-diagram-patterns)

## Scaffold

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Architecture Review</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
  <script>mermaid.initialize({ startOnLoad: true });</script>
  <style>
    .card { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin-bottom: 24px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .badge-strong { background: #dcfce7; color: #166534; }
    .badge-explore { background: #fef9c3; color: #854d0e; }
    .badge-speculative { background: #f3f4f6; color: #374151; }
    .diagram { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin: 12px 0; }
  </style>
</head>
<body class="bg-gray-50 p-8 max-w-4xl mx-auto">
  <h1 class="text-2xl font-bold mb-2">Architecture Review</h1>
  <p class="text-gray-600 mb-6">Generated: <TIMESTAMP></p>

  <!-- Candidate cards go here -->

  <!-- Top recommendation -->
  <div class="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
    <h2 class="text-xl font-semibold text-blue-900 mb-2">Top recommendation</h2>
    <p class="text-blue-800"><RECOMMENDATION></p>
  </div>
</body>
</html>
```

## Card template

```html
<div class="card">
  <div class="flex justify-between items-start mb-4">
    <h2 class="text-xl font-semibold"><PROBLEM TITLE></h2>
    <span class="badge <STRENGTH_CLASS>"><STRENGTH></span>
  </div>

  <h3 class="font-semibold text-gray-700">Files</h3>
  <ul class="text-sm text-gray-600 mb-3">
    <li><FILE PATHS></li>
  </ul>

  <h3 class="font-semibold text-gray-700">Problem</h3>
  <p class="text-gray-600 mb-3"><WHY IT FRICTION></p>

  <h3 class="font-semibold text-gray-700">Solution</h3>
  <p class="text-gray-600 mb-3"><WHAT CHANGES></p>

  <h3 class="font-semibold text-gray-700">Benefits</h3>
  <ul class="text-sm text-gray-600 mb-3">
    <li><LOCALITY improvement></li>
    <li><LEVERAGE improvement></li>
    <li><TEST improvement></li>
  </ul>

  <div class="diagram">
    <h4 class="font-semibold text-gray-700 mb-2">Before</h4>
    <div class="mermaid"><BEFORE DIAGRAM></div>
  </div>
  <div class="diagram">
    <h4 class="font-semibold text-gray-700 mb-2">After</h4>
    <div class="mermaid"><AFTER DIAGRAM></div>
  </div>
</div>
```

## Mermaid diagram patterns

**Call graphs / dependencies** — `flowchart LR`:
```
A[Invoice] --> B[PaymentProcessor]
C[Subscription] --> B
```

**Module structure** — `classDiagram`:
```
class PaymentProcessor {
  +process()
  +refund()
}
```

**Sequences** — `sequenceDiagram`:
```
User->>PaymentProcessor: process()
PaymentProcessor->>Gateway: charge()
```

Use Mermaid when relationships are graph-shaped. Use plain HTML/CSS for editorial visuals (mass comparison, emphasis).
