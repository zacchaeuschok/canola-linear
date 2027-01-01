---
description: A person has started more issues than they can finish.
hasSuggestions: true
defaultOptions:
  max: 2
  ignore: [Waiting]
---
A person is reported when more than {{max}} of their issues are started, not counting issues in {{ignore}}. Finishing started work comes before starting new work.
Suggest to that person: name their started issues and ask which to pause.
