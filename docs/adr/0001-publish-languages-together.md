---
status: superseded by ADR-0003
---

# Publish Croatian and English together

Historical decision only. The user removed bilingual content and all associated translation functionality; see ADR-0003. The current-page publication boundary remains in force.

Croatian is the source language, and automatic English translations remain editable at the content-item level with protection for manual corrections. Both versions are prepared and previewed in a draft, then published together: Zvonimir is responsible for checking them, rather than completing a separate English approval workflow. Missing required English content blocks publication, with manual entry available if translation fails, while outdated existing English only raises a review flag; this keeps publication under his control and avoids independently publishing new services in just one language.

Publication is scoped to the current page, with both language versions released together. Draft changes on other pages remain unpublished so that a service update cannot unintentionally release unfinished edits elsewhere; a whole-site deployment must still respect this content boundary.
