const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.static("E:/blackjack"))

app.use("/", (req, res) => {
    res.sendFile("E:/blackjack/index.html");
});

app.listen(PORT, () => {
    console.log(`Server started at port: ${PORT}`);
});