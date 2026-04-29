describe("Quiz Question API - Direct Endpoint Testing", () => {

  it("apiGet_whenCalledDirectly_returnsQuestionsList", () => {
    cy.request("GET", "/api/quiz").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.be.an("array");
    });
  });

  it("apiPost_whenValidDataSent_createsNewQuestion", () => {
    cy.request({
      method: "POST",
      url: "/api/quiz",
      body: {
        questionText: "API Test Question",
        optionA: "Option A",
        optionB: "Option B",
        optionC: "Option C",
        optionD: "Option D",
        correctAnswer: "B"
      }
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property("question_text", "API Test Question");
      expect(response.body).to.have.property("correct_answer", "B");
    });
  });

  it("apiGetById_whenValidIdProvided_returnsSingleQuestion", () => {
    cy.request("POST", "/api/quiz", {
      questionText: "Retrieve Me",
      optionA: "A",
      optionB: "B",
      optionC: "C",
      optionD: "D",
      correctAnswer: "A"
    }).then((createResponse) => {
      const questionId = createResponse.body.id;
      
      cy.request("GET", `/api/quiz/${questionId}`).then((getResponse) => {
        expect(getResponse.status).to.eq(200);
        expect(getResponse.body).to.have.property("question_text", "Retrieve Me");
      });
    });
  });

  it("apiPut_whenValidUpdateSent_updatesQuestion", () => {
    cy.request("POST", "/api/quiz", {
      questionText: "Before Update",
      optionA: "A",
      optionB: "B",
      optionC: "C",
      optionD: "D",
      correctAnswer: "A"
    }).then((createResponse) => {
      const questionId = createResponse.body.id;
      
      cy.request("PUT", `/api/quiz/${questionId}`, {
        questionText: "After Update",
        optionA: "A",
        optionB: "B",
        optionC: "C",
        optionD: "D",
        correctAnswer: "C"
      }).then((updateResponse) => {
        expect(updateResponse.status).to.eq(200);
        expect(updateResponse.body).to.have.property("question_text", "After Update");
        expect(updateResponse.body).to.have.property("correct_answer", "C");
      });
    });
  });

  it("apiDelete_whenValidIdProvided_deletesQuestion", () => {
    cy.request("POST", "/api/quiz", {
      questionText: "Delete Me",
      optionA: "A",
      optionB: "B",
      optionC: "C",
      optionD: "D",
      correctAnswer: "D"
    }).then((createResponse) => {
      const questionId = createResponse.body.id;
      
      cy.request("DELETE", `/api/quiz/${questionId}`).then((deleteResponse) => {
        expect(deleteResponse.status).to.eq(200);
        expect(deleteResponse.body).to.have.property("deleted", true);
      });
    });
  });

});