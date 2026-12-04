"use strict";

(() => {
  const scale = ["Mai", "Raramente", "Talvolta", "Spesso", "Sempre"];
  const empathyBands = [
    { max: 39, range: "0–39", label: "Accoglienza da strutturare" },
    { max: 59, range: "40–59", label: "Accoglienza avviata, ascolto da tradurre in azione" },
    { max: 79, range: "60–79", label: "Ascolto e adattamento in consolidamento" },
    { max: 100, range: "80–100", label: "Ascolto e adattamento vicini al riferimento" }
  ];
  const stages = window.teamAssessment;
  const reflections = window.teamAssessmentReflections;
  const responses = stages.map(({ items, cases }) => ({
    answers: Array(items.length + cases.length).fill(null),
    position: 0,
    complete: false
  }));

  window.teamAssessmentView = ({ element, breadcrumb, buttonLink, chapter }) => {
    const make = element;
    let active = 0;
    const activity = make("div", { className: "assessment-activity" });
    const announcement = make("p", { className: "assessment-sr-only", "aria-live": "polite", "aria-atomic": "true" });
    const steps = make("ol", { className: "assessment-stages" });

    const move = (focus = true, revealStage = false) => {
      const stage = stages[active];
      const state = responses[active];
      const reflection = reflections[active];
      const { answers, position } = state;
      const isResult = position === answers.length;

      steps.replaceChildren(...stages.map((option, index) => {
        const status = responses[index].complete ? "Completata"
          : responses[index].answers.some((answer) => answer !== null) ? "In corso" : "Da iniziare";
        return make("li", {}, make("button", {
          type: "button",
          "aria-current": index === active ? "step" : null,
          onClick: () => { active = index; move(true, true); }
        }, [
          make("span", { className: "assessment-stage-index", text: String(index + 1).padStart(2, "0"), "aria-hidden": "true" }),
          make("span", { className: "assessment-stage-title", text: option.title }),
          make("span", { className: "assessment-stage-status", text: status })
        ]));
      }));

      const heading = make("h2", { tabindex: "-1", text: stage.title });
      const stageHeader = make("header", { className: "assessment-stage-header" }, [
        make("span", { className: "stage-number", "aria-hidden": "true", text: String(active + 1).padStart(2, "0") }),
        make("div", {}, [
          heading,
          make("p", { className: "assessment-stage-focus", text: stage.focus })
        ])
      ]);
      activity.replaceChildren(stageHeader, isResult ? result(stage, state, reflection) : question(stage, state));
      if (focus) {
        const target = activity.querySelector("legend, .assessment-result h3");
        (target || heading).focus({ preventScroll: true });
        if (revealStage) activity.scrollIntoView({ block: "start", behavior: "instant" });
        announcement.textContent = isResult
          ? `${stage.title}. Riscontro disponibile.`
          : `${stage.title}. Domanda ${position + 1} di ${answers.length}.`;
      }
    };

    const question = (stage, state) => {
      const { answers, position } = state;
      const item = stage.items[position];
      const scenario = stage.cases[position - stage.items.length];
      const options = item ? scale.map((label) => ({ label })) : scenario.choices;
      const error = make("p", { className: "assessment-error", role: "alert" });
      const progressId = "assessment-question-progress";
      const mode = scenario ? " assessment-mode-fumetto" : "";
      const field = make("fieldset", {
        className: item ? "assessment-scale" : "assessment-scenario",
        "aria-describedby": progressId
      }, [
        make("legend", { tabindex: "-1" }, [
          scenario ? make("span", { className: "assessment-case-context", text: scenario.context }) : null,
          make("span", { className: "assessment-question-text", text: item ? item[0] : scenario.prompt })
        ]),
        make("div", {
          className: `assessment-options${mode}`
        }, options.map(({ label, line }, index) => make("label", {}, [
          make("input", {
            type: "radio",
            name: "assessment-answer",
            value: index,
            checked: answers[position] === index,
            onChange: () => {
              if (answers[position] !== index && state.complete) {
                state.complete = false;
                steps.children[active].querySelector(".assessment-stage-status").textContent = "In corso";
              }
              answers[position] = index;
              error.textContent = "";
            }
          }),
          scenario ? make("span", {
            className: "assessment-panel",
            "aria-hidden": "true",
            style: `background-image: url("assets/assessment/${scenario.art}"); --panel-column: ${index * 50}%; --panel-row: ${scenario.artRow * 100}%`
          }) : null,
          make("span", {
            className: `assessment-choice-label${line ? " assessment-spoken-choice" : ""}`,
            text: line ? `«${line}»` : label
          })
        ])))
      ]);
      return make("form", {
        className: "assessment-question",
        onSubmit: (event) => {
          event.preventDefault();
          if (answers[position] === null) {
            error.textContent = "Seleziona una risposta per continuare.";
            field.querySelector("input").focus({ preventScroll: true });
            return;
          }
          state.position += 1;
          if (state.position === answers.length) state.complete = true;
          move();
        }
      }, [
        make("div", { className: "assessment-progress" }, [
          make("p", { id: progressId, text: `${item ? "Come mi racconto" : "Cosa farei davvero"} · Domanda ${position + 1} di ${answers.length}` }),
          make("progress", { max: answers.length, value: position + 1, "aria-labelledby": progressId }),
          item ? make("p", { className: "assessment-instruction", text: "Pensa agli ultimi incontri pertinenti al tuo ruolo. Quanto spesso ti comporti così?" }) : null
        ]),
        field,
        error,
        make("div", { className: "assessment-actions" }, [
          make("button", {
            className: "button button-secondary", type: "button", text: "Indietro",
            disabled: position === 0,
            onClick: () => { state.position -= 1; move(); }
          }),
          make("button", {
            className: "button button-primary", type: "submit",
            text: position === answers.length - 1 ? "Mostra il mio riscontro" : "Continua"
          })
        ])
      ]);
    };

    const result = (stage, state, reflection) => {
      const ratings = state.answers.slice(0, stage.items.length);
      const cases = stage.cases.map((scenario, index) => {
        const profile = reflection.cases[index];
        return {
          ...profile,
          choice: scenario.choices[state.answers[stage.items.length + index]],
          frequency: ratings[profile.habit]
        };
      });
      const priorityCase = cases.reduce((first, second) =>
        second.choice.score > first.choice.score ? second : first);
      const weakest = ratings.indexOf(Math.min(...ratings));
      const practiceHabit = ratings[weakest] <= 2;
      const isRevision = priorityCase.choice.score > 0;
      const priorityTitle = isRevision ? priorityCase.title
        : practiceHabit ? reflection.habits[weakest] : priorityCase.title;
      const priorityAction = isRevision || !practiceHabit ? priorityCase.action : stage.items[weakest][1];
      const next = responses.findIndex((entry, index) => index > active && !entry.complete);
      const firstPending = next < 0 ? responses.findIndex((entry) => !entry.complete) : next;

      const habitTotal = ratings.reduce((sum, rating) => sum + rating, 0);
      const decisionTotal = cases.reduce((sum, entry) => sum + entry.choice.score, 0);
      const empathicIndex = Math.round(50 * (habitTotal / 24 + 1 - decisionTotal / 4));
      const empathyBand = empathyBands.find(({ max }) => empathicIndex <= max);
      const relatedHabit = reflection.habits[priorityCase.habit].toLowerCase();
      const profileComment = isRevision && priorityCase.frequency >= 3
        ? `Riferisci di ${relatedHabit} con regolarità. Nello scenario «${priorityCase.title}» la scelta lascia aperto un passaggio. ${priorityCase.choice.feedback} Chiediti quale accordo tra colleghi renderebbe più semplice tradurre l’intenzione in pratica.`
        : isRevision
          ? `Lo scenario «${priorityCase.title}» indica da dove iniziare. ${priorityCase.choice.feedback} La prossima volta osserva questo segnale. ${priorityCase.indicator}`
          : practiceHabit
            ? `Le due scelte sono coerenti con il riferimento di questa tappa. Per l’abitudine «${reflection.habits[weakest]}» hai risposto «${scale[ratings[weakest]]}». Individua un momento della visita in cui esercitarla e verifica che la scelta sia percepibile dalla persona.`
            : `Le due scelte negli scenari sono coerenti con le abitudini che riferisci. Per consolidare quanto emerge, verifica nella prossima visita un segnale osservabile. ${priorityCase.indicator}`;

      const reviewDecision = (decision, index) => {
        const { choice, frequency } = decision;
        const label = choice.score === 0 ? "Da mantenere"
          : choice.score === 1 ? "Da completare" : "Da rivedere";
        const link = choice.score > 0 && frequency >= 3
          ? "Riferisci di adottare con regolarità questa abitudine. In questa situazione vale la pena capire che cosa l’ha resa difficile da applicare."
          : choice.score === 0 && frequency <= 2
            ? "Nella situazione hai applicato una strategia che riferisci di usare meno spesso. Prova a individuare quando potresti ripeterla nel tuo ruolo."
            : choice.score === 0
              ? "La scelta è coerente con la frequenza che riferisci per questa abitudine. Verifica che il comportamento sia osservabile anche in studio."
              : "La frequenza che riferisci e la scelta fatta indicano un passaggio concreto da allenare.";
        return make("article", { className: "assessment-decision", "aria-labelledby": `assessment-decision-${index}` }, [
          make("header", { className: "assessment-decision-heading" }, [
            make("h5", { id: `assessment-decision-${index}`, text: decision.title }),
            make("span", { className: `assessment-verdict verdict-${choice.score}`, text: label })
          ]),
          make("p", { className: "assessment-review-choice" }, [
            make("strong", { text: "Hai scelto " }), `«${choice.line || choice.label}»`
          ]),
          make("p", { className: "assessment-choice-effect", text: choice.feedback }),
          make("div", { className: "assessment-decision-practice" }, [
            make("h6", { text: "In pratica" }),
            make("p", { text: decision.action }),
            make("blockquote", { text: `«${decision.example}»` }),
            make("p", { className: "assessment-observe" }, [
              make("strong", { text: "Che cosa osservare. " }), decision.indicator
            ])
          ]),
          make("p", { className: "assessment-habit-link" }, [
            make("strong", { text: `${reflection.habits[decision.habit]} · ${scale[frequency]}. ` }), link
          ])
        ]);
      };

      return make("section", { className: "assessment-result" }, [
        make("h3", { tabindex: "-1", text: "Riscontro per la prossima visita" }),
        make("section", { className: "assessment-method", "aria-labelledby": "assessment-method-title" }, [
          make("h4", { id: "assessment-method-title", text: "Come è calcolato l’indice" }),
          make("p", { text: "Il browser calcola l’indice su 100. Le sei abitudini dichiarate pesano per il 50%. Le due scelte negli scenari pesano per l’altro 50%, in base all’aderenza al riferimento." }),
          make("details", { className: "assessment-band-guide" }, [
            make("summary", { text: "Formula e fasce del profilo" }),
            make("p", { text: "Le abitudini valgono da 0 (Mai) a 4 (Sempre). Per ogni scenario il valore è 0 per la risposta di riferimento, 1 per quella parziale e 2 per quella più distante. L’indice risultante è arrotondato all’intero più vicino." }),
            make("p", { className: "assessment-formula", text: "50 × (totale abitudini ÷ 24) + 50 × (1 − totale delle scelte ÷ 4)" }),
            make("dl", {}, empathyBands.map(({ range, label }) => make("div", {}, [
              make("dt", { text: range }),
              make("dd", { text: label })
            ])))
          ])
        ]),
        make("section", { className: "assessment-empathy", "aria-labelledby": "assessment-empathy-title" }, [
          make("div", { className: "assessment-empathy-heading" }, [
            make("div", {}, [
              make("h4", { id: "assessment-empathy-title", text: "Profilo Empatico" }),
              make("p", { className: "assessment-empathy-band", text: empathyBand.label })
            ]),
            make("p", { className: "assessment-empathy-index" }, [
              make("strong", { text: String(empathicIndex) }), make("span", { text: " su 100" })
            ])
          ]),
          make("p", { className: "assessment-empathy-reference", text: "100 indica la massima aderenza al riferimento didattico della tappa. La fascia riassume le abitudini dichiarate e le decisioni prese negli scenari di questa tappa." }),
          make("p", { className: "assessment-empathy-comment", text: `${reflection.empathy} ${profileComment}` })
        ]),
        make("div", { className: "assessment-priority" }, [
          make("p", { className: "eyebrow", text: isRevision || practiceHabit ? "Priorità di pratica" : "Pratica da consolidare" }),
          make("h4", { text: priorityTitle }),
          make("p", { text: priorityAction })
        ]),
        make("section", { className: "assessment-case-review", "aria-labelledby": "assessment-case-title" }, [
          make("h4", { id: "assessment-case-title", text: "Le tue decisioni negli scenari" }),
          make("div", { className: "assessment-decisions" }, cases.map(reviewDecision))
        ]),
        make("details", { className: "assessment-detail" }, [
          make("summary", { text: "Rileggi le tue sei abitudini professionali" }),
          make("dl", {}, stage.items.map(([, action], index) => make("div", {}, [
            make("dt", {}, [
              make("span", { text: reflection.habits[index] }),
              make("strong", { text: scale[ratings[index]] })
            ]),
            make("dd", { text: action })
          ])))
        ]),
        make("p", { className: "assessment-reflection" }, [
          make("strong", { text: "Una domanda da portare in équipe" }),
          make("span", { text: reflection.check })
        ]),
        make("p", { className: "assessment-scope", text: "Il riscontro riguarda le abitudini dichiarate e le decisioni prese nelle situazioni simulate." }),
        firstPending < 0 ? make("p", { className: "assessment-complete", text: "Hai completato tutte e cinque le tappe." }) : null,
        make("div", { className: "assessment-actions" }, [
          make("button", {
            className: "button button-secondary", type: "button", text: "Rivedi le risposte",
            onClick: () => { state.position = 0; move(true, true); }
          }),
          firstPending < 0 ? null : make("button", {
            className: "button button-primary", type: "button", text: `Vai a ${stages[firstPending].title}`,
            onClick: () => { active = firstPending; move(true, true); }
          })
        ])
      ]);
    };

    move(false);
    return make("div", { className: "view assessment-view" }, [
      make("header", { className: "page-hero assessment-intro" }, [
        make("div", { className: "section-shell compact" }, [
          breadcrumb([{ label: "Home", href: "#/" }, { label: chapter.title, href: "#/capitolo/3" }, { label: "Modulo 1" }]),
          make("p", { className: "eyebrow", text: "L’Iter Rivelato" }),
          make("h1", { className: "page-title", text: "Lo Specchio del Team" }),
          make("p", { className: "page-intro", text: "Cinque tappe per riflettere su come accogli e dialoghi con bambini e adolescenti con disturbo dello spettro autistico, dalla prenotazione al richiamo." })
        ])
      ]),
      make("div", { className: "section-shell assessment-shell" }, [
        make("nav", { "aria-label": "Le cinque tappe del test" }, steps),
        announcement,
        activity,
        make("div", { className: "assessment-return" }, buttonLink("Torna al Capitolo 3", "#/capitolo/3", "secondary"))
      ])
    ]);
  };
})();
