import pool from "../../db/config.js";

export const getCarouselSlides = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM hero_carousel ORDER BY id DESC",
    );
    res.json({ success: true, slides: rows });
  } catch (error) {
    console.error("Error fetching carousel slides:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const createCarouselSlide = async (req, res) => {
  try {
    const { title, subtitle, tag, button_text, link, status } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!image) {
      return res
        .status(400)
        .json({ success: false, message: "Image is required" });
    }

    const [result] = await pool.query(
      "INSERT INTO hero_carousel (image, title, subtitle, tag, button_text, link, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [image, title, subtitle, tag, button_text, link, status || "active"],
    );

    res.json({
      success: true,
      message: "Slide created successfully",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Error creating carousel slide:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateCarouselSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, tag, button_text, link, status } = req.body;
    let query =
      "UPDATE hero_carousel SET title=?, subtitle=?, tag=?, button_text=?, link=?, status=? WHERE id=?";
    let params = [title, subtitle, tag, button_text, link, status, id];

    if (req.file) {
      query =
        "UPDATE hero_carousel SET image=?, title=?, subtitle=?, tag=?, button_text=?, link=?, status=? WHERE id=?";
      params = [
        req.file.filename,
        title,
        subtitle,
        tag,
        button_text,
        link,
        status,
        id,
      ];
    }

    const [result] = await pool.query(query, params);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Slide not found" });
    }

    res.json({ success: true, message: "Slide updated successfully" });
  } catch (error) {
    console.error("Error updating carousel slide:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const deleteCarouselSlide = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      "DELETE FROM hero_carousel WHERE id = ?",
      [id],
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Slide not found" });
    }

    res.json({ success: true, message: "Slide deleted successfully" });
  } catch (error) {
    console.error("Error deleting carousel slide:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
