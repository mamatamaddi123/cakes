import db from '../../db/config.js';

export const getAllTickets = async (req, res) => {
  try {
    const [tickets] = await db.query(
      `SELECT s.id, s.subject, s.message, s.status, s.created_at,
              c.name AS customer_name, c.email AS customer_email
       FROM support_tickets s
       JOIN customers c ON s.customer_id = c.id
       ORDER BY s.created_at DESC`
    );
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch support tickets' });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const [ticket] = await db.query(
      `SELECT s.*, c.name AS customer_name, c.email AS customer_email
       FROM support_tickets s
       JOIN customers c ON s.customer_id = c.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    res.json(ticket[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
};

export const updateTicketStatus = async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE support_tickets SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Ticket status updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update ticket status' });
  }
};