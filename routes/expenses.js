const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Expense = require('../models/Expense');
const authenticateToken = require('../middleware/authMiddleware');

// Require authentication for all expense routes
router.use(authenticateToken);

// Validate expense information
function validateExpense(body) {

    const { name, amount, category, date } = body;
    const description = body.description ?? '';

    const validCategories = [
        'Food',
        'Transportation',
        'School Supplies',
        'Entertainment',
        'Other'
    ];

    if (
        typeof name !== 'string' ||
        !name.trim() ||
        name.trim().length > 100 ||
        !['number', 'string'].includes(typeof amount) ||
        !/^\d+(\.\d{1,2})?$/.test(String(amount)) ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0 ||
        !validCategories.includes(category) ||
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(new Date(date).getTime()) ||
        new Date(date).toISOString().slice(0, 10) !== date ||
        typeof description !== 'string' ||
        description.length > 500
    ) {
        return null;
    }

    return {
        name: name.trim(),
        amount: Number(amount),
        category,
        date: new Date(date),
        description: description.trim()
    };
}

// GET - Retrieve all expenses belonging to the user
router.get('/', async (req, res) => {
    try {

        const expenses = await Expense.find({
            user: req.user.id
        }).sort({ date: -1 });

        res.status(200).json(expenses);

    } catch (error) {
        res.status(500).json({
            message: 'Unable to retrieve expenses.'
        });
    }
});

// GET - Retrieve a single expense
router.get('/:id', async (req, res) => {
    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid expense ID.'
            });
        }

        const expense = await Expense.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found.'
            });
        }

        res.status(200).json(expense);

    } catch (error) {
        res.status(500).json({
            message: 'Unable to retrieve expense.'
        });
    }
});

// POST - Create an expense
router.post('/', async (req, res) => {
    try {

        const data = validateExpense(req.body || {});

        if (!data) {
            return res.status(400).json({
                message: 'Invalid expense information.'
            });
        }

        const expense = new Expense({
            ...data,
            user: req.user.id
        });

        await expense.save();

        res.status(201).json({
            message: 'Expense added successfully!',
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to create expense.'
        });
    }
});

// PUT - Update an expense
router.put('/:id', async (req, res) => {
    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid expense ID.'
            });
        }

        const data = validateExpense(req.body || {});

        if (!data) {
            return res.status(400).json({
                message: 'Invalid expense information.'
            });
        }

        const expense = await Expense.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            data,
            {
                new: true,
                runValidators: true
            }
        );

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found.'
            });
        }

        res.status(200).json({
            message: 'Expense updated successfully!',
            expense
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to update expense.'
        });
    }
});

// DELETE - Delete an expense
router.delete('/:id', async (req, res) => {
    try {

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid expense ID.'
            });
        }

        const expense = await Expense.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found.'
            });
        }

        res.status(200).json({
            message: 'Expense deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete expense.'
        });
    }
});

module.exports = router;