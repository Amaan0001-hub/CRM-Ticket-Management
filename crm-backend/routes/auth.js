const express = require('express');
const { login } = require('../Controllers/AuthController');
const router = express.Router();
const { createUser} = require('../Controllers/adminController');
const { authenticateToken, adminOnly } = require('../Middlewares/authMiddleware');
const ticketController  = require('../Controllers/TicketController');
const ClientTicket = require('../Controllers/ClientTicket');

//User Login
router.post('/login', login);


// Create User (Admin Only)
router.post('/create-user', authenticateToken, adminOnly, createUser);

//Create Ticket
router.post('/create', ticketController.createTicket);

// Get all tickets for a client
router.get('/my-tickets', ticketController.getClientTickets);

router.get('/tickets-details/:ticketNumber', ticketController.getTickets);

router.get('/tickets/:ticketNumber', ticketController.getTicketByNumber);
 
router.get('/company/:ticketNumber', ticketController.getCompanyTickets);

router.get('/clients-tickets', ClientTicket.getclientstickets);

router.post('/assign-ticket', ClientTicket.assignedEmployee);

router.get('/users',ClientTicket.getAllUsers)

module.exports = router;
