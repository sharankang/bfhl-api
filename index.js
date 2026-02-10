import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const OFFICIAL_EMAIL = "sharanpreet3929.beai23@chitkara.edu.in";

app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});


const isPrime = (n) => {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
};

const gcd = (a, b) => {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return Math.abs(a);
};

const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

const fibonacciSeries = (n) => {
  if (n <= 0) return [];
  const fib = [0];
  if (n === 1) return fib;
  fib.push(1);
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
};



import axios from "axios";

const askGemini = async (question) => {
  try {
    const prompt = `
Answer the following question in exactly ONE WORD.
Do not include articles, explanations, or punctuation.

Question: ${question}
`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }]
          }
        ]
      }
    );

    let answer =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    answer = answer
      .trim()
      .replace(/[^a-zA-Z]/g, ""); //to remove punctuation

    return answer || "Unknown";
  } catch (error) {
    return "Unknown";
  }
};




app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || typeof body !== "object") {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: "Invalid JSON body"
      });
    }

    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: "Exactly one key is required"
      });
    }

    const key = keys[0];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(body[key]) || body[key] < 0) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "Fibonacci input must be a non-negative integer"
          });
        }
        data = fibonacciSeries(body[key]);
        break;

      case "prime":
        if (!Array.isArray(body[key])) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "Prime input must be an array"
          });
        }
        data = body[key].filter(
          (num) => Number.isInteger(num) && isPrime(num)
        );
        break;

      case "lcm":
        if (!Array.isArray(body[key]) || body[key].length === 0) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "LCM input must be a non-empty array"
          });
        }
        data = body[key].reduce((acc, val) => lcm(acc, val));
        break;

      case "hcf":
        if (!Array.isArray(body[key]) || body[key].length === 0) {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "HCF input must be a non-empty array"
          });
        }
        data = body[key].reduce((acc, val) => gcd(acc, val));
        break;

      case "AI":
        if (typeof body[key] !== "string") {
          return res.status(400).json({
            is_success: false,
            official_email: OFFICIAL_EMAIL,
            error: "AI input must be a string"
          });
        }

        
        data = await askGemini(body[key]);
        break;

      default:
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: "Invalid key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data
    });
  } catch (err) {
    return res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: "Internal server error"
    });
  }
});



app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});