const assert = require("node:assert/strict");
const test = require("node:test");
const { PortfolioEntry, PortfolioCatalog, loadPortfolio } = require("./portfolio.js");

const publication = {
  id: "sample-publication",
  type: "publication",
  title: "Sample publication",
  venue: "Example conference",
  status: "Accepted",
  description: "Publication used in tests.",
};

const experience = {
  id: "sample-experience",
  type: "experience",
  title: "Sample experience",
  organization: "Example lab",
  institution: "Example university",
  startMonth: "2026-04",
  endMonth: null,
  details: ["Experience used in tests."],
};

test("a record is added to its own section in input order", () => {
  const catalog = new PortfolioCatalog();
  catalog.add(publication);
  catalog.add(experience);
  catalog.add({ ...publication, id: "second-publication" });

  assert.deepEqual(catalog.list("publication").map(entry => entry.data.id), [
    "sample-publication", "second-publication",
  ]);
  assert.deepEqual(catalog.list("experience").map(entry => entry.data.id), ["sample-experience"]);
});

test("a duplicate across sections is rejected without replacing the existing entry", () => {
  const catalog = new PortfolioCatalog();
  catalog.add(publication);

  assert.throws(() => catalog.add({ ...experience, id: publication.id }), /Duplicate portfolio entry id/);
  assert.deepEqual(catalog.list("publication").map(entry => entry.data), [publication]);
  assert.deepEqual(catalog.list("experience"), []);
});

test("invalid fields are rejected without changing the catalog", () => {
  const catalog = new PortfolioCatalog();
  catalog.add(experience);
  const original = catalog.list("experience");

  assert.throws(() => catalog.add({ ...experience, id: "bad-period", endMonth: "2026-03" }), /earlier/);
  assert.throws(() => catalog.add({ ...experience, id: "bad-month", endMonth: "2026-13" }), /valid YYYY-MM/);
  assert.throws(() => catalog.add({ ...publication, title: " " }), /title must be non-empty/);
  assert.deepEqual(catalog.list("experience"), original);
  assert.deepEqual(catalog.list("publication"), []);
});

test("an experience can be ongoing or start and end in the same month", () => {
  assert.equal(new PortfolioEntry(experience).data.endMonth, null);
  assert.equal(new PortfolioEntry({ ...experience, endMonth: "2026-04" }).data.endMonth, "2026-04");
});

test("source and returned values cannot modify the stored details and catalog order", () => {
  const catalog = new PortfolioCatalog();
  const source = { ...experience, details: [...experience.details] };
  catalog.add(source);
  source.details.push("Changed after registration.");

  const results = catalog.list("experience");
  assert.throws(() => results[0].data.details.push("Changed from the result."), TypeError);
  results.pop();
  assert.deepEqual(catalog.list("experience")[0].data.details, experience.details);
});

test("page loading reports invalid entries and still loads valid entries after them", () => {
  const errors = [];
  const catalog = loadPortfolio([
    publication,
    { ...publication, title: "Duplicate" },
    { ...experience, endMonth: "2026-03" },
    experience,
  ], error => errors.push(error.message));

  assert.equal(errors.length, 2);
  assert.match(errors[0], /Duplicate portfolio entry id/);
  assert.match(errors[1], /cannot be earlier/);
  assert.equal(catalog.list("publication")[0].data.title, publication.title);
  assert.equal(catalog.list("experience")[0].data.title, experience.title);
});
