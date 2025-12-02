import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const TicketAssign = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [clientsTickets, setClientsTickets] = useState([]); // State for storing API data
  const [employees, setEmployees] = useState([]); // State for storing employee data
  const [selectedEmployees, setSelectedEmployees] = useState({}); // State for storing selected employee per ticket

  // Toggle sidebar visibility
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Fetch tickets and employees data from APIs when the component mounts
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('http://localhost:7070/api/auth/clients-tickets');
        const data = await response.json();
        setClientsTickets(data); // Set data to state
      } catch (error) {
        console.error('Error fetching tickets:', error);
      }
    };

    const fetchEmployees = async () => {
      try {
        const response = await fetch('http://localhost:7070/api/auth/employees'); // API to get employees
        const data = await response.json();
        setEmployees(data); // Set employee data to state
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };

    fetchTickets();
    fetchEmployees();
  }, []); // Empty dependency array means this will run only once when the component mounts

  // Handle selecting an employee for a specific ticket
  const handleEmployeeChange = (ticketNumber, selectedEmployee) => {
    setSelectedEmployees((prevState) => ({
      ...prevState,
      [ticketNumber]: selectedEmployee, // Store selected employee for this specific ticket
    }));
  };

  const handleAssignClick = async (ticketNumber) => {
    const selectedEmployee = selectedEmployees[ticketNumber];
    if (!selectedEmployee) {
      alert('Please select an employee to assign the ticket.');
      return;
    }
    try {
      // Call the backend API to assign the ticket to the selected employee
      const response = await fetch('http://localhost:7070/api/auth/assign-ticket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ticketNumber,
          assignedEmployee: selectedEmployee,
        }),
      });
      const data = await response.json();

      if (response.status === 200) {
        alert(`Ticket ${ticketNumber} assigned to ${selectedEmployee}`);
      } else {
        alert(data.message || 'Error assigning ticket');
      }
    } catch (error) {
      console.error('Error assigning ticket:', error);
      alert('Internal server error');
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div
        className={`${isSidebarOpen ? 'w-64' : 'w-0'} bg-gray-800 text-white transition-all duration-300 ease-in-out overflow-hidden`}
      >
        <div className={`${isSidebarOpen ? 'block' : 'hidden'}`}>
          <ul className="p-4 mt-4 space-y-4">
            <h1 className="ml-2 text-2xl font-bold">Menu</h1>
            <li>
                          <Link
                            to="/AdminPanel"
                            className="block p-2 rounded hover:bg-gray-700"
                          >
                            Home
                          </Link>
                        </li>
            <li>
              <Link to="/Createuser" className="block p-2 rounded hover:bg-gray-700">
                Create Users
              </Link>
            </li>
            <li>
              <Link to="/TicketAssign" className="block p-2 rounded hover:bg-gray-700">
                Ticket Assign
              </Link>
            </li>
            <li>
              <Link to="/TicketView" className="block p-2 rounded hover:bg-gray-700">
                Ticket View
              </Link>
            </li>
            <li>
              <Link to="/" className="block p-2 rounded hover:bg-gray-700">
                Logout
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-1">
        {/* Navbar */}
        <div className="flex items-center justify-between w-full p-4 text-white bg-gray-800">
          <div className="flex items-center">
            <div className="text-5xl cursor-pointer" onClick={toggleSidebar}>
              <span>{isSidebarOpen ? '×' : '≡'}</span>
            </div>
            <h1 className="ml-20 text-2xl font-bold">Ayushman Solutions</h1>
          </div>
        </div>

        {/* Table Content */}
        <div className="p-6">
          <h2 className="mb-4 text-xl font-bold">Assign Tickets</h2>
          <table className="min-w-full bg-white border border-gray-300">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left border-b">Company Name</th>
                <th className="px-4 py-2 text-left border-b">Ticket Number</th>
                <th className="px-4 py-2 text-left border-b">Description</th>
                <th className="px-4 py-2 text-left border-b">Assign</th>
              </tr>
            </thead>
            <tbody>
              {clientsTickets.map((client, index) => (
                <React.Fragment key={index}>
                  {client.tickets.map((ticket, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 border-b">{client.companyName}</td>
                      <td className="px-4 py-2 border-b">{ticket.ticketNumber}</td>
                      <td className="px-4 py-2 border-b">{ticket.description}</td>
                      <td className="px-4 py-2 border-b">
                        {/* Employee Selection */}
                        <select
                          value={selectedEmployees[ticket.ticketNumber] || ''}
                          onChange={(e) => handleEmployeeChange(ticket.ticketNumber, e.target.value)}
                          className="px-4 py-2 border border-gray-300 rounded"
                        >
                          <option value="">Select Employee</option>
                          <option value="Ram">Ram</option>
                          <option value="Dheraj">Dheraj</option>
                          {employees.map((employee, idx) => (
                            <option key={idx} value={employee.name}>
                              {employee.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleAssignClick(ticket.ticketNumber)}
                          className="px-4 py-2 ml-2 text-white bg-blue-500 rounded"
                        >
                          Assign
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TicketAssign;
