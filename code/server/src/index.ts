import express from 'express';
import 'dotenv/config'

const app = express()
const PORT = process.env.PORT;

app.get("/", (_, res) => {
  res.send("I am alive");
})

app.get("/health", (_, res) => {
  res.status(200).json({ status: "OK" })
})

app.listen(PORT, () => {
  console.log(`Server is running on Poert : ${PORT}`);
})
