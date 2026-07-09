const express = require("express");
const path = require("path");
const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");
const ws = require("ws");
const mammoth = require("mammoth");

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Supabase Client (with ws transport for Node.js < 22)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("CRITICAL: SUPABASE_URL or SUPABASE_ANON_KEY environment variables are missing!");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: { transport: ws }
});

// Middleware
app.use(express.json());

// Serve static files from the project root directory
app.use(express.static(path.join(__dirname, "..")));

// Serve Kaggle dataset files for download
app.use("/kaggle-files", express.static(path.join(__dirname, "..", "Kaggle")));

// API endpoint to fetch YouTube videos from Supabase
app.get("/api/videos", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("youtube_videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    res.json(data || []);
  } catch (error) {
    console.error("Error fetching videos from Supabase:", error.message);
    res.status(500).json({ error: "Failed to fetch videos from Supabase." });
  }
});

// API endpoint to convert a local DOCX file to HTML
app.get("/api/document/:filename", async (req, res) => {
  const allowedFiles = ["CAFA6_Lumex_Report.docx", "Lumex_Polymer_Prediction_Report.docx"];
  const { filename } = req.params;

  if (!allowedFiles.includes(filename)) {
    return res.status(404).json({ error: "Document not found." });
  }

  const filePath = path.join(__dirname, "..", "Kaggle", filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File does not exist on server." });
  }

  try {
    const result = await mammoth.convertToHtml({ path: filePath });
    res.json({ html: result.value, filename });
  } catch (err) {
    console.error("Error converting document:", err.message);
    res.status(500).json({ error: "Failed to convert document." });
  }
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
