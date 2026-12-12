# StudyBuddy — Gemini Prompt & Workflow to Generate More Study Material PDFs

Use this prompt with Gemini whenever you want to add new **CBSE** or **ICSE** (Class 10 or Class 12) **subject-wise and chapter-wise Notes or PYQs** to `github.com/AADI-playz23/study-app`.

---

## 1. Prompt to Paste into Gemini

```text
Generate a clean, exam-focused PDF for StudyBuddy:
- Board: [CBSE / ICSE]
- Class: [10 / 12]
- Subject: [e.g., Mathematics / Physics / Chemistry / Biology / Science / Social Science]
- Chapter / Topic: [e.g., Chapter 2: Polynomials]
- Type: [NOTES / PYQ]
- Year (if PYQ): [e.g., 2024]

Requirements:
1. Structure the PDF with clear headings, key definitions, formulas, and solved examples (or board-style questions with marking scheme if PYQ).
2. Save it inside:
   study-material/<BOARD>/Class_<CLASS>/<Subject>/<FileName>.pdf
3. Also give me the exact JSON object to append to `study-material/content.json` using this schema:
   {
     "id": "<board>_<class>_<subject>_<type>_<slug>",
     "board": "<BOARD>",
     "class": <CLASS>,
     "subject": "<Subject>",
     "type": "NOTES" | "PYQ",
     "title": "<Chapter/Paper Title>",
     "year": <2024 or omit for NOTES>,
     "url": "https://raw.githubusercontent.com/AADI-playz23/study-app/main/study-material/<BOARD>/Class_<CLASS>/<Subject>/<FileName>.pdf",
     "sizeKb": <file size in KB>
   }
```

---

## 2. How to Publish New Material to Your App

1. Place the new `.pdf` file in the matching folder under `study-material/<Board>/Class_<10|12>/<Subject>/`.
2. Add the new item object to `study-material/content.json` (and optionally increment `"version"`).
3. Commit and push to `https://github.com/AADI-playz23/study-app` (`main` branch).
4. Open **StudyBuddy** on your phone and tap the **Refresh** icon on the Home screen—new chapters appear automatically!
