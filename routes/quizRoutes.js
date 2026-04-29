const express = require('express');
const router = express.Router();
const { pgPool } = require('../db');
const { createTable } = require('../models/QuizQuestionPostgres');

router.post('/', async (req, res, next) => {
  try {
    const q = req.body;

    await createTable();
    const result = await pgPool.query(
      `INSERT INTO quiz_questions (question_text, option_a, option_b, option_c, option_d, correct_answer)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [q.questionText, q.optionA, q.optionB, q.optionC, q.optionD, q.correctAnswer]
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    await createTable();
    const result = await pgPool.query('SELECT * FROM quiz_questions');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const result = await pgPool.query('SELECT * FROM quiz_questions WHERE id=$1', [id]);
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const q = req.body;

    const result = await pgPool.query(
      `UPDATE quiz_questions SET question_text=$1, option_a=$2, option_b=$3, option_c=$4, option_d=$5, correct_answer=$6
       WHERE id=$7 RETURNING *`,
      [q.questionText, q.optionA, q.optionB, q.optionC, q.optionD, q.correctAnswer, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    await pgPool.query('DELETE FROM quiz_questions WHERE id=$1', [id]);
    res.json({ deleted: true });
  } catch (error) {
    next(error);
  }
});

module.exports = router;