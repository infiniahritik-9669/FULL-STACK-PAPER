const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { processHierarchyData } = require("./processHierarchy");

function loadLocalEnvFile() {
  const envPath = path.resolve(__dirname, "..", ".env");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const fileContent = fs.readFileSync(envPath, "utf8");
  const lines = fileContent.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const separatorIndex = line.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadLocalEnvFile();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

function getIdentityFields() {
  const rawUserId = process.env.USER_ID || "yourname_ddmmyyyy";
  const normalizedUserId = rawUserId
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9_]/g, "");

  return {
    user_id: normalizedUserId || "yourname_ddmmyyyy",
    email_id: process.env.EMAIL_ID || "your.college.email@college.edu",
    college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "YOUR_ROLL_NUMBER"
  };
}

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "BFHL API is running."
  });
});

app.post("/bfhl", (req, res) => {
  try {
    if (!req.body || !Array.isArray(req.body.data)) {
      return res.status(400).json({
        error: "Request body must be JSON with a 'data' array."
      });
    }

    const processed = processHierarchyData(req.body.data);
    return res.status(200).json({
      ...getIdentityFields(),
      ...processed
    });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to process request.",
      details: error.message
    });
  }
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    console.log(`Backend running on http://localhost:${port}`);
  });
}

module.exports = app;
