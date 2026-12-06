const crypto = require("crypto");
module.exports = () => `KC-${String(Date.now()).slice(-6)}${crypto.randomInt(0, 10)}`;
