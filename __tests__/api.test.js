const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const quizRoutes = require('../routes/quizRoutes');

jest.mock('../db', () => ({
  pgPool: {
    query: jest.fn()
  },
  connectDB: jest.fn()
}));

const { pgPool } = require('../db');
const app = express();
app.use(bodyParser.json());
app.use('/api/quiz', quizRoutes);
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

describe('Quiz Question API Tests', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Create a new quiz question
  describe('POST /api/quiz', () => {
    it('should create a new quiz question successfully', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'What is Node.js?',
        option_a: 'A database',
        option_b: 'A runtime environment',
        option_c: 'A framework',
        option_d: 'An OS',
        correct_answer: 'B'
      };

      pgPool.query
        .mockResolvedValueOnce({ rows: [] }) 
        .mockResolvedValueOnce({ rows: [mockQuestion] }); 

      const response = await request(app)
        .post('/api/quiz')
        .send({
          questionText: 'What is Node.js?',
          optionA: 'A database',
          optionB: 'A runtime environment',
          optionC: 'A framework',
          optionD: 'An OS',
          correctAnswer: 'B'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body.question_text).toBe('What is Node.js?');
      expect(response.body.correct_answer).toBe('B');
    });

    it('should handle missing fields in request body', async () => {
      pgPool.query
        .mockResolvedValueOnce({ rows: [] }) 
        .mockRejectedValueOnce(new Error('null value in column violates not-null constraint')); 

      const response = await request(app)
        .post('/api/quiz')
        .send({
          questionText: 'Incomplete question'
        });

      expect(response.status).toBe(500); 
    });
  });

  //  Get all quiz questions
  describe('GET /api/quiz', () => {
    it('should return all quiz questions', async () => {
      const mockQuestions = [
        {
          id: 1,
          question_text: 'Question 1',
          option_a: 'A1',
          option_b: 'B1',
          option_c: 'C1',
          option_d: 'D1',
          correct_answer: 'A'
        },
        {
          id: 2,
          question_text: 'Question 2',
          option_a: 'A2',
          option_b: 'B2',
          option_c: 'C2',
          option_d: 'D2',
          correct_answer: 'B'
        }
      ];

      pgPool.query
        .mockResolvedValueOnce({ rows: [] }) 
        .mockResolvedValueOnce({ rows: mockQuestions }); 

      const response = await request(app).get('/api/quiz');

      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(2);
      expect(response.body[0].question_text).toBe('Question 1');
    });

    it('should return empty array when no questions exist', async () => {
      pgPool.query
        .mockResolvedValueOnce({ rows: [] }) 
        .mockResolvedValueOnce({ rows: [] }); 

      const response = await request(app).get('/api/quiz');

      expect(response.status).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(0);
    });
  });

  // Get a specific quiz question
  describe('GET /api/quiz/:id', () => {
    it('should return a specific quiz question by id', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'What is Express?',
        option_a: 'A train',
        option_b: 'A web framework',
        option_c: 'A database',
        option_d: 'An editor',
        correct_answer: 'B'
      };

      pgPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });

      const response = await request(app).get('/api/quiz/1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(1);
      expect(response.body.question_text).toBe('What is Express?');
    });

    it('should handle non-existent id gracefully', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).get('/api/quiz/999');

      expect(response.status).toBe(200);
      expect([undefined, '', null]).toContain(response.body);
    });
  });

  //  Update a quiz question
  describe('PUT /api/quiz/:id', () => {
    it('should update an existing quiz question', async () => {
      const updatedQuestion = {
        id: 1,
        question_text: 'Updated question?',
        option_a: 'New A',
        option_b: 'New B',
        option_c: 'New C',
        option_d: 'New D',
        correct_answer: 'C'
      };

      pgPool.query.mockResolvedValueOnce({ rows: [updatedQuestion] });

      const response = await request(app)
        .put('/api/quiz/1')
        .send({
          questionText: 'Updated question?',
          optionA: 'New A',
          optionB: 'New B',
          optionC: 'New C',
          optionD: 'New D',
          correctAnswer: 'C'
        });

      expect(response.status).toBe(200);
      expect(response.body.question_text).toBe('Updated question?');
      expect(response.body.correct_answer).toBe('C');
    });

    it('should handle update for non-existent question', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app)
        .put('/api/quiz/999')
        .send({
          questionText: 'Non-existent',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });

      expect(response.status).toBe(200);
    });
  });

  // Delete a quiz question
  describe('DELETE /api/quiz/:id', () => {
    it('should delete a quiz question successfully', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).delete('/api/quiz/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ deleted: true });
    });

    it('should handle deletion of non-existent question', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).delete('/api/quiz/999');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ deleted: true });
    });
  });

  // Validate correct answer format
  describe('Correct Answer Validation', () => {
    it('should accept valid correct answer (A, B, C, D)', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'Test?',
        option_a: 'A',
        option_b: 'B',
        option_c: 'C',
        option_d: 'D',
        correct_answer: 'A'
      };

      pgPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockQuestion] });

      const response = await request(app)
        .post('/api/quiz')
        .send({
          questionText: 'Test?',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });

      expect(response.status).toBe(200);
      expect(['A', 'B', 'C', 'D']).toContain(response.body.correct_answer);
    });
  });
  //Database error handling
  describe('Database Error Handling', () => {
    it('should handle database connection errors', async () => {
      pgPool.query.mockRejectedValueOnce(new Error('Database connection failed'));

      const response = await request(app).get('/api/quiz');

      expect(response.status).toBe(500);
    });
  });
  // Content-Type validation
  describe('Content-Type Headers', () => {
    it('should accept JSON content type', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'Test',
        option_a: 'A',
        option_b: 'B',
        option_c: 'C',
        option_d: 'D',
        correct_answer: 'A'
      };

      pgPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockQuestion] });

      const response = await request(app)
        .post('/api/quiz')
        .set('Content-Type', 'application/json')
        .send({
          questionText: 'Test',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });

      expect(response.status).toBe(200);
    });
  });

  //  Multiple operations in sequence
  describe('Sequential Operations', () => {
    it('should handle create, read, update, delete sequence', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'Sequential test',
        option_a: 'A',
        option_b: 'B',
        option_c: 'C',
        option_d: 'D',
        correct_answer: 'A'
      };

      pgPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockQuestion] });

      await request(app)
        .post('/api/quiz')
        .send({
          questionText: 'Sequential test',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });

      pgPool.query.mockResolvedValueOnce({ rows: [mockQuestion] });
      const getResponse = await request(app).get('/api/quiz/1');
      expect(getResponse.status).toBe(200);

      pgPool.query.mockResolvedValueOnce({ 
        rows: [{ ...mockQuestion, question_text: 'Updated' }] 
      });
      
      const updateResponse = await request(app)
        .put('/api/quiz/1')
        .send({
          questionText: 'Updated',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });
      expect(updateResponse.status).toBe(200);

      pgPool.query.mockResolvedValueOnce({ rows: [] });
      const deleteResponse = await request(app).delete('/api/quiz/1');
      expect(deleteResponse.status).toBe(200);
    });
  });

  // Large dataset handling
  describe('Large Dataset', () => {
    it('should handle multiple quiz questions efficiently', async () => {
      const mockQuestions = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        question_text: `Question ${i + 1}`,
        option_a: 'A',
        option_b: 'B',
        option_c: 'C',
        option_d: 'D',
        correct_answer: 'A'
      }));

      pgPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: mockQuestions });

      const response = await request(app).get('/api/quiz');

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(50);
    });
  });

  // Boundary testing for IDs
  describe('Boundary Testing', () => {
    it('should handle ID = 0', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).get('/api/quiz/0');

      expect(response.status).toBe(200);
    });

    it('should handle very large ID', async () => {
      pgPool.query.mockResolvedValueOnce({ rows: [] });

      const response = await request(app).get('/api/quiz/999999999');

      expect(response.status).toBe(200);
    });
  });

  describe('Special Characters Handling', () => {
    it('should handle special characters in question text', async () => {
      const mockQuestion = {
        id: 1,
        question_text: 'What is "Node.js" & Express?',
        option_a: 'A',
        option_b: 'B',
        option_c: 'C',
        option_d: 'D',
        correct_answer: 'A'
      };

      pgPool.query
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({ rows: [mockQuestion] });

      const response = await request(app)
        .post('/api/quiz')
        .send({
          questionText: 'What is "Node.js" & Express?',
          optionA: 'A',
          optionB: 'B',
          optionC: 'C',
          optionD: 'D',
          correctAnswer: 'A'
        });

      expect(response.status).toBe(200);
      expect(response.body.question_text).toContain('"Node.js"');
    });
  });
});