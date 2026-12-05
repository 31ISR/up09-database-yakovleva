const express = require('express')

const db = require('../db')
const router = express.Router()

router.get('/', (req, res)=> {
    const tasks = db
    .prepare('SELECT * FROM tasks ORDER BY id')
    .all()
    res.json(tasks)
})

router.post('/', (req, res) => {
    const title = String(req.body?.title ?? '').trim()
    if (!title) return res.status(400).json({ error: 'title обязателен' })
        
    const project_id = Number(req.body.project_id)
    if (!Number.isInteger(project_id) || project_id <= 0) {
        return res.status(400).json({ error: 'id должен быть положительным' })
    }

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(project_id)
    if (!project) return res.status(404).json({error: 'Проект не найден'})

    const result = db.prepare('INSERT INTO tasks (title, project_id) VALUES (?, ?)').run(title, project_id)
    const tasks = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json(tasks)
})

router.get('/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'id должен быть положительным' })
    }

    const tasks = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id)
    if (!tasks) return res.status(404).json({ error: 'Проект не найден' })
    res.json(tasks)
})

router.delete('/:id', (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'id должен быть положительным' })
    }

    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
    if (result.changes === 0) return res.status(404).json({ error: 'Проект не найден' })
    res.status(204).end()
})

module.exports = router