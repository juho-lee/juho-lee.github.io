import { PUBLICATIONS, VENUE_ALIASES } from "./data/publications.js";
import { ABOUT } from "./data/about.js";
import { TALKS, TEACHING, SERVICE } from "./data/activities.js";
import { TOPICS } from "./data/topics.js";

const TOPIC_MAP = new Map(TOPICS.map((topic) => [topic.key, topic]));

function topicIcon(topic) {
  return `<svg class="topic-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${topic.icon}</svg>`;
}

const CATEGORY_ORDER = [
  { key: "preprint", title: "Preprints" },
  { key: "conference", title: "Conference Proceedings" },
  { key: "journal", title: "Journals" },
  { key: "workshop", title: "Workshops" },
  { key: "old_preprint", title: "Old Preprints" },
];

const VALID_CATEGORIES = new Set(CATEGORY_ORDER.map((item) => item.key));
const PUBLICATION_MAP = new Map(PUBLICATIONS.map((pub) => [getPublicationId(pub), pub]));

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderInlineMarkdown(text) {
  const raw = String(text || "");
  const regex = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let output = "";
  let lastIndex = 0;
  let match = regex.exec(raw);

  while (match) {
    output += escapeHtml(raw.slice(lastIndex, match.index));
    const label = escapeHtml(match[1]);
    const url = match[2];
    output += `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${label}</a>`;
    lastIndex = regex.lastIndex;
    match = regex.exec(raw);
  }

  output += escapeHtml(raw.slice(lastIndex));
  return output;
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "")
    .slice(0, 40);
}

function getPublicationId(pub) {
  return pub.id || `${slugify(pub.title)}-${pub.year}`;
}

function getPlainAuthorName(author) {
  const raw = typeof author === "string" ? author : author?.name || "Unknown Author";
  return String(raw).replaceAll("\\", "").replaceAll("*", "").replaceAll("†", "").trim();
}

function isMyName(authorName) {
  const normalized = String(authorName || "")
    .toLowerCase()
    .replaceAll(/\s+/g, " ")
    .trim();
  return normalized === "juho lee";
}

function formatAuthorForBib(authorName) {
  const tokens = String(authorName)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) {
    return "Unknown, U.";
  }
  const family = tokens[tokens.length - 1];
  const given = tokens.slice(0, -1);
  const initials = given.map((part) => `${part[0]?.toUpperCase() || ""}.`).join(" ");
  return initials ? `${family}, ${initials}` : family;
}

function getPaperUrl(pub) {
  if (!Array.isArray(pub?.links) || pub.links.length === 0) {
    return "";
  }
  const preferred = pub.links.find((item) => /paper|preprint/i.test(item.label));
  return (preferred || pub.links[0]).url || "";
}

function ordinalSuffix(number) {
  const value = Number(number);
  if (value % 100 >= 11 && value % 100 <= 13) {
    return "th";
  }
  if (value % 10 === 1) {
    return "st";
  }
  if (value % 10 === 2) {
    return "nd";
  }
  if (value % 10 === 3) {
    return "rd";
  }
  return "th";
}

function getExpandedBooktitle(venue, year) {
  const y = Number(year);
  const key = String(venue || "").toLowerCase();
  if (key === "neurips") {
    const volume = y - 1987;
    const short = y < 2018 ? "NIPS" : "NeurIPS";
    return `Advances in Neural Information Processing Systems ${volume} (${short} ${y})`;
  }
  if (key === "icml") {
    const nth = y - 1983;
    return `Proceedings of The ${nth}${ordinalSuffix(nth)} International Conference on Machine Learning (ICML ${y})`;
  }
  if (key === "aistats") {
    const nth = y - 1997;
    return `Proceedings of The ${nth}${ordinalSuffix(nth)} International Conference on Artificial Intelligence and Statistics (AISTATS ${y})`;
  }
  if (key === "iclr") {
    const nth = y - 2012;
    return `Proceedings of The ${nth}${ordinalSuffix(nth)} International Conference on Learning Representations (ICLR ${y})`;
  }
  const alias = VENUE_ALIASES[key];
  return alias?.name || venue || "Unknown venue";
}

function applySentenceCaseWithBraces(rawTitle, keepBraces = false) {
  if (typeof rawTitle !== "string") {
    return "";
  }

  const preserved = [];
  const marker = (index) => `§${index}§`;

  const withoutBraces = rawTitle.replace(/\{([^{}]*)\}/g, (_, text) => {
    preserved.push(text);
    return marker(preserved.length - 1);
  });

  const lower = withoutBraces.toLowerCase();
  const chars = [...lower];

  const firstPlaceholderPos = lower.indexOf("§");
  for (let i = 0; i < chars.length; i += 1) {
    if (firstPlaceholderPos !== -1 && i >= firstPlaceholderPos) break;
    if (/[a-z]/.test(chars[i])) {
      chars[i] = chars[i].toUpperCase();
      break;
    }
  }

  const cased = chars.join("");

  return cased.replace(/§(\d+)§/g, (_, index) => {
    const text = preserved[Number(index)] || "";
    return keepBraces ? `{${text}}` : text;
  });
}

function formatTitle(pub) {
  const raw = pub?.title || "Untitled";
  if (pub?.titleSentenceCase === false) {
    return escapeHtml(raw);
  }
  return escapeHtml(applySentenceCaseWithBraces(raw));
}

function formatVenue(venueKey, year, includeYear = true) {
  const alias = VENUE_ALIASES[venueKey?.toLowerCase?.()] || null;
  if (!alias) {
    return includeYear
      ? `${escapeHtml(venueKey || "Unknown venue")} ${escapeHtml(year)}`
      : escapeHtml(venueKey || "Unknown venue");
  }

  return includeYear
    ? `${escapeHtml(alias.short)} ${escapeHtml(year)}`
    : escapeHtml(alias.short);
}

function formatLinks(links = []) {
  if (!Array.isArray(links) || links.length === 0) {
    return "";
  }

  const parts = links
    .filter((item) => item?.label && item?.url)
    .map(
      (item) =>
        `<a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.label)}</a>`
    );

  return parts.join(' <span class="dot">·</span> ');
}

function formatAuthors(authors = []) {
  if (!Array.isArray(authors)) {
    return "";
  }

  const correspondingCount = authors.filter(
    (author) => typeof author === "object" && author?.corresponding
  ).length;

  return authors
    .map((author) => {
      const plainName = getPlainAuthorName(author);
      if (typeof author === "string") {
        const renderedName = escapeHtml(plainName);
        return isMyName(plainName) ? `<span class="author-self">${renderedName}</span>` : renderedName;
      }

      const name = escapeHtml(plainName);
      const formattedName = isMyName(plainName) ? `<span class="author-self">${name}</span>` : name;
      let markers = "";
      if (author?.equalContribution) {
        markers += "<sup>*</sup>";
      }
      if (author?.corresponding && correspondingCount > 1) {
        markers += "<sup>†</sup>";
      }
      return `${formattedName}${markers}`;
    })
    .join(", ");
}

function sortPublications(items) {
  return [...items].sort((a, b) => Number(b.year) - Number(a.year));
}

function renderAbout() {
  const container = document.getElementById("about-content");
  if (!container) {
    return;
  }

  const bioHtml = (ABOUT.bio || [])
    .map((paragraph) => `<p>${renderInlineMarkdown(paragraph)}</p>`)
    .join("");

  const interestsHtml = (ABOUT.researchInterests || [])
    .map((item) => {
      const topic = TOPICS.find((t) => t.label.toLowerCase() === String(item).toLowerCase());
      if (!topic) {
        return `<li>${escapeHtml(item)}</li>`;
      }
      return `<li class="interest-item"><a href="#publications" data-topic="${escapeHtml(topic.key)}">${topicIcon(topic)}<span>${escapeHtml(item)}</span></a></li>`;
    })
    .join("");

  const studentsHtml = (ABOUT.prospectiveStudents || [])
    .map((paragraph) => `<p>${renderInlineMarkdown(paragraph)}</p>`)
    .join("");

  container.innerHTML = `
    <div class="about-block">
      <h3>Brief Bio</h3>
      ${bioHtml}
    </div>
    <div class="about-block">
      <h3>Research Interests</h3>
      <ul class="about-list interest-list">
        ${interestsHtml}
      </ul>
    </div>
    <div class="about-block">
      <h3>For Prospective Students</h3>
      ${studentsHtml}
    </div>
  `;
}

function renderActivities() {
  const container = document.getElementById("activities-content");
  if (!container) {
    return;
  }

  const talksHtml = [...TALKS]
    .sort((a, b) => Number(b.year) - Number(a.year))
    .map((item) => {
      const month = item.month ? `${item.month} ` : "";
      const day = item.day ? `${item.day}, ` : "";
      const date = `${month}${day}${item.year}`;
      return `<li><strong>${escapeHtml(item.title)}</strong><br>${escapeHtml(item.event)}, ${escapeHtml(
        item.location
      )} (${escapeHtml(date)})</li>`;
    })
    .join("");

  const teachingHtml = [...TEACHING]
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.course)}</strong>${
          item.code ? ` (${escapeHtml(item.code)})` : ""
        }, ${escapeHtml(item.institution)}${item.term ? `, ${escapeHtml(item.term)}` : ""} (${escapeHtml(
          item.years
        )})</li>`
    )
    .join("");

  const serviceHtml = [...SERVICE]
    .map((item) => `<li><strong>${escapeHtml(item.role)}:</strong> ${escapeHtml(item.details)}</li>`)
    .join("");

  container.innerHTML = `
    <div class="about-block">
      <h3>Invited Talks</h3>
      <ul class="about-list">${talksHtml}</ul>
    </div>
    <div class="about-block">
      <h3>Teaching</h3>
      <ul class="about-list">${teachingHtml}</ul>
    </div>
    <div class="about-block">
      <h3>Academic Service</h3>
      <ul class="about-list">${serviceHtml}</ul>
    </div>
  `;
}

function bibProtectCaps(title) {
  return title.replace(/\S+/g, (word, offset) => {
    const before = title.slice(0, offset);
    const isFirstWord = before.trim() === "";
    const afterColon = /:\s*$/.test(before);
    if (word.startsWith("{") && word.endsWith("}")) {
      return word;
    }
    const match = word.match(/^(.*?)([.,;:!?]*)$/);
    const core = match[1];
    const punct = match[2];
    if (isFirstWord || afterColon) {
      // BibTeX capitalizes only the first character automatically;
      // protect if there are uppercase letters beyond it (e.g. PANGEA, HarmAug)
      return /[A-Z]/.test(core.slice(1)) ? `{${core}}${punct}` : word;
    }
    if (/[A-Z]/.test(core)) {
      return `{${core}}${punct}`;
    }
    return word;
  });
}

function getBibKey(pub) {
  if (pub.bibkey) {
    return pub.bibkey;
  }
  const firstAuthor = getPlainAuthorName(pub.authors?.[0] || "author")
    .split(/\s+/)
    .slice(-1)[0]
    .toLowerCase();
  const titleTokens = String(pub.title || "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const stopwords = new Set(["a", "an", "the", "of", "for", "on", "in", "with", "to", "and"]);
  const firstContent = titleTokens.find((token) => !stopwords.has(token)) || "paper";
  return `${slugify(firstAuthor)}${pub.year}${slugify(firstContent)}`;
}

function formatBibTeX(pub) {
  const isPreprint = pub.category === "preprint" || pub.category === "old_preprint";
  const type = pub.category === "journal" ? "article" : isPreprint ? "misc" : "inproceedings";
  const key = getBibKey(pub);
  const lines = [`@${type}{${key},`];

  const authors = (pub.authors || []).map(getPlainAuthorName).map(formatAuthorForBib).join(" and ");
  lines.push(`  author = {${authors}},`);
  const bibTitle = pub.titleSentenceCase === true
    ? applySentenceCaseWithBraces(pub.title, true)
    : bibProtectCaps(pub.title);
  lines.push(`  title = {${bibTitle}},`);
  lines.push(`  year = {${pub.year}},`);

  if (type === "article") {
    const alias = VENUE_ALIASES[String(pub.venue || "").toLowerCase()];
    lines.push(`  journal = {${alias?.name || pub.venue}},`);
  } else if (type === "inproceedings") {
    lines.push(`  booktitle = {${getExpandedBooktitle(pub.venue, pub.year)}},`);
  } else {
    lines.push("  archivePrefix = {arXiv},");
    const paperUrl = getPaperUrl(pub);
    const arxivMatch = String(paperUrl).match(/arxiv\.org\/abs\/([^\/?]+)/);
    if (arxivMatch) {
      lines.push(`  eprint = {${arxivMatch[1]}},`);
    }
  }

  if (pub.status === "to_appear") {
    lines.push("  note = {To appear},");
  }

  const paperUrl = getPaperUrl(pub);
  if (paperUrl) {
    lines.push(`  url = {${paperUrl}},`);
  }

  lines.push("}");
  return lines.join("\n");
}

function setupExportActions() {
  const container = document.getElementById("publication-sections");
  if (!container) {
    return;
  }

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const id = button.getAttribute("data-pub-id");
    const action = button.getAttribute("data-action");
    const pub = PUBLICATION_MAP.get(id);
    if (!pub) {
      return;
    }

    if (action === "toggle-bibtex") {
      const block = container.querySelector(`[data-bibtex-block="${CSS.escape(id)}"]`);
      if (!block) {
        return;
      }
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "BibTeX" : "Hide BibTeX";
      block.hidden = expanded;
      return;
    }

    if (action === "copy-bibtex") {
      const block = container.querySelector(`[data-bibtex-block="${CSS.escape(id)}"] code`);
      const text = block?.textContent || "";
      navigator.clipboard.writeText(text).then(() => {
        button.textContent = "Copied!";
        setTimeout(() => { button.textContent = "Copy BibTeX"; }, 2000);
      }).catch(() => {
        button.textContent = "Copy BibTeX";
      });
      return;
    }
  });
}

function validatePublications() {
  const issues = [];
  const seen = new Set();

  PUBLICATIONS.forEach((pub, index) => {
    const id = `${index + 1}: ${pub.title || "Untitled"}`;
    if (!pub.title || !pub.year || !pub.venue || !Array.isArray(pub.authors)) {
      issues.push(`${id} -> missing one of title/year/venue/authors`);
    }
    if (!VALID_CATEGORIES.has(pub.category)) {
      issues.push(`${id} -> invalid category: ${pub.category}`);
    }
    if (!Number.isInteger(pub.year) || pub.year < 1900 || pub.year > 2100) {
      issues.push(`${id} -> suspicious year: ${pub.year}`);
    }

    const correspondingCount = (pub.authors || []).filter(
      (author) => typeof author === "object" && author?.corresponding
    ).length;
    if (correspondingCount === 1) {
      issues.push(`${id} -> only one corresponding author marked (dagger is reserved for co-corresponding)`);
    }

    for (const link of pub.links || []) {
      if (!/^https?:\/\//.test(String(link?.url || ""))) {
        issues.push(`${id} -> invalid URL: ${link?.url || "(empty)"}`);
      }
    }

    if (!Array.isArray(pub.tags) || pub.tags.length === 0) {
      issues.push(`${id} -> missing tags (use "etc" if no topic fits)`);
    }
    for (const tag of pub.tags || []) {
      if (!TOPIC_MAP.has(tag)) {
        issues.push(`${id} -> unknown tag: ${tag}`);
      }
    }

    const key = `${pub.title}__${pub.year}`;
    if (seen.has(key)) {
      issues.push(`${id} -> duplicated title/year`);
    }
    seen.add(key);
  });

  if (issues.length > 0) {
    console.warn(`[Publication Validator] ${issues.length} issue(s) found.`);
    issues.slice(0, 30).forEach((issue) => console.warn(`- ${issue}`));
  } else {
    console.info("[Publication Validator] no issues found.");
  }
}

function setupThemeToggle() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;

  const html = document.documentElement;
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  function isDarkActive() {
    const current = html.getAttribute("data-theme");
    return current === "dark" || (!current && mq.matches);
  }

  function updateButton() {
    const dark = isDarkActive();
    button.textContent = dark ? "☀" : "☾";
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }

  updateButton();

  button.addEventListener("click", () => {
    const next = isDarkActive() ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    updateButton();
  });

  mq.addEventListener("change", updateButton);
}

function setupToTopButton() {
  const button = document.getElementById("to-top-button");
  if (!button) {
    return;
  }

  const updateVisibility = () => {
    const show = window.scrollY > 240;
    button.classList.toggle("visible", show);
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateVisibility();
}

function setupTopicFilter() {
  const filter = document.getElementById("topic-filter");
  const container = document.getElementById("publication-sections");
  const navigation = document.getElementById("publication-nav");
  if (!filter || !container) {
    return;
  }

  const countFor = (key) => PUBLICATIONS.filter((pub) => (pub.tags || []).includes(key)).length;
  filter.innerHTML = TOPICS.filter((topic) => countFor(topic.key) > 0)
    .map(
      (topic) =>
        `<button class="topic-chip" type="button" data-topic="${escapeHtml(topic.key)}" aria-pressed="false" title="${escapeHtml(topic.label)}">${topicIcon(topic)}<span>${escapeHtml(topic.key === "etc" ? "etc" : topic.label)}</span><span class="topic-count">${countFor(topic.key)}</span></button>`
    )
    .join("");

  let active = null;

  const apply = (key) => {
    active = key;
    filter.querySelectorAll(".topic-chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.topic === key));
    });
    filter.classList.toggle("has-active", Boolean(key));

    container.querySelectorAll(".publication-item").forEach((item) => {
      const tags = (item.dataset.tags || "").split(" ");
      item.hidden = Boolean(key) && !tags.includes(key);
    });
    container.querySelectorAll(".publication-year-group").forEach((group) => {
      group.hidden = !group.querySelector(".publication-item:not([hidden])");
    });
    container.querySelectorAll(".publication-group").forEach((group) => {
      const empty = !group.querySelector(".publication-item:not([hidden])");
      group.hidden = empty;
      const navLink = navigation?.querySelector(`a[href="#${group.id}"]`);
      if (navLink) {
        navLink.hidden = empty;
      }
    });
  };

  filter.addEventListener("click", (event) => {
    const chip = event.target.closest(".topic-chip");
    if (!chip) {
      return;
    }
    apply(active === chip.dataset.topic ? null : chip.dataset.topic);
  });

  document.getElementById("about-content")?.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-topic]");
    if (link) {
      apply(link.dataset.topic);
    }
  });
}

function setupSiteNav() {
  const nav = document.getElementById("site-nav");
  if (!nav) {
    return;
  }

  const header = document.querySelector(".site-header");
  if (header && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      nav.classList.toggle("stuck", !entry.isIntersecting);
    }).observe(header);
  }

  const links = [...nav.querySelectorAll('a[href^="#"]:not(.site-nav-name)')];
  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  const updateActive = () => {
    const offset = nav.offsetHeight + 24;
    let current = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top - offset <= 0) {
        current = section;
      }
    }
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && sections.length) {
      current = sections[sections.length - 1];
    }
    links.forEach((link) => {
      const active = current && link.getAttribute("href") === `#${current.id}`;
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          updateActive();
          ticking = false;
        });
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateActive);
  updateActive();
}

function renderPublications() {
  const container = document.getElementById("publication-sections");
  const navigation = document.getElementById("publication-nav");
  const legend = document.getElementById("author-legend");
  const counts = document.getElementById("publication-counts");
  if (!container) {
    return;
  }

  const categoryCounts = Object.fromEntries(
    CATEGORY_ORDER.map((category) => [
      category.key,
      PUBLICATIONS.filter((pub) => pub.category === category.key).length,
    ])
  );
  const categories = CATEGORY_ORDER.filter(({ key }) => categoryCounts[key] > 0);

  if (navigation) {
    navigation.innerHTML = categories.map(({ key, title }) =>
      `<a href="#publications-${key}">${escapeHtml(title)}</a>`
    ).join("");
  }

  if (counts) {
    counts.textContent = [
      `${PUBLICATIONS.length} publications`,
      `${categoryCounts.conference} conferences`,
      `${categoryCounts.journal} journals`,
      `${categoryCounts.workshop} workshops`,
      `${categoryCounts.preprint + categoryCounts.old_preprint} preprints`,
    ].join(" · ");
  }

  if (legend) {
    legend.innerHTML = "Legend: <sup>*</sup> equal contribution, <sup>†</sup> co-corresponding authors";
  }

  const sections = categories.map((category) => {
    const grouped = PUBLICATIONS.filter((pub) => pub.category === category.key);
    const sorted = sortPublications(grouped);

    const years = [...new Set(sorted.map((pub) => pub.year))];
    const yearGroups = years
      .map((year) => {
        const items = sorted
          .filter((pub) => pub.year === year)
          .map((pub) => {
            const authors = formatAuthors(pub.authors);
            const links = formatLinks(pub.links);
            const title = formatTitle(pub);
            const titleHtml = title;
            const statusPrefix =
              pub.status === "to_appear" ? '<span class="pub-status">To appear in</span> ' : "";
            const pubId = getPublicationId(pub);
            const bibtexBlock = escapeHtml(formatBibTeX(pub));
            const exportButtons = `<button class="action-link" type="button" data-action="toggle-bibtex" data-pub-id="${escapeHtml(pubId)}" aria-expanded="false">BibTeX</button>`;
            const tags = (pub.tags || []).filter((key) => key !== "etc" && TOPIC_MAP.has(key));
            const tagsHtml = tags.length
              ? `<span class="pub-tags">${tags
                  .map((key) => {
                    const topic = TOPIC_MAP.get(key);
                    return `<span class="pub-tag" title="${escapeHtml(topic.label)}">${topicIcon(topic)}${escapeHtml(topic.short)}</span>`;
                  })
                  .join("")}</span>`
              : "";
            const metadata = [
              `<span class="pub-venue">${statusPrefix}${formatVenue(pub.venue, pub.year)}</span>`,
              pub.note ? `<span class="pub-label">${escapeHtml(pub.note)}</span>` : "",
              pub.isNew ? '<span class="pub-label pub-label-new">new</span>' : "",
              tagsHtml,
              links,
              exportButtons,
            ]
              .filter(Boolean)
              .join(' <span class="dot">·</span> ');

            return `
              <li class="publication-item" data-tags="${escapeHtml((pub.tags || []).join(" "))}">
                <div class="pub-title">${titleHtml}</div>
                <div class="pub-authors">${authors}</div>
                <div class="pub-meta">${metadata}</div>
                <div class="bibtex-wrapper" data-bibtex-block="${escapeHtml(pubId)}" hidden>
                  <button class="action-link bibtex-copy-btn" type="button" data-action="copy-bibtex" data-pub-id="${escapeHtml(pubId)}">Copy</button>
                  <pre class="bibtex-block"><code>${bibtexBlock}</code></pre>
                </div>
              </li>
            `;
          })
          .join("");

        return `
          <section class="publication-year-group">
            <h4 class="publication-year">${escapeHtml(year)}</h4>
            <ul class="publication-list">
              ${items}
            </ul>
          </section>
        `;
      })
      .join("");

    return `
      <section class="publication-group" id="publications-${category.key}">
        <h3>${escapeHtml(category.title)}</h3>
        <div class="publication-year-groups">${yearGroups}</div>
      </section>
    `;
  });

  container.innerHTML = sections.join("");
}

renderAbout();
renderPublications();
renderActivities();
setupExportActions();
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  validatePublications();
}
setupThemeToggle();
setupToTopButton();
setupSiteNav();
setupTopicFilter();
