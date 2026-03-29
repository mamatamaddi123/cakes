import db from '../../db/config.js';

export const getAllPages = async (req, res) => {
  try {
    const [pages] = await db.query('SELECT * FROM content_pages');
    res.json(pages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch content pages' });
  }
};

export const getPageById = async (req, res) => {
  try {
    const [page] = await db.query('SELECT * FROM content_pages WHERE id = ?', [req.params.id]);
    res.json(page[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch content page' });
  }
};

export const createPage = async (req, res) => {
  const { slug, title, content, image_url } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO content_pages (slug, title, content, image_url) VALUES (?, ?, ?, ?)',
      [slug, title, content, image_url]
    );
    res.status(201).json({ id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create content page' });
  }
};

export const updatePage = async (req, res) => {
  const { slug, title, content, image_url } = req.body;
  try {
    await db.query(
      'UPDATE content_pages SET slug=?, title=?, content=?, image_url=? WHERE id=?',
      [slug, title, content, image_url, req.params.id]
    );
    res.json({ message: 'Content page updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update content page' });
  }
};

export const deletePage = async (req, res) => {
  try {
    await db.query('DELETE FROM content_pages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Content page deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete content page' });
  }
};