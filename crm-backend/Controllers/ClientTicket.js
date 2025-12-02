const jwt = require('jsonwebtoken');  // Ensure this is imported at the top
const Ticket = require('../models/Ticket');
const User = require('../models/User');

// Controller to fetch all users
exports.getAllUsers = async (req, res) => {
  try {
    // Sirf clients ko fetch karo (admin, employee, manager ko exclude karna)
    const users = await User.find({ role: { $in: ['client'] } });

    if (!users || users.length === 0) {
      return res.status(404).json({ message: 'Koi clients nahi mile' });
    }

    res.status(200).json(users);  // Sirf clients ko return karo
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};


// Route jo sabhi clients aur unke tickets ko fetch karega
exports.getclientstickets =  async (req, res) => {
  try {
    // Sabhi clients ko find karo (jo 'client' role wale hain)
    const clients = await User.find({ role: 'client' });

    // Har client ke tickets ko fetch karna
    const clientsWithTickets = await Promise.all(clients.map(async (client) => {
      const tickets = await Ticket.find({ loginID: client.loginID });

      return {
        companyName: client.companyName,  // Client ki company name
        tickets: tickets.map(ticket => ({
          ticketNumber: ticket.ticketNumber,  // Ticket ka number
          companyName: ticket.companyName,  // Ticket ka company name
          description: ticket.description,
        })),
      };
    }));

    res.json(clientsWithTickets);  // Response me clients aur unke tickets bhejenge
  } catch (err) {
    res.status(500).send('Error fetching clients and tickets: ' + err);
  }
};

exports.assignedEmployee =  async (req, res) => {
  const { ticketNumber, assignedEmployee } = req.body;

  try {
    // Ticket dhundho aur employee ko assign karo
    const ticket = await Ticket.findOne({ ticketNumber });
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.assignedEmployee = assignedEmployee; // Employee ko assign karo
    ticket.updatedAt = Date.now(); // Ticket ka update time set karo
    await ticket.save();

    res.status(200).json({ message: 'Ticket assign to ', ticket });
  } catch (error) {
    console.error('Error assigning ticket:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
