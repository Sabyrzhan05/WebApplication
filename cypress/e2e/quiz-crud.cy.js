describe("Quiz Question Management - CRUD Operations", () => {

  beforeEach(() => {
    cy.visit("/");
  });

  it("pageLoad_whenApplicationOpens_displaysCorrectHeadings", () => {
    cy.contains("h1", "Quiz Question in an LMS").should("be.visible");
    cy.contains("h2", "Create Question").should("be.visible");
    cy.contains("h2", "All Questions").should("be.visible");
  });

  it("createQuestion_whenValidDataProvided_addsQuestionToList", () => {
    cy.intercept("POST", "/api/quiz").as("createQuestion");

    cy.get("#c_questionText").type("What is Cypress?");
    cy.get("#c_optionA").type("A testing tool");
    cy.get("#c_optionB").type("Database");
    cy.get("#c_optionC").type("Language");
    cy.get("#c_optionD").type("OS");
    cy.get("#c_correctAnswer").type("A");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");

    cy.contains("What is Cypress?").should("be.visible");
    cy.get("#questions").should("contain", "What is Cypress?");
  });

  it("createQuestion_whenEmptyFieldsSubmitted_showsValidationError", () => {
    cy.get("#createForm button").click();
    cy.get("#c_questionText:invalid").should("exist");
  });

  it("readQuestions_whenMultipleQuestionsCreated_displaysAllInList", () => {
  const list = ["Q1", "Q2", "Q3"];

  cy.intercept("POST", "/api/quiz").as("create");

  list.forEach((q) => {
    cy.get("#c_questionText").clear().type(q);
    cy.get("#c_optionA").clear().type("A");
    cy.get("#c_optionB").clear().type("B");
    cy.get("#c_optionC").clear().type("C");
    cy.get("#c_optionD").clear().type("D");
    cy.get("#c_correctAnswer").clear().type("A");
    cy.get("#createForm button").click();

    cy.wait("@create");
    cy.wait(500);
  });

  cy.get("#questions .question").should("have.length.at.least", 3);
  cy.get("#questions")
    .should("contain", "Q1")
    .and("contain", "Q2")
    .and("contain", "Q3");
});

  it("updateQuestion_whenEditButtonClicked_opensModalAndSavesChanges", () => {
    cy.intercept("POST", "/api/quiz").as("createQuestion");
    cy.intercept("PUT", "/api/quiz/*").as("updateQuestion");

    cy.get("#c_questionText").type("Original Question");
    cy.get("#c_optionA").type("A");
    cy.get("#c_optionB").type("B");
    cy.get("#c_optionC").type("C");
    cy.get("#c_optionD").type("D");
    cy.get("#c_correctAnswer").type("A");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");

    cy.contains("Original Question")
      .parents(".question")
      .within(() => { cy.contains("Edit").click(); });

    cy.get("#editModal").should("be.visible");
    cy.get("#e_questionText").clear().type("Updated Question");
    cy.contains("#editModal button", "Save").click();

    cy.wait("@updateQuestion");
    cy.contains("Updated Question").should("be.visible");
  });

  it("updateQuestion_whenCancelClicked_discardsChanges", () => {
    cy.intercept("POST", "/api/quiz").as("createQuestion");

    cy.get("#c_questionText").type("Cancel Question");
    cy.get("#c_optionA").type("A");
    cy.get("#c_optionB").type("B");
    cy.get("#c_optionC").type("C");
    cy.get("#c_optionD").type("D");
    cy.get("#c_correctAnswer").type("B");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");

    cy.contains("Cancel Question")
      .parents(".question")
      .within(() => { cy.contains("Edit").click(); });

    cy.get("#e_questionText").clear().type("SHOULD NOT SAVE");
    cy.contains("#editModal button", "Cancel").click();

    cy.get("#questions")
      .should("contain", "Cancel Question")
      .and("not.contain", "SHOULD NOT SAVE");
  });

  it("deleteQuestion_whenDeleteButtonClicked_removesQuestionFromList", () => {
    const questionText = `Delete Me ${Cypress._.random(10000, 99999)}`;

    cy.intercept("POST", "/api/quiz").as("createQuestion");
    cy.intercept({ method: "DELETE", url: "/api/quiz/*" }).as("deleteQuestion");

    cy.get("#c_questionText").type(questionText);
    cy.get("#c_optionA").type("A");
    cy.get("#c_optionB").type("B");
    cy.get("#c_optionC").type("C");
    cy.get("#c_optionD").type("D");
    cy.get("#c_correctAnswer").type("D");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");
    cy.contains(questionText).should("exist");

    cy.on("window:confirm", () => true);

    cy.contains(questionText)
      .parents(".question")
      .within(() => { cy.contains("button", "Delete").click(); });

    cy.wait("@deleteQuestion", { timeout: 10000 });
    cy.contains(questionText).should("not.exist");
  });

  it("modal_whenCloseButtonClicked_closesModal", () => {
    cy.intercept("POST", "/api/quiz").as("createQuestion");

    cy.get("#c_questionText").type("Modal Test");
    cy.get("#c_optionA").type("A");
    cy.get("#c_optionB").type("B");
    cy.get("#c_optionC").type("C");
    cy.get("#c_optionD").type("D");
    cy.get("#c_correctAnswer").type("A");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");

    cy.contains("Modal Test")
      .parents(".question")
      .within(() => { cy.contains("Edit").click(); });

    cy.get("#editModal").should("be.visible");
    cy.get(".close-btn").click();
    cy.get("#editModal").should("not.be.visible");
  });

  it("crudCycle_whenAllOperationsPerformed_worksCorrectly", () => {
    const originalText = `CRUD Question ${Cypress._.random(10000, 99999)}`;
    const updatedText = `${originalText} Updated`;

    cy.intercept("POST", "/api/quiz").as("createQuestion");
    cy.intercept("PUT", "/api/quiz/*").as("updateQuestion");
    cy.intercept({ method: "DELETE", url: "/api/quiz/*" }).as("deleteQuestion");

    cy.get("#c_questionText").type(originalText);
    cy.get("#c_optionA").type("Create");
    cy.get("#c_optionB").type("Read");
    cy.get("#c_optionC").type("Update");
    cy.get("#c_optionD").type("Delete");
    cy.get("#c_correctAnswer").type("A");
    cy.get("#createForm button").click();

    cy.wait("@createQuestion");
    cy.contains(originalText).should("exist");

    cy.contains(originalText)
      .parents(".question")
      .within(() => { cy.contains("Edit").click(); });

    cy.get("#e_questionText").clear().type(updatedText);
    cy.contains("#editModal button", "Save").click();

    cy.wait("@updateQuestion");
    cy.contains(updatedText).should("be.visible");

    cy.on("window:confirm", () => true);

    cy.contains(updatedText)
      .parents(".question")
      .within(() => { cy.contains("button", "Delete").click(); });

    cy.wait("@deleteQuestion", { timeout: 10000 });
    cy.contains(updatedText).should("not.exist");
  });

});