#!/usr/bin/env python3
"""
StudyBuddy Daily CBSE Class 10 Quiz Generator (runs daily at 12:00 AM IST via GitHub Actions).
Fetches fresh Science/Maths/SST/GK questions from public web APIs and combines them with
procedurally generated CBSE Class 10 Board numericals & concept questions, then writes:
  - quizzes/YYYY-MM-DD.json
  - quizzes/latest.json
"""

from __future__ import annotations

import datetime
import html
import json
import math
import random
import urllib.request
from pathlib import Path
from typing import Any

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
TODAY_IST = datetime.datetime.now(IST)
DATE_STR = TODAY_IST.strftime("%Y-%m-%d")

# Seeded with today's date + system entropy so every run produces a fresh set
RNG = random.SystemRandom()


def shuffle_options(options: list[str], correct_index: int) -> tuple[list[str], int]:
    pairs = [(text, idx == correct_index) for idx, text in enumerate(options)]
    RNG.shuffle(pairs)
    new_opts = [p[0] for p in pairs]
    new_idx = next(i for i, p in enumerate(pairs) if p[1])
    return new_opts, new_idx


def make_q(
    idx: int,
    subject: str,
    chapter: str,
    question: str,
    options: list[str],
    correct_index: int,
    explanation: str,
) -> dict[str, Any]:
    opts, ans = shuffle_options(options, correct_index)
    return {
        "id": f"dq_{DATE_STR}_{idx:02d}",
        "subject": subject,
        "chapter": chapter,
        "question": question,
        "options": opts,
        "correctIndex": ans,
        "explanation": explanation,
    }


def generate_procedural_cbse_questions() -> list[dict[str, Any]]:
    """Generates brand-new Class 10 CBSE numericals with fresh numbers every day."""
    qs: list[dict[str, Any]] = []
    n = 1

    # 1. Quadratic Equations (equal roots: kx^2 - bx + c = 0 -> b^2 = 4kc)
    r = RNG.choice([2, 3, 4, 5, 6, 8])
    c = RNG.choice([1, 2, 3, 4])
    b = 2 * r * c
    k_ans = r * r * c
    distractors = [k_ans + 2, max(1, k_ans - 2), k_ans * 2]
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Quadratic Equations",
            f"If the quadratic equation kx² − {b}x + {c} = 0 has two real and equal roots, find the value of k:",
            [str(k_ans)] + [str(d) for d in distractors],
            0,
            f"For equal roots, D = b² − 4ac = 0 ⇒ ({b})² − 4(k)({c}) = 0 ⇒ k = {b * b}/{4 * c} = {k_ans}.",
        )
    )
    n += 1

    # 2. Arithmetic Progressions (nth term)
    a1 = RNG.randint(3, 15)
    d = RNG.randint(2, 9)
    term_n = RNG.randint(10, 22)
    ans_ap = a1 + (term_n - 1) * d
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Arithmetic Progressions",
            f"Find the {term_n}th term of the AP: {a1}, {a1 + d}, {a1 + 2 * d}, ...",
            [str(ans_ap), str(ans_ap + d), str(ans_ap - d), str(a1 + term_n * d + 2)],
            0,
            f"aₙ = a + (n − 1)d = {a1} + ({term_n} − 1)×{d} = {ans_ap}.",
        )
    )
    n += 1

    # 3. Real Numbers (HCF & LCM)
    hcf = RNG.choice([6, 8, 9, 12, 13, 15])
    p, q = RNG.choice([(2, 5), (2, 7), (3, 5), (3, 7), (4, 5), (5, 7)])
    num1, num2 = hcf * p, hcf * q
    lcm = hcf * p * q
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Real Numbers",
            f"If HCF({num1}, {num2}) = {hcf}, what is LCM({num1}, {num2})?",
            [str(lcm), str(lcm + hcf), str(max(hcf, lcm - hcf)), str(num1 * num2)],
            0,
            f"LCM = ({num1} × {num2}) / {hcf} = {lcm}.",
        )
    )
    n += 1

    # 4. Coordinate Geometry (distance from origin using Pythagorean triples)
    triple = RNG.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15)])
    sx = RNG.choice([-1, 1]) * triple[0]
    sy = RNG.choice([-1, 1]) * triple[1]
    dist = triple[2]
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Coordinate Geometry",
            f"What is the distance of the point P({sx}, {sy}) from the origin O(0, 0)?",
            [f"{dist} units", f"{abs(sx) + abs(sy)} units", f"{dist + 2} units", f"{max(1, dist - 2)} units"],
            0,
            f"Distance = √(({sx})² + ({sy})²) = √({sx*sx} + {sy*sy}) = √{dist*dist} = {dist} units.",
        )
    )
    n += 1

    # 5. Statistics (Empirical relationship: Mode = 3 Median - 2 Mean)
    mean = RNG.randint(18, 45)
    median = mean + RNG.choice([-3, -2, 2, 3, 4])
    mode = 3 * median - 2 * mean
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Statistics",
            f"In a moderately skewed distribution, if Mean = {mean} and Median = {median}, find Mode using the empirical formula:",
            [str(mode), str(mode + 2), str(mode - 2), str(2 * median - mean)],
            0,
            f"Mode = 3(Median) − 2(Mean) = 3({median}) − 2({mean}) = {mode}.",
        )
    )
    n += 1

    # 6. Probability (drawing a marble)
    red = RNG.randint(3, 8)
    blue = RNG.randint(2, 7)
    green = RNG.randint(2, 6)
    total = red + blue + green
    g_gcd = math.gcd(red, total)
    ans_prob = f"{red // g_gcd}/{total // g_gcd}"
    w1_gcd = math.gcd(blue, total)
    w2_gcd = math.gcd(green, total)
    wrong_probs = [f"{blue // w1_gcd}/{total // w1_gcd}", f"{green // w2_gcd}/{total // w2_gcd}", f"{red}/{blue + green}"]
    # Ensure distinct options
    opts_prob = [ans_prob]
    for wp in wrong_probs:
        if wp not in opts_prob:
            opts_prob.append(wp)
    while len(opts_prob) < 4:
        cand = f"1/{len(opts_prob) + 2}"
        if cand not in opts_prob:
            opts_prob.append(cand)
    qs.append(
        make_q(
            n,
            "Mathematics",
            "Probability",
            f"A bag contains {red} red, {blue} blue, and {green} green balls. One ball is drawn at random. What is the probability of getting a red ball?",
            opts_prob[:4],
            0,
            f"Total balls = {red} + {blue} + {green} = {total}. P(red) = {red}/{total} = {ans_prob}.",
        )
    )
    n += 1

    # 7. Science - Electricity (Parallel Resistors)
    r_pair = RNG.choice([(6, 3, "2 Ω"), (12, 4, "3 Ω"), (10, 10, "5 Ω"), (12, 6, "4 Ω"), (15, 10, "6 Ω")])
    r1, r2, r_eq = r_pair
    qs.append(
        make_q(
            n,
            "Science",
            "Electricity",
            f"Two resistors of {r1} Ω and {r2} Ω are connected in parallel. What is their equivalent resistance?",
            [r_eq, f"{r1 + r2} Ω", f"{(r1 + r2) / 2:g} Ω", f"{max(1, r1 - r2)} Ω"],
            0,
            f"1/Rp = 1/{r1} + 1/{r2} ⇒ Rp = ({r1}×{r2})/({r1}+{r2}) = {r_eq}.",
        )
    )
    n += 1

    # 8. Science - Electricity (Ohm's Law & Power)
    volt = RNG.choice([6, 12, 24, 220])
    amp = RNG.choice([2, 3, 4, 5])
    power = volt * amp
    qs.append(
        make_q(
            n,
            "Science",
            "Electricity",
            f"An electric appliance operates at {volt} V and draws a current of {amp} A. What is its power rating?",
            [f"{power} W", f"{volt // amp} W", f"{volt + amp} W", f"{power * 2} W"],
            0,
            f"Electric Power P = V × I = {volt} V × {amp} A = {power} W.",
        )
    )
    n += 1

    # 9. Science - Light (Power of a Lens)
    f_cm = RNG.choice([20, 25, 50, -25, -50, -20])
    p_dioptre = 100 / f_cm
    lens_type = "convex" if f_cm > 0 else "concave"
    sign = "+" if p_dioptre > 0 else ""
    ans_p = f"{sign}{p_dioptre:g} D"
    qs.append(
        make_q(
            n,
            "Science",
            "Light – Reflection & Refraction",
            f"What is the power of a {lens_type} lens whose focal length is {abs(f_cm)} cm?",
            [ans_p, f"{'-' if p_dioptre > 0 else '+'}{abs(p_dioptre):g} D", f"{abs(f_cm) / 100:g} D", f"{abs(p_dioptre) * 2:g} D"],
            0,
            f"f = {f_cm} cm = {f_cm / 100:g} m. Power P = 1/f = {ans_p}.",
        )
    )
    n += 1

    # 10. Science - Chemistry (Homologous series alkane formula)
    carbons = RNG.randint(3, 8)
    hydrogens = 2 * carbons + 2
    names = {3: "Propane", 4: "Butane", 5: "Pentane", 6: "Hexane", 7: "Heptane", 8: "Octane"}
    qs.append(
        make_q(
            n,
            "Science",
            "Carbon and Its Compounds",
            f"What is the molecular formula of {names[carbons]} (an alkane with {carbons} carbon atoms)?",
            [f"C{carbons}H{hydrogens}", f"C{carbons}H{2 * carbons}", f"C{carbons}H{2 * carbons - 2}", f"C{carbons}H{hydrogens + 2}"],
            0,
            f"Alkanes follow CₙH₂ₙ₊₂. For n = {carbons}, H = 2({carbons}) + 2 = {hydrogens} ⇒ C{carbons}H{hydrogens}.",
        )
    )
    n += 1

    # 11–16. Rotating Curated CBSE Board Concept Pool (SST, English, Science, Computer/AI)
    curated_pool = [
        ("Social Science", "Nationalism in India", "In which year did Mahatma Gandhi lead the Dandi Salt March?", ["1930", "1920", "1942", "1919"], 0, "The Salt March began on 12 March 1930 from Sabarmati Ashram to Dandi."),
        ("Social Science", "Resources & Development", "Which soil is also known as Regur soil and is ideal for cotton cultivation?", ["Black soil", "Alluvial soil", "Laterite soil", "Arid soil"], 0, "Black (Regur) soil retains moisture well and is ideal for cotton in the Deccan plateau."),
        ("Social Science", "Power Sharing", "Power sharing among Legislature, Executive, and Judiciary is called:", ["Horizontal distribution", "Vertical division", "Community government", "Coalition rule"], 0, "Horizontal power sharing ensures checks and balances at the same level."),
        ("Social Science", "Federalism", "Which list in the Indian Constitution includes Education and Forests?", ["Concurrent List", "Union List", "State List", "Residuary List"], 0, "Both Union and State governments can legislate on Concurrent List subjects."),
        ("Social Science", "Sectors of Indian Economy", "Which sector contributes the largest share to India's GDP today?", ["Tertiary (Service) sector", "Primary sector", "Secondary sector", "Unorganised farming"], 0, "The tertiary/service sector is the largest contributor to India's GDP."),
        ("Science", "Life Processes", "Where does the complete aerobic breakdown of pyruvate into CO₂, water, and energy occur?", ["Mitochondria", "Cytoplasm", "Chloroplast", "Ribosome"], 0, "Aerobic respiration completes inside mitochondria, releasing high ATP energy."),
        ("Science", "Acids, Bases and Salts", "What is the chemical formula of Plaster of Paris?", ["CaSO₄·½H₂O", "CaSO₄·2H₂O", "CaOCl₂", "NaHCO₃"], 0, "Plaster of Paris is calcium sulphate hemihydrate (CaSO₄·½H₂O)."),
        ("Science", "Control and Coordination", "Which plant hormone promotes cell division rapidly in fruits and seeds?", ["Cytokinin", "Abscisic acid", "Auxin", "Ethylene"], 0, "Cytokinins stimulate cell division; abscisic acid inhibits growth."),
        ("English", "First Flight", "In 'A Letter to God', how many pesos did Lencho ask God to send him?", ["100 pesos", "70 pesos", "50 pesos", "30 pesos"], 0, "Lencho requested 100 pesos and received 70 pesos collected by the postmaster."),
        ("English", "First Flight", "Who wrote the poem 'Fire and Ice'?", ["Robert Frost", "Walt Whitman", "Leslie Norris", "John Berryman"], 0, "Robert Frost wrote both 'Dust of Snow' and 'Fire and Ice'."),
        ("Computer Applications", "HTML & Web", "Which HTML attribute opens a hyperlink in a new browser tab?", ["target=\"_blank\"", "rel=\"new\"", "href=\"_new\"", "open=\"tab\""], 0, "Adding target=\"_blank\" to an <a> tag opens the link in a new tab."),
        ("Artificial Intelligence", "NLP", "In Natural Language Processing, converting 'studies' to its dictionary root 'study' is called:", ["Lemmatisation", "Stemming", "Tokenisation", "Stopword filtering"], 0, "Lemmatisation maps words to meaningful dictionary base forms."),
    ]
    RNG.shuffle(curated_pool)
    for subj, chap, qtext, opts, ci, exp in curated_pool[:6]:
        qs.append(make_q(n, subj, chap, qtext, opts, ci, exp))
        n += 1

    return qs


def fetch_web_questions(start_idx: int, limit: int = 9) -> list[dict[str, Any]]:
    """Fetches fresh Science, Maths, Geography, and History MCQs from Open Trivia DB (no API key needed)."""
    endpoints = [
        ("Science", "General Science", "https://opentdb.com/api.php?amount=4&category=17&difficulty=medium&type=multiple"),
        ("Mathematics", "Applied Maths", "https://opentdb.com/api.php?amount=3&category=19&difficulty=easy&type=multiple"),
        ("Social Science", "Geography & History", "https://opentdb.com/api.php?amount=4&category=22&difficulty=easy&type=multiple"),
    ]
    fetched: list[dict[str, Any]] = []
    idx = start_idx

    for subject, chapter, url in endpoints:
        if len(fetched) >= limit:
            break
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "StudyBuddy-DailyQuiz/2.6 (https://github.com/AADI-playz23/study-app)"},
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if data.get("response_code") != 0:
                continue
            for item in data.get("results", []):
                if len(fetched) >= limit:
                    break
                qtext = html.unescape(item.get("question", "")).strip()
                correct = html.unescape(item.get("correct_answer", "")).strip()
                wrongs = [html.unescape(w).strip() for w in item.get("incorrect_answers", [])]
                if not qtext or not correct or len(wrongs) != 3:
                    continue
                fetched.append(
                    make_q(
                        idx,
                        subject,
                        chapter,
                        qtext,
                        [correct] + wrongs,
                        0,
                        f"Correct answer: {correct}.",
                    )
                )
                idx += 1
        except Exception:
            # Offline or rate-limited: gracefully skip and rely on procedural CBSE questions
            continue

    return fetched


def main() -> None:
    out_dir = Path("quizzes")
    out_dir.mkdir(parents=True, exist_ok=True)

    questions = generate_procedural_cbse_questions()
    web_qs = fetch_web_questions(start_idx=len(questions) + 1, limit=9)
    questions.extend(web_qs)

    # Shuffle overall question order and re-number IDs cleanly
    RNG.shuffle(questions)
    for i, q in enumerate(questions, start=1):
        q["id"] = f"dq_{DATE_STR}_{i:02d}"

    payload = {
        "date": DATE_STR,
        "generatedAt": TODAY_IST.isoformat(timespec="seconds"),
        "title": f"CBSE Class 10 Daily Quiz — {DATE_STR}",
        "count": len(questions),
        "questions": questions,
    }

    dated_path = out_dir / f"{DATE_STR}.json"
    latest_path = out_dir / "latest.json"
    encoded = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    dated_path.write_text(encoded, encoding="utf-8")
    latest_path.write_text(encoded, encoding="utf-8")
    print(f"Generated {len(questions)} fresh questions -> {dated_path} & {latest_path}")


if __name__ == "__main__":
    main()
