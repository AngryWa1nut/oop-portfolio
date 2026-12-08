(() => {
  const entryTypes = ["publication", "experience"];

  function requiredText(value, field) {
    if (typeof value !== "string" || !value.trim()) {
      throw new TypeError(`${field} must be non-empty text.`);
    }
    return value.trim();
  }

  function requiredMonth(value, field) {
    const month = requiredText(value, field);
    if (!/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new RangeError(`${field} must be a valid YYYY-MM month.`);
    }
    return month;
  }

  class PortfolioEntry {
    #data;

    constructor(record) {
      if (!record || typeof record !== "object" || Array.isArray(record)) {
        throw new TypeError("A portfolio entry must be an object.");
      }
      const id = requiredText(record.id, "id");
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
        throw new TypeError("id must use lowercase letters, digits, or hyphens.");
      }

      const { type } = record;
      if (!entryTypes.includes(type)) {
        throw new TypeError(`Unknown portfolio entry type: ${type}.`);
      }

      const title = requiredText(record.title, "title");
      const fields = type === "publication"
        ? this.#publicationFields(record)
        : this.#experienceFields(record);
      this.#data = Object.freeze({ id, type, title, ...fields });
    }

    get data() {
      return this.#data;
    }

    #publicationFields(record) {
      return {
        venue: requiredText(record.venue, "venue"),
        status: requiredText(record.status, "status"),
        description: requiredText(record.description, "description"),
      };
    }

    #experienceFields(record) {
      const startMonth = requiredMonth(record.startMonth, "startMonth");
      const endMonth = record.endMonth == null ? null : requiredMonth(record.endMonth, "endMonth");
      if (endMonth !== null && endMonth < startMonth) {
        throw new RangeError("endMonth cannot be earlier than startMonth.");
      }

      const { details = [], supervisor } = record;
      if (!Array.isArray(details)) {
        throw new TypeError("details must be an array of text values.");
      }

      return {
        organization: requiredText(record.organization, "organization"),
        institution: requiredText(record.institution, "institution"),
        startMonth,
        endMonth,
        supervisor: supervisor == null ? null : requiredText(supervisor, "supervisor"),
        details: Object.freeze(Array.from(details, detail => requiredText(detail, "detail"))),
      };
    }
  }

  class PortfolioCatalog {
    #entries = new Map();

    add(record) {
      const entry = new PortfolioEntry(record);
      const { id } = entry.data;
      if (this.#entries.has(id)) {
        throw new Error(`Duplicate portfolio entry id: ${id}.`);
      }
      this.#entries.set(id, entry);
    }

    list(type) {
      return [...this.#entries.values()].filter(entry => entry.data.type === type);
    }
  }

  function loadPortfolio(records, onInvalidEntry) {
    const catalog = new PortfolioCatalog();
    for (const record of records) {
      try {
        catalog.add(record);
      } catch (error) {
        onInvalidEntry(error);
      }
    }
    return catalog;
  }

  const monthFormat = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  function formatMonth(month) {
    return monthFormat.format(new Date(`${month}-01T00:00:00Z`));
  }

  function renderExperience(document, card, data) {
    const end = data.endMonth === null ? "Present" : formatMonth(data.endMonth);
    card.querySelector(".entry-date").textContent = `${formatMonth(data.startMonth)} — ${end}`;
    card.querySelector(".entry-organization").textContent = data.organization;
    card.querySelector(".entry-institution").textContent = data.institution;

    const details = card.querySelector(".experience-details");
    const supervisor = details.querySelector(".entry-supervisor");
    if (data.supervisor === null) {
      supervisor.remove();
    } else {
      supervisor.querySelector("strong").textContent = data.supervisor;
    }
    for (const text of data.details) {
      const detail = document.createElement("li");
      detail.textContent = text;
      details.append(detail);
    }
    details.hidden = details.childElementCount === 0;
  }

  function renderPortfolio(document, catalog) {
    for (const type of entryTypes) {
      const list = document.getElementById(`portfolio-${type}-list`);
      const template = document.getElementById(`portfolio-${type}-template`);
      const cards = document.createDocumentFragment();

      for (const { data } of catalog.list(type)) {
        const card = template.content.cloneNode(true);
        const title = card.querySelector("h3");
        title.id = `${data.id}-title`;
        title.textContent = data.title;
        card.firstElementChild.setAttribute("aria-labelledby", title.id);

        if (type === "publication") {
          card.querySelector(".venue").textContent = data.venue;
          card.querySelector(".acceptance").textContent = data.status;
          card.querySelector("p").textContent = data.description;
        } else {
          renderExperience(document, card, data);
        }
        cards.append(card);
      }

      list.replaceChildren(cards);
    }
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { PortfolioEntry, PortfolioCatalog, loadPortfolio };
  } else {
    const catalog = loadPortfolio(portfolioEntries, error => console.warn(error.message));
    renderPortfolio(document, catalog);
  }
})();
