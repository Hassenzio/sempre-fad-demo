"use strict";

(() => {
  const data = window.courseData;
  const main = document.querySelector("#main-content");
  const header = document.querySelector("[data-header]");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const chapterOne = data.chapters[0];
  const moduleOne = chapterOne.modules[0];
  const resources = moduleOne.resources;
  const allowedHosts = new Set(["player.vimeo.com", "www.youtube-nocookie.com", "heyzine.com"]);
  let hasRendered = false;
  let revealObserver = null;

  const element = (tag, attributes = {}, children = []) => {
    const node = document.createElement(tag);

    Object.entries(attributes).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (key === "className") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "htmlFor") node.htmlFor = value;
      else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (value === true) node.setAttribute(key, "");
      else node.setAttribute(key, value);
    });

    const childList = Array.isArray(children) ? children : [children];
    childList.forEach((child) => {
      if (child === undefined || child === null) return;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    });

    return node;
  };

  const icon = (name, className = "art-icon") => {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    const paths = {
      dialogue: [
        ["path", { d: "M23 28c0-8 7-15 15-15h42c9 0 16 7 16 15v27c0 8-7 15-16 15H55L35 87l5-17h-2c-8 0-15-7-15-15V28Z" }],
        ["path", { d: "M42 38h36M42 50h25" }]
      ],
      bridge: [
        ["path", { d: "M17 82c12-34 74-34 86 0M17 82h86M29 82V64M91 82V64" }],
        ["path", { d: "M19 40c13 2 20 10 22 22M101 40C88 42 81 50 79 62M48 29l12-13 12 13" }]
      ],
      heart: [
        ["path", { d: "M60 99 22 64C3 45 12 18 35 18c12 0 21 7 25 16 4-9 13-16 25-16 23 0 32 27 13 46L60 99Z" }],
        ["path", { d: "M27 73c15-15 27-17 38-8 9 7 19 7 28 0" }]
      ],
      pages: [
        ["path", { d: "M21 28c17-7 31-4 39 5v64c-8-9-22-12-39-5V28ZM99 28c-17-7-31-4-39 5v64c8-9 22-12 39-5V28Z" }],
        ["path", { d: "M31 42c8-2 15-1 21 3M31 54c8-2 15-1 21 3M89 42c-8-2-15-1-21 3M89 54c-8-2-15-1-21 3" }]
      ],
      hands: [
        ["path", { d: "M21 70c9-5 18-2 27 5l12 10 12-10c9-7 18-10 27-5M26 73 14 62M94 73l12-11" }],
        ["path", { d: "M60 69 42 51c-9-9-5-25 7-25 6 0 10 4 11 9 2-5 6-9 12-9 12 0 16 16 7 25L60 69Z" }]
      ],
      growth: [
        ["path", { d: "M60 102V48M60 70C44 67 34 57 31 42c17-1 28 7 29 28ZM60 58c16-3 26-13 29-28-17-1-28 7-29 28Z" }],
        ["path", { d: "M34 102c5-14 14-22 26-22s21 8 26 22" }]
      ]
    };

    (paths[name] || paths.dialogue).forEach(([tag, attributes]) => {
      const shape = document.createElementNS(namespace, tag);
      Object.entries(attributes).forEach(([key, value]) => shape.setAttribute(key, value));
      shape.setAttribute("stroke", "currentColor");
      shape.setAttribute("stroke-width", "3");
      shape.setAttribute("stroke-linecap", "round");
      shape.setAttribute("stroke-linejoin", "round");
      svg.append(shape);
    });

    return svg;
  };

  const section = (className, children = []) =>
    element("section", { className }, children);

  const buttonLink = (label, href, variant = "primary") =>
    element("a", { className: `button button-${variant}`, href, text: label });

  const eyebrow = (text) => element("p", { className: "eyebrow", text });

  const breadcrumb = (items) => {
    const list = element("ol", { className: "breadcrumbs" });
    items.forEach((item, index) => {
      const isLast = index === items.length - 1;
      const content = isLast
        ? element("span", { text: item.label, "aria-current": "page" })
        : element("a", { href: item.href, text: item.label });
      list.append(element("li", {}, content));
    });
    return element("nav", { "aria-label": "Breadcrumb" }, list);
  };

  const view = (...children) => element("div", { className: "view" }, children);

  const resourceHref = (resource, module = moduleOne, chapter = chapterOne) =>
    `#/capitolo/${chapter.number}/modulo/${module.number}/${resource.id}`;

  const isVideoResource = (resource) =>
    resource.type === "vimeo" || resource.type === "youtube";

  const resourceIconName = (resource) => {
    if (resource.formatLabel === "Card Interview") return "dialogue";
    if (resource.type === "comic") return "pages";
    if (resource.type === "pdf-guide") return "pages";
    if (resource.type === "heyzine") return "pages";
    return ["dialogue", "heart", "bridge"][resource.order - 1] || "dialogue";
  };

  const resourceActionLabel = (resource) => {
    if (resource.actionLabel) return resource.actionLabel;
    if (resource.type === "comic") return "Leggi il fumetto";
    if (resource.id === "videoclip-primo-contatto") return "Guarda il videoclip";
    if (resource.type === "video-session") return "Esplora i 9 video";
    if (isVideoResource(resource)) return "Guarda la videolezione";
    if (resource.type === "pdf-guide") return "Apri la presentazione";
    return "Sfoglia il Contenuto Multimediale";
  };

  const homeView = () => {
    const homepageModules = chapterOne.modules;
    const homepageIcons = ["dialogue", "pages", "growth"];

    const hero = section("home-hero", [
      element("div", { className: "home-hero-inner" }, [
        element("div", { className: "home-hero-copy" }, [
          element("p", { className: "home-eyebrow", text: data.subtitle }),
          element("h1", { text: data.title }),
          element("p", { className: "home-hero-payoff", text: data.payoff }),
          element("p", {
            className: "home-hero-intro",
            text: "Presentazioni, discussioni, strumenti visivi e testimonianze diventano un’esperienza chiara nei contenuti e umana nel linguaggio."
          }),
          element("a", {
            className: "home-primary-link",
            href: "#capitolo-1-moduli",
            "aria-label": "Scopri i moduli disponibili nel Capitolo 1",
            onClick: (event) => {
              event.preventDefault();
              document.querySelector("#capitolo-1-moduli")?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth"
              });
            }
          }, [
            element("span", { text: "Scopri i moduli" }),
            element("span", { className: "home-link-arrow", text: "→", "aria-hidden": "true" })
          ])
        ]),
        element("div", { className: "home-hero-art", "aria-hidden": "true" }, [
          element("span", { className: "home-hero-arc home-hero-arc-blue" }),
          element("span", { className: "home-hero-arc home-hero-arc-ochre" }),
          element("span", { className: "home-chalk-mark home-chalk-mark-one" }),
          element("span", { className: "home-chalk-mark home-chalk-mark-two" }),
          element("img", {
            className: "home-hero-character",
            src: "assets/brand/sempre-character.png",
            alt: "",
            width: "543",
            height: "697"
          }),
          element("span", { className: "home-hero-word home-hero-word-listen", text: "Ascolto" }),
          element("span", { className: "home-hero-word home-hero-word-method", text: "Metodo" }),
          element("span", { className: "home-hero-word home-hero-word-relation", text: "Relazione" })
        ])
      ])
    ]);

    const moduleCards = homepageModules.map((module, index) => {
      const available = module.status === "available";
      const resourceCount = module.resources.length;
      const videoSession = module.resources.find((resource) => resource.type === "video-session");
      const cardTag = available ? "a" : "article";
      const cardAttributes = {
        className: `home-module-card home-module-card-${module.number}${available ? " is-available" : " is-coming"}`,
        "aria-label": available
          ? `${module.title}: ${module.subtitle}. Apri il modulo`
          : `${module.title}: ${module.statusLabel}`
      };
      if (available) cardAttributes.href = `#/capitolo/1/modulo/${module.number}`;

      return element(cardTag, cardAttributes, [
        element("div", { className: "home-module-card-top" }, [
          element("span", {
            className: "home-module-number",
            text: `MODULO ${String(module.number).padStart(2, "0")}`
          }),
          icon(homepageIcons[index], "home-module-icon")
        ]),
        element("p", { className: "home-module-category", text: videoSession
          ? `1 Contenuto Multimediale · ${videoSession.sections.reduce((total, group) => total + group.videos.length, 0)} video`
          : available ? `${resourceCount} ${resourceCount === 1 ? "contenuto disponibile" : "contenuti disponibili"}` : module.statusLabel }),
        element("h3", { text: module.subtitle }),
        element("p", { className: "home-module-summary", text: module.description }),
        element("span", { className: "home-module-chalk", "aria-hidden": "true" }),
        element("div", { className: "home-module-card-bottom" }, [
          element("span", { className: "home-module-status", text: available ? "Disponibile" : "In preparazione" }),
          available
            ? element("span", { className: "home-module-cta" }, [
                element("span", { text: "Apri il modulo" }),
                element("span", { className: "home-link-arrow", text: "→", "aria-hidden": "true" })
              ])
            : element("span", { className: "home-module-cta", text: "Prossimamente" })
        ])
      ]);
    });

    const modules = section("home-modules", [
      element("div", { id: "capitolo-1-moduli", className: "home-section-shell" }, [
        element("div", { className: "home-modules-heading" }, [
          element("div", {}, [
            element("p", { className: "home-eyebrow", text: "CAPITOLO 1" }),
            element("h2", { text: "Moduli disponibili" })
          ]),
          element("p", {
            text: "Scegli un modulo per orientarti nel percorso e accedere ai contenuti già disponibili nella demo."
          })
        ]),
        element("div", {
          className: "home-module-rail",
          role: "list",
          "aria-label": "Moduli del Capitolo 1",
          tabindex: "0"
        }, moduleCards.map((card) => element("div", { className: "home-module-item", role: "listitem" }, card)))
      ])
    ]);

    return view(hero, modules);
  };

  const chapterOneView = () => {
    const intro = section("page-hero", [
      element("div", { className: "section-shell compact" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: "Capitolo 1" }
        ]),
        element("div", { className: "chapter-intro-grid" }, [
          element("div", {}, [
            element("span", { className: "display-number", text: "01", "aria-hidden": "true" }),
            element("span", { className: "status-pill available", text: chapterOne.statusLabel }),
            element("h1", { className: "page-title", text: chapterOne.title }),
            element("p", {
              className: "page-intro",
              text: chapterOne.description
            }),
            element("div", { className: "stats-row" }, [
              element("div", { className: "stat" }, [
                element("strong", { text: "3" }),
                element("span", { text: "moduli previsti" })
              ]),
              element("div", { className: "stat" }, [
                element("strong", { text: String(chapterOne.modules.reduce((total, module) => total + module.resources.length, 0)) }),
                element("span", { text: "risorse disponibili" })
              ])
            ]),
            element("div", { className: "button-row" }, [
              buttonLink("Inizia la prima videolezione", resourceHref(resources[0]))
            ])
          ]),
          element("aside", {
            className: "chapter-quick-access",
            "aria-label": "Accesso diretto ai contenuti disponibili"
          }, [
            element("p", { className: "micro-label", text: "ACCESSO DIRETTO" }),
            element("h2", { text: "Scegli un contenuto" }),
            element("nav", { "aria-label": "Contenuti disponibili del Capitolo 1" },
              chapterOne.modules.flatMap((module) => module.resources.map((resource) =>
                element("a", {
                  className: "quick-resource",
                  href: resourceHref(resource, module)
                }, [
                  element("span", {
                    className: "quick-resource-number",
                    text: String(resource.order).padStart(2, "0"),
                    "aria-hidden": "true"
                  }),
                  element("span", {}, [
                    element("small", { text: `${module.title} · ${resource.category}` }),
                    element("strong", { text: resource.title })
                  ])
                ]))))
          ])
        ])
      ])
    ]);

    const moduleRoadmap = section("chapter-roadmap", [
      element("div", { className: "section-shell" }, [
        element("div", { className: "roadmap-heading" }, [
          element("div", {}, [
            eyebrow("ARCHITETTURA DEL CAPITOLO"),
            element("h2", { text: "Tre moduli, tre prospettive." })
          ]),
          element("p", {
            text: "La demo rende navigabile il primo modulo e anticipa i contenuti già definiti per i moduli successivi."
          })
        ]),
        element("div", { className: "module-roadmap-list" },
          chapterOne.modules.map((module) => {
            const available = module.status === "available";
            return element("article", { className: `roadmap-module${available ? " is-available" : ""}` }, [
              element("div", { className: "roadmap-number", text: String(module.number).padStart(2, "0") }),
              element("div", { className: "roadmap-copy" }, [
                element("span", {
                  className: `status-pill${available ? " available" : ""}`,
                  text: available ? "Disponibile in demo" : module.statusLabel
                }),
                element("p", { className: "micro-label", text: module.title }),
                element("h3", { text: module.subtitle }),
                element("p", { text: module.description }),
                module.sourceItems
                  ? element("ul", { className: "source-items" },
                      module.sourceItems.map((item) => element("li", { text: item })))
                  : null
              ]),
              available
                ? buttonLink("Inizia dal primo contenuto", resourceHref(module.resources[0], module), "light")
                : element("span", { className: "roadmap-mark", "aria-hidden": "true", text: "↗" })
            ]);
          }))
      ])
    ]);

    return view(intro, moduleRoadmap);
  };

  const moduleView = (module = moduleOne, chapter = chapterOne) => {
    const moduleResources = module.resources;
    const heading = section("page-hero", [
      element("div", { className: "section-shell compact" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: chapter.title, href: `#/capitolo/${chapter.number}` },
          { label: module.title }
        ]),
        eyebrow("CONTENUTI DISPONIBILI NELLA VERSIONE DIMOSTRATIVA"),
        element("h1", { className: "page-title", text: module.title }),
        element("p", { className: "module-page-subtitle", text: module.subtitle }),
        element("p", {
          className: "page-intro",
          text: module.description
        })
      ])
    ]);

    const cards = moduleResources.map((resource) =>
      element("article", { className: "resource-card" }, [
        element("div", { className: "resource-card-visual" }, icon(resourceIconName(resource))),
        element("div", { className: "resource-card-body" }, [
          element("div", { className: "resource-card-topline" }, [
            element("span", { className: "resource-kind", text: resource.category }),
            element("span", { className: "resource-count", text: `Risorsa ${resource.order} di ${moduleResources.length}` })
          ]),
          element("h2", { text: resource.title }),
          element("p", { className: "resource-description", text: resource.description }),
          element("span", { className: "status-pill available", text: "Disponibile" }),
          element("div", { className: "button-row" }, [
            buttonLink(
              resourceActionLabel(resource),
              resourceHref(resource, module, chapter)
            )
          ])
        ])
      ]));

    const list = section("", [
      element("div", { className: "section-shell" }, [
        element("div", { className: `module-resource-grid${module.number === 3 ? " module-three-resources" : ""}` }, cards)
      ])
    ]);

    return view(heading, list);
  };

  const safeExternalUrl = (url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" && allowedHosts.has(parsed.hostname) ? parsed.href : null;
    } catch {
      return null;
    }
  };

  const iframeFor = (resource) => {
    const source = safeExternalUrl(resource.embedUrl);
    if (!source) {
      return element("div", { className: "embed-unavailable" }, [
        element("p", {
          text: "Il contenuto incorporato non è disponibile in questa visualizzazione. È possibile aprirlo in una nuova finestra."
        })
      ]);
    }

    const iframe = element("iframe", {
      src: source,
      title: resource.iframeTitle,
      loading: "eager",
      allow: isVideoResource(resource)
        ? "autoplay; fullscreen; encrypted-media"
        : "autoplay; fullscreen",
      referrerpolicy: resource.type === "youtube" ? "strict-origin-when-cross-origin" : "no-referrer",
      allowfullscreen: true
    });

    if (resource.type === "heyzine") iframe.setAttribute("scrolling", "no");
    return iframe;
  };

  const guideViewer = (resource) => {
    let currentPage = 1;
    let currentImage = new Image();
    let isTransitioning = false;
    const pageSource = (page) => resource.pagePath.replace("{page}", String(page).padStart(2, "0"));
    const canvas = element("canvas", {
      className: "guide-page-canvas",
      width: "1280",
      height: "720",
      role: "img",
      "aria-label": `Pagina ${currentPage} di ${resource.pageCount}: ${resource.title}`,
      text: "La guida richiede un browser con supporto canvas."
    });
    const context = canvas.getContext("2d");
    const drawPage = (image) => {
      context.fillStyle = "#111b22";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    const pageLabel = element("p", {
      className: "guide-page-status",
      text: `Pagina ${currentPage} di ${resource.pageCount}`,
      "aria-live": "polite"
    });
    const previousButton = element("button", {
      className: "guide-control guide-control-icon guide-control-previous",
      type: "button",
      text: "←",
      "aria-label": "Pagina precedente",
      title: "Pagina precedente",
      disabled: true
    });
    const nextButton = element("button", {
      className: "guide-control guide-control-icon guide-control-next",
      type: "button",
      text: "→",
      "aria-label": "Pagina successiva",
      title: "Pagina successiva"
    });
    const updateControls = () => {
      previousButton.disabled = isTransitioning || currentPage === 1;
      nextButton.disabled = isTransitioning || currentPage === resource.pageCount;
    };
    const finish = (image, page) => {
      currentImage = image;
      currentPage = page;
      canvas.setAttribute("aria-label", `Pagina ${currentPage} di ${resource.pageCount}: ${resource.title}`);
      pageLabel.textContent = `Pagina ${currentPage} di ${resource.pageCount}`;
      isTransitioning = false;
      drawPage(currentImage);
      updateControls();
    };
    const goToPage = (page, direction) => {
      if (isTransitioning || page < 1 || page > resource.pageCount || page === currentPage) return;
      isTransitioning = true;
      updateControls();
      const nextImage = new Image();
      nextImage.onload = () => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reducedMotion) {
          finish(nextImage, page);
          return;
        }
        const startedAt = performance.now();
        const duration = 460;
        const distance = 18 * direction;
        const animate = (now) => {
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          context.fillStyle = "#111b22";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.globalAlpha = 1 - eased;
          context.drawImage(currentImage, -distance * eased, 0, canvas.width, canvas.height);
          context.globalAlpha = eased;
          context.drawImage(nextImage, distance * (1 - eased), 0, canvas.width, canvas.height);
          context.globalAlpha = 1;
          if (progress < 1) requestAnimationFrame(animate);
          else finish(nextImage, page);
        };
        requestAnimationFrame(animate);
      };
      nextImage.onerror = () => {
        isTransitioning = false;
        updateControls();
      };
      nextImage.src = pageSource(page);
    };

    currentImage.onload = () => drawPage(currentImage);
    currentImage.src = pageSource(currentPage);
    previousButton.addEventListener("click", () => goToPage(currentPage - 1, -1));
    nextButton.addEventListener("click", () => goToPage(currentPage + 1, 1));

    return element("section", {
      className: "guide-viewer",
      "aria-label": `Visualizzatore della presentazione ${resource.title}`
    }, [
      element("div", { className: "guide-page-viewport" }, [canvas, previousButton, nextButton]),
      element("div", { className: "guide-controls" }, pageLabel),
      element("p", {
        className: "guide-viewer-note",
        text: "Guida interna · usa le frecce per sfogliare le pagine."
      })
    ]);
  };

  const comicViewer = (resource) => {
    let current = 0;
    const slides = Array.from({ length: resource.pageCount }, (_, index) => {
      const page = index + 1;
      const img = element("img", {
        src: resource.pagePath.replace("{page}", String(page).padStart(2, "0")),
        alt: `Fumetto Primo contatto, tavola ${page} di ${resource.pageCount}`,
        width: "1600",
        height: "900",
        loading: page > 2 ? "lazy" : "eager",
        draggable: "false"
      });
      return element("div", { className: "comic-slide", role: "group", "aria-label": `Tavola ${page} di ${resource.pageCount}` }, img);
    });
    const count = element("span", { className: "comic-count", "aria-live": "polite" });
    const previous = element("button", { className: "comic-arrow", type: "button", "aria-label": "Tavola precedente", text: "←" });
    const next = element("button", { className: "comic-arrow", type: "button", "aria-label": "Tavola successiva", text: "→" });
    const track = element("div", {
      className: "comic-track",
      tabindex: "0",
      role: "region",
      "aria-label": "Tavole del fumetto; usa le frecce per navigare"
    }, slides);
    const update = () => {
      count.textContent = `${String(current + 1).padStart(2, "0")} / ${String(resource.pageCount).padStart(2, "0")}`;
      previous.disabled = current === 0;
      next.disabled = current === resource.pageCount - 1;
    };
    const go = (index) => {
      current = Math.max(0, Math.min(resource.pageCount - 1, index));
      track.scrollTo({ left: current * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      update();
    };
    previous.addEventListener("click", () => go(current - 1));
    next.addEventListener("click", () => go(current + 1));
    track.addEventListener("scroll", () => {
      const index = Math.max(0, Math.min(resource.pageCount - 1, Math.round(track.scrollLeft / track.clientWidth)));
      if (index !== current) { current = index; update(); }
    }, { passive: true });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        go(current + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    update();
    return element("div", { className: "comic-reader" }, [
      track,
      element("div", { className: "comic-controls" }, [
        element("span", { className: "comic-hint", text: "Scorri le tavole" }),
        element("div", { className: "comic-navigation" }, [previous, count, next])
      ])
    ]);
  };

  const resourceView = (resource, module = moduleOne, chapter = chapterOne) => {
    const moduleResources = module.resources;
    const currentIndex = moduleResources.findIndex((item) => item.id === resource.id);
    const previous = moduleResources[currentIndex - 1];
    const next = moduleResources[currentIndex + 1];
    const shortLabel = resource.formatLabel || (resource.type === "pdf-guide"
      ? "Presentazione guida"
      : resource.type === "comic" ? "Fumetto"
      : resource.id === "videoclip-primo-contatto" ? "Videoclip"
      : resource.id === "flipbook"
        ? "Contenuto Multimediale"
        : `Parte ${resource.order}`);

    const mediaViewport = element("div", {
      className: resource.type === "comic" ? "comic-frame" : resource.type === "pdf-guide"
        ? "guide-frame"
        : isVideoResource(resource) ? "video-frame" : "flipbook-frame"
    }, resource.type === "comic" ? comicViewer(resource) : resource.type === "pdf-guide" ? guideViewer(resource) : iframeFor(resource));
    const frame = element("div", { className: "media-frame-shell" }, [
      mediaViewport,
      resource.type === "pdf-guide" || resource.type === "comic"
        ? null
        : element("div", { className: "media-toolbar" }, [
        element("p", {
          text: "Se il contenuto non parte, prova a ricaricare questa risorsa."
        }),
        element("button", {
          className: "button button-secondary",
          type: "button",
          text: "Ricarica contenuto",
          onClick: () => {
            const currentFrame = mediaViewport.querySelector("iframe");
            if (!currentFrame) return;
            currentFrame.src = currentFrame.src;
          }
        })
      ])
    ]);

    const resourceNav = element("nav", {
      className: "resource-navigation",
      "aria-label": "Navigazione tra le risorse"
    }, [
      previous
        ? element("a", { className: "nav-resource", href: resourceHref(previous, module, chapter) }, [
            element("small", { text: "Precedente" }),
            element("strong", { text: previous.title })
          ])
        : element("span", { className: "nav-resource placeholder", "aria-hidden": "true" }),
      next
        ? element("a", { className: "nav-resource", href: resourceHref(next, module, chapter) }, [
            element("small", { text: "Successivo" }),
            element("strong", { text: next.title })
          ])
        : element("span", { className: "nav-resource placeholder", "aria-hidden": "true" })
    ]);

    return view(section("", [
      element("div", { className: "section-shell compact media-page" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: chapter.title, href: `#/capitolo/${chapter.number}` },
          { label: module.title, href: `#/capitolo/${chapter.number}/modulo/${module.number}` },
          { label: shortLabel }
        ]),
        element("div", { className: "media-heading" }, [
          element("span", {
            className: "media-number",
            text: String(resource.order).padStart(2, "0"),
            "aria-hidden": "true"
          }),
          element("div", {}, [
            eyebrow(resource.category),
            element("h1", { text: resource.title }),
            element("p", { className: "media-description", text: resource.description })
          ])
        ]),
        frame,
        resourceNav,
        element("div", { className: "button-row" }, [
          buttonLink(`Torna al ${module.title}`, `#/capitolo/${chapter.number}/modulo/${module.number}`, "secondary")
        ])
      ])
    ]));
  };

  const videoSessionView = (session, module, selectedId = null) => {
    const allVideos = session.sections.flatMap((group) => group.videos);
    const selectedVideo = allVideos.find((video) => video.id === selectedId);
    const sectionId = new URLSearchParams(window.location.hash.split("?")[1] || "").get("sezione");
    const selectedGroup = selectedVideo
      ? session.sections.find((group) => group.videos.includes(selectedVideo))
      : session.sections.find((group) => group.id === sectionId);
    if ((selectedId && !selectedVideo) || (sectionId && !selectedGroup)) return notFoundView();

    const baseHref = resourceHref(session, module);
    const videoHref = (video) => `${baseHref}/${video.id}`;
    const sectionHref = (group) => `${baseHref}?sezione=${group.id}`;
    const number = (value) => String(value).padStart(2, "0");
    const duration = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    const shortTitle = (video, group) => group.author
      ? `Video Pillola ${number(video.order)}`
      : video.title.replace("Video Intervista ", "Intervista ");
    const poster = (video) => element("div", {
      className: `session-poster${video.previewTitle ? " has-title-overlay" : ""}`
    }, [
      element("img", {
        src: `assets/module-3-session-2/${video.posterFile || `video-${number(video.order)}.jpg`}`,
        alt: "", width: "640", height: "360", loading: "lazy"
      }),
      video.previewTitle ? element("span", {
        className: "session-poster-title", text: video.previewTitle, "aria-hidden": "true"
      }) : null,
      element("span", { className: "session-play", "aria-hidden": "true" })
    ]);
    const card = (video, group, compact = false) => element("a", {
      className: `session-video-card${compact ? " is-compact" : ""}${selectedVideo?.id === video.id ? " is-selected" : ""}`,
      href: videoHref(video),
      "aria-current": selectedVideo?.id === video.id ? "page" : null,
      "aria-label": `${video.title}${video.previewTitle ? `: ${video.previewTitle}` : ""}${group.author ? ` · ${group.author}` : ""}. Guarda il video`
    }, [
      poster(video),
      element("div", { className: "session-card-copy" }, [
        element("h3", { text: shortTitle(video, group) }),
        video.previewTitle ? element("p", { className: "session-card-topic", text: video.previewTitle }) : null,
        element("div", { className: "session-card-meta" }, [
          !compact ? element("span", { text: group.author || group.category }) : null,
          element("span", { text: duration(video.duration) })
        ])
      ])
    ]);

    const navToggle = element("button", {
      className: "session-nav-toggle", type: "button",
      "aria-expanded": "false", "aria-controls": "session-video-index",
      onClick: () => {
        const open = navToggle.getAttribute("aria-expanded") !== "true";
        navToggle.setAttribute("aria-expanded", String(open));
        sessionNav.classList.toggle("is-open", open);
        if (open) contents.querySelector("a")?.focus({ preventScroll: true });
      }
    }, [
      element("span", { text: "Esplora la sessione" }),
      element("span", { className: "session-nav-symbol", text: "+", "aria-hidden": "true" })
    ]);
    const contents = element("div", { className: "session-nav-links", id: "session-video-index" }, [
      element("a", {
        className: "session-overview-link", href: baseHref,
        "aria-current": !selectedVideo && !selectedGroup ? "page" : null
      }, [element("strong", { text: "Tutta la sessione" }), element("small", { text: "9 video" })]),
      ...session.sections.map((group) => element("div", { className: "session-nav-group" }, [
        element("a", {
          className: "session-nav-section", href: sectionHref(group),
          "aria-current": !selectedVideo && selectedGroup === group ? "page" : null
        }, [
          element("strong", { text: group.author || "Video interviste" }),
          element("span", { text: "→", "aria-hidden": "true" })
        ]),
        ...group.videos.map((video) => element("a", {
          className: "session-nav-video", href: videoHref(video),
          "aria-current": selectedVideo?.id === video.id ? "page" : null,
          "aria-label": video.title
        }, [
          element("span", { text: shortTitle(video, group) }),
          element("small", { text: duration(video.duration) })
        ]))
      ]))
    ]);
    const closeIndex = () => {
      navToggle.setAttribute("aria-expanded", "false");
      sessionNav.classList.remove("is-open");
    };
    const sessionNav = element("nav", {
      className: "session-navigation", "aria-label": "Indice della Sessione 2",
      onKeydown: (event) => {
        if (event.key !== "Escape") return;
        closeIndex();
        navToggle.focus();
      },
      onFocusout: (event) => {
        if (!sessionNav.contains(event.relatedTarget)) closeIndex();
      }
    }, [contents, navToggle]);

    const filters = element("nav", {
      className: "session-filters", "aria-label": "Sezioni della Sessione 2"
    }, [
      element("a", {
        href: baseHref, "aria-current": !selectedVideo && !selectedGroup ? "page" : null
      }, [element("span", { text: "Tutta la sessione" }), element("small", { text: "9" })]),
      ...session.sections.map((group) => element("a", {
        href: sectionHref(group),
        "aria-current": selectedGroup === group ? "page" : null
      }, [
        element("span", { text: group.author || "Interviste" }),
        element("small", { text: group.videos.length })
      ]))
    ]);

    let body;
    if (selectedVideo) {
      const currentIndex = allVideos.indexOf(selectedVideo);
      const frame = element("div", { className: "video-frame" }, iframeFor(selectedVideo));
      frame.querySelector("iframe")?.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      body = element("div", { className: "session-watch-layout" }, [
        element("section", { className: "session-player", "aria-label": "Video selezionato" }, [
          element("div", { className: "media-frame-shell" }, [
            frame,
            element("div", { className: "session-player-tools" }, [
              element("span", { text: selectedGroup.category }),
              element("button", {
                type: "button", text: "Ricarica video",
                onClick: () => {
                  const current = frame.querySelector("iframe");
                  if (current) current.src = current.src;
                }
              })
            ])
          ]),
          element("nav", { className: "session-player-navigation", "aria-label": "Navigazione tra i nove video" }, [
            allVideos[currentIndex - 1]
              ? element("a", { href: videoHref(allVideos[currentIndex - 1]), text: `← ${allVideos[currentIndex - 1].title}` })
              : element("span"),
            element("a", { href: sectionHref(selectedGroup), text: "Torna alla sezione" }),
            allVideos[currentIndex + 1]
              ? element("a", { href: videoHref(allVideos[currentIndex + 1]), text: `${allVideos[currentIndex + 1].title} →` })
              : element("span")
          ])
        ]),
        element("aside", { className: "session-playlist", "aria-label": "Video della sezione" }, [
          element("p", { className: "session-list-label", text: selectedGroup.author || "Video interviste" }),
          element("h2", { text: selectedGroup.title }),
          ...selectedGroup.videos.map((video) => card(video, selectedGroup, true))
        ])
      ]);
    } else if (selectedGroup) {
      body = element("section", { className: `session-category session-category-${selectedGroup.id}`, "aria-label": selectedGroup.title }, [
        element("div", { className: "session-category-bar" }, [
          element("span", { text: `${selectedGroup.videos.length} video` }),
          element("span", { text: selectedGroup.author ? `A cura di ${selectedGroup.author}` : "Paziente e caregiver" })
        ]),
        element("div", { className: "session-category-grid" },
          selectedGroup.videos.map((video) => card(video, selectedGroup)))
      ]);
    } else {
      const groupHeading = (group) => element("header", { className: "session-collection-heading" }, [
        element("div", {}, [
          element("p", { className: "session-list-label", text: group.author || "Paziente e caregiver" }),
          element("h2", { text: group.title })
        ]),
        element("a", { className: "session-collection-link", href: sectionHref(group), "aria-label": `Apri la sezione ${group.title}`, text: `${group.videos.length} video →` })
      ]);
      const featured = session.sections[0];
      body = element("div", { className: "session-library-overview" }, [
        element("section", { className: "session-featured-collection", "aria-label": featured.title }, [
          groupHeading(featured),
          element("div", { className: "session-featured-grid" }, featured.videos.map((video) => card(video, featured)))
        ]),
        element("div", { className: "session-library-side" }, session.sections.slice(1).map((group) =>
          element("section", { className: "session-compact-collection", "aria-label": group.title }, [
            groupHeading(group),
            element("div", { className: "session-compact-list" }, group.videos.map((video) => card(video, group, true)))
          ])))
      ]);
    }

    return element("div", { className: "view session-view" }, element("section", {
      className: "session-page",
      onClick: (event) => {
        if (!event.target.closest(".session-navigation")) closeIndex();
      }
    }, [
      element("div", { className: "section-shell" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: "Capitolo 1", href: "#/capitolo/1" },
          { label: module.title, href: `#/capitolo/1/modulo/${module.number}` },
          { label: "Sessione 2", href: selectedVideo || selectedGroup ? baseHref : null },
          ...(selectedVideo ? [{ label: shortTitle(selectedVideo, selectedGroup) }] : [])
        ]),
        element("header", { className: "session-intro" }, [
          element("p", { className: "session-list-label", text: "Modulo 3 · Sessione 2" }),
          element("h1", { text: selectedVideo ? selectedVideo.title : selectedGroup ? selectedGroup.title : session.title }),
          element("p", { className: "session-intro-copy", text: selectedVideo
            ? `${selectedGroup.author || selectedGroup.category} · ${duration(selectedVideo.duration)}`
            : selectedGroup
              ? selectedGroup.author ? `Video pillole a cura di ${selectedGroup.author}.` : "Le voci del paziente e del caregiver, nella stessa sezione."
              : "Setting odontoiatrico, gestione della visita e testimonianze. Nove video, tre percorsi da scegliere." })
        ]),
        filters, body, sessionNav,
        element("div", { className: "button-row session-back" }, [
          buttonLink("Torna al Modulo 3", `#/capitolo/1/modulo/${module.number}`, "secondary")
        ])
      ])
    ]));
  };
  const comingSoonView = (chapter) => {
    const number = String(chapter.number).padStart(2, "0");
    const hasAvailable = chapter.modules.some((module) => module.status === "available");
    const intro = section("page-hero", [
      element("div", { className: "section-shell compact" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: chapter.title }
        ]),
        element("div", { className: "coming-single" }, [
          element("div", {}, [
            element("span", { className: "display-number", text: number, "aria-hidden": "true" }),
            element("span", { className: "status-pill", text: chapter.statusLabel }),
            element("h1", { className: "page-title", text: chapter.title }),
            element("p", {
              className: "page-intro",
              text: chapter.description
            }),
            element("p", {
              className: "availability-note",
              text: chapter.number === 3 ? "Il Modulo 1 include cinque tappe di autovalutazione." : hasAvailable ? "I Moduli 1, 2 e 3 sono disponibili nella demo. Gli altri contenuti sono in preparazione." : "I contenuti di questo capitolo non sono inclusi nella versione dimostrativa."
            }),
            element("div", { className: "button-row" }, [
              buttonLink("Torna al percorso", "#/", "secondary")
            ])
          ])
        ])
      ])
    ]);

    if (!chapter.modules.length) return view(intro);

    const stagedModule = chapter.modules.find((module) => module.stages?.length);
    const outline = section(chapter.number === 3 ? "chapter-outline assessment-overview" : "chapter-outline", [
      element("div", { className: "section-shell" }, [
        element("div", { className: "roadmap-heading" }, [
          element("div", {}, [
            chapter.number === 3 ? null : eyebrow("CONTENUTI DALLA BASE EDITORIALE"),
            element("h2", { text: chapter.number === 3 ? "Il modulo di autovalutazione" : "La struttura prevista." })
          ]),
          chapter.number === 3 ? null : element("p", {
            text: hasAvailable ? "Esplora i moduli disponibili; gli altri contenuti sono in preparazione." : "I moduli sono mostrati per descrivere l’architettura futura. Non contengono ancora risorse navigabili."
          })
        ]),
        element("div", {
          className: `outline-grid${chapter.modules.length === 1 ? " is-single" : ""}`
        },
          chapter.modules.map((module) =>
            element("article", { className: "outline-card" }, [
              element("div", { className: "outline-card-top" }, [
                element("span", {
                  className: "outline-number",
                  text: String(module.number).padStart(2, "0"),
                  "aria-hidden": "true"
                }),
                element("span", { className: "status-pill", text: module.statusLabel })
              ]),
              element("p", { className: "micro-label", text: module.title }),
              element("h2", { text: module.subtitle }),
              element("p", { text: module.description }),
              element("ul", { className: "source-items" },
                module.sourceItems.map((item) => element("li", { text: item }))),
              module.status === "available" ? buttonLink("Apri il modulo", `#/capitolo/${chapter.number}/modulo/${module.number}`, "secondary") : null
            ]))),
        stagedModule
          ? element("div", { className: "narrative-journey" }, [
              element("div", { className: "narrative-heading" }, [
                eyebrow("L’ITER RIVELATO · CINQUE TAPPE"),
                element("h2", { text: "Dal primo contatto alla continuità." }),
                element("p", {
                  text: "Ogni tappa include domande sulle tue abitudini, due decisioni operative e un riscontro immediato."
                })
              ]),
              element("ol", { className: "stage-path" },
                stagedModule.stages.map((stage) =>
                  element("li", {}, [
                    element("span", {
                      className: "stage-number",
                      text: String(stage.number).padStart(2, "0"),
                      "aria-hidden": "true"
                    }),
                    element("div", {}, [
                      element("h3", { text: stage.title }),
                      element("p", { text: stage.description })
                    ])
                  ])))
            ])
          : null
      ])
    ]);

    return view(intro, outline);
  };

  const comingSoonModuleView = (chapter, module) => view(section("page-hero", [
    element("div", { className: "section-shell compact" }, [
      breadcrumb([
        { label: "Home", href: "#/" },
        { label: chapter.title, href: `#/capitolo/${chapter.number}` },
        { label: module.title }
      ]),
      eyebrow(module.statusLabel),
      element("h1", { className: "page-title", text: module.title }),
      element("p", { className: "module-page-subtitle", text: module.subtitle }),
      element("p", { className: "page-intro", text: module.description }),
      element("p", {
        className: "availability-note",
        text: "I contenuti di questo modulo non sono inclusi nella versione dimostrativa."
      }),
      module.sourceItems
        ? element("ul", { className: "source-items" },
            module.sourceItems.map((item) => element("li", { text: item })))
        : null,
      element("div", { className: "button-row" }, [
        buttonLink(`Torna al ${chapter.title}`, `#/capitolo/${chapter.number}`, "secondary")
      ])
    ])
  ]));

  const informationView = () => {
    const list = element("ul", { className: "acronym-list" },
      data.acronym.map((word) =>
        element("li", {}, [
          element("strong", { text: word.charAt(0) }),
          word
        ])));

    return view(section("page-hero", [
      element("div", { className: "section-shell compact" }, [
        breadcrumb([
          { label: "Home", href: "#/" },
          { label: "Informazioni" }
        ]),
        element("div", { className: "info-grid" }, [
          element("div", {}, [
            eyebrow("VERSIONE DIMOSTRATIVA"),
            element("h1", { className: "page-title", text: data.title }),
            element("p", { className: "page-intro", text: data.subtitle }),
            list
          ]),
          element("aside", { className: "info-panel", "aria-label": "Informazioni sulla demo" }, [
            element("h2", { text: "Funzione della demo" }),
            element("p", {
              text: "Questa versione dimostrativa presenta la struttura e l’esperienza di navigazione del percorso S.E.M.P.R.E. Non registra accessi, avanzamenti, visualizzazioni o completamenti."
            }),
            element("p", {
              text: "I contenuti multimediali sono incorporati nel percorso e si aprono senza abbandonare la piattaforma."
            }),
            element("p", {
              className: "source-disclosure",
              text: data.editorialNote
            }),
            element("div", { className: "button-row" }, [
              buttonLink("Torna al percorso", "#/", "primary")
            ])
          ])
        ])
      ])
    ]));
  };

  const notFoundView = () => view(section("not-found", [
    element("div", { className: "section-shell" }, [
      element("div", {}, [
        eyebrow("PAGINA NON TROVATA"),
        element("h1", { text: "Questa tappa non esiste." }),
        element("p", { text: "Torna al percorso formativo per continuare la navigazione." }),
        element("div", { className: "button-row" }, [
          buttonLink("Torna al percorso", "#/")
        ])
      ])
    ])
  ]));

  const getPath = () => {
    const rawHash = window.location.hash || "#/";
    if (rawHash === "#percorso-formativo") return "/";
    const path = rawHash.slice(1).split("?")[0];
    return path === "" ? "/" : path.replace(/\/+$/, "") || "/";
  };

  const setupScrollReveals = () => {
    revealObserver?.disconnect();
    revealObserver = null;
    const targets = main.querySelectorAll([
      ".section-heading",
      ".chapter-station",
      ".mode-card",
      ".editorial-intro",
      ".preview-resource",
      ".roadmap-module",
      ".outline-card",
      ".narrative-journey",
      ".resource-card",
      ".information-card"
    ].join(","));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("reveal", "is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver?.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -7%" });

    targets.forEach((target, index) => {
      target.classList.add("reveal");
      target.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
      revealObserver.observe(target);
    });
  };

  const render = () => {
    const path = getPath();
    let page;

    if (path === "/" || path === "/index") page = homeView();
    else if (path === "/capitolo/1") page = chapterOneView();
    else if (path === "/capitolo/2") page = comingSoonView(data.chapters[1]);
    else if (path === "/capitolo/3") page = comingSoonView(data.chapters[2]);
    else if (path === "/capitolo/3/modulo/1") page = window.teamAssessmentView({ element, breadcrumb, buttonLink, chapter: data.chapters[2] });
    else if (path === "/informazioni") page = informationView();
    else {
      const moduleMatch = path.match(/^\/capitolo\/([123])\/modulo\/(\d+)$/);
      const resourceMatch = path.match(/^\/capitolo\/([12])\/modulo\/(\d+)\/([^/]+)(?:\/([^/]+))?$/);
      const activeChapter = moduleMatch || resourceMatch
        ? data.chapters.find((chapter) => chapter.number === Number((moduleMatch || resourceMatch)[1]))
        : chapterOne;
      const module = moduleMatch
        ? activeChapter?.modules.find((item) => item.number === Number(moduleMatch[2]))
        : resourceMatch
          ? activeChapter?.modules.find((item) => item.number === Number(resourceMatch[2]))
          : null;
      const resource = resourceMatch && module
        ? module.resources.find((item) => item.id === resourceMatch[3])
        : null;
      page = moduleMatch && module
        ? module.status === "available"
          ? moduleView(module, activeChapter)
          : comingSoonModuleView(activeChapter, module)
        : resource && module
          ? resource.type === "video-session"
            ? videoSessionView(resource, module, resourceMatch[4] || null)
            : resourceMatch[4] ? notFoundView() : resourceView(resource, module, activeChapter)
          : notFoundView();
    }

    main.replaceChildren(page);
    setupScrollReveals();
    updateNavigation(path);
    closeMenu();
    window.scrollTo({ top: 0, behavior: "auto" });
    const heading = main.querySelector("h1");
    if (heading && hasRendered) {
      heading.setAttribute("tabindex", "-1");
      requestAnimationFrame(() => heading.focus({ preventScroll: true }));
    }
    hasRendered = true;
  };

  const updateNavigation = (path) => {
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const target = link.dataset.nav;
      const active = target === "percorso"
        ? path === "/" || path === "/index"
        : target === "capitolo-1"
          ? path === "/capitolo/1" || path.startsWith("/capitolo/1/modulo/")
          : target === "capitolo-2"
          ? path === "/capitolo/2" || path.startsWith("/capitolo/2/modulo/")
            : target === "capitolo-3"
              ? path === "/capitolo/3" || path.startsWith("/capitolo/3/modulo/")
              : path === "/informazioni";
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  };

  const closeMenu = () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    closeChapterMenus();
  };

  const closeChapterMenus = (except = null) => {
    navigation.querySelectorAll(".chapter-menu").forEach((menu) => {
      if (menu === except) return;
      menu.querySelector("button").setAttribute("aria-expanded", "false");
      menu.querySelector(".chapter-menu-panel").hidden = true;
    });
  };

  navigation.querySelectorAll(".chapter-menu").forEach((menu) => {
    const chapter = data.chapters.find((item) => item.number === Number(menu.dataset.chapter));
    const toggle = menu.querySelector("button");
    const panel = menu.querySelector(".chapter-menu-panel");
    panel.replaceChildren(
      element("a", {
        className: "chapter-overview-link",
        href: `#/capitolo/${chapter.number}`,
        "data-nav": chapter.id
      }, [
        element("span", { text: "Panoramica del capitolo" }),
        element("span", { text: "↗", "aria-hidden": "true" })
      ]),
      ...chapter.modules.map((module) => element("a", {
        className: "chapter-module-link",
        href: `#/capitolo/${chapter.number}/modulo/${module.number}`
      }, [
        element("span", { className: "chapter-module-number", text: String(module.number).padStart(2, "0") }),
        element("span", { className: "chapter-module-copy" }, [
          element("strong", { text: module.subtitle }),
          element("small", {
            className: module.status === "available" ? "is-available" : "",
            text: `${module.title} · ${module.status === "available" ? "Disponibile" : "In preparazione"}${module.menuSummary ? ` · ${module.menuSummary}` : ""}`
          })
        ]),
        element("span", { className: "chapter-module-arrow", text: "→", "aria-hidden": "true" })
      ]))
    );
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      closeChapterMenus(menu);
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".chapter-menu")) closeChapterMenus();
  });

  navigation.addEventListener("focusout", (event) => {
    if (!navigation.contains(event.relatedTarget)) closeChapterMenus();
  });

  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    navigation.classList.toggle("is-open", !open);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openToggle = navigation.querySelector('.chapter-menu-toggle[aria-expanded="true"]');
      if (openToggle) {
        closeChapterMenus();
        openToggle.focus();
        return;
      }
    }
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    const skipAnchor = event.target.closest('a[href="#main-content"]');
    if (skipAnchor) {
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView({ behavior: "auto" });
      return;
    }

    const localAnchor = event.target.closest('a[href="#percorso-formativo"]');
    if (!localAnchor) return;
    event.preventDefault();
    document.querySelector("#percorso-formativo")?.scrollIntoView({ behavior: "smooth" });
  });

  window.addEventListener("scroll", () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }, { passive: true });

  window.addEventListener("hashchange", render);
  render();
})();
