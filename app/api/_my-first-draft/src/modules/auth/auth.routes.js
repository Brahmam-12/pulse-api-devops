const router = require('express').Router()
const jwt = require('jsonwebtoken')
const db = require('../../db') // your pg pool

router.post('/login', async (req, res) => {
  const { username, password } = req.body 
  let user = { username } // Mock user for demonstration
    if (username === 'admin' && password === 'password') {
        try{
            const query = `select * from users where email = '${username}' and password_hash = '${password}' returning *` //return row
            const results = await db.query(query) // Execute the query (replace with actual database operation)
            if (results.rows.length > 0) {
                user = results.rows[0] //here we have teh role of the user also
            }
        }catch (error) {
            return res.status(500).json({ error: 'Error querying user' })
        }
        const token = jwt.sign(user, 'your_jwt_secret', { expiresIn: '1h' })
        res.json({ token })
    } else {
    res.status(401).json({ error: 'Invalid credentials' })
    }
})


router.post('/signup', async (req, res) => {
  const { username, password } = req.body
    // In a real application, you would save the user to a database and hash the password
    if (username && password) {
        try {
            const query = `insert into users (id, email (unique), password_hash, role, created_at) values (2, '${username}', '${password}', 'user', NOW())`
            await db.query(query) // Execute the query (replace with actual database operation)
            res.status(201).json({ message: 'User created', user: { id: 2, username } })
        } catch (error) {
            res.status(500).json({ error: 'Error creating user' })
        }
    } else {
        res.status(400).json({ error: 'Username and password are required' })
    }
})
module.exports = router