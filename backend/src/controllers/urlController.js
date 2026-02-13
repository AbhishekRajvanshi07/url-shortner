const pool = require("../config/db");
const redis = require("../config/redis");
const { nanoid } = require("nanoid");

exports.createShortUrl = async (req, res) => {
  try {
    const { longUrl } = req.body;
    const userId = req.user.id;

    const shortCode = nanoid(7);

    await pool.query(
      "INSERT INTO urls (long_url, short_code, user_id) VALUES ($1, $2, $3)",
      [longUrl, shortCode, userId]
    );

    res.status(201).json({
      shortUrl: `http://localhost:5001/${shortCode}`,
    });

  } catch (err) {
    res.status(500).json({ error: "Error creating short URL" });
  }
};

exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const cachedUrl = await redis.get(shortCode);

    if (cachedUrl) {
      await pool.query(
        "UPDATE urls SET clicks = clicks + 1 WHERE short_code=$1",
        [shortCode]
      );
      return res.redirect(cachedUrl);
    }

    const result = await pool.query(
      "SELECT * FROM urls WHERE short_code=$1",
      [shortCode]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Not found" });

    const longUrl = result.rows[0].long_url;

    await redis.set(shortCode, longUrl, {
      EX: 3600
    });

    await pool.query(
      "UPDATE urls SET clicks = clicks + 1 WHERE short_code=$1",
      [shortCode]
    );

    res.redirect(longUrl);

  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      "SELECT short_code, long_url, clicks, created_at FROM urls WHERE user_id=$1",
      [userId]
    );

    res.json(result.rows);

  } catch (err) {
    res.status(500).json({ error: "Analytics error" });
  }
};
