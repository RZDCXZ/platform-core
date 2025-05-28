const { customAlphabet } = require('nanoid');

const alphabet = "2346789abcdefghijkmnpqrtwxyzABCDEFGHJKLMNPQRTUVWXYZ";

const generatePalId = customAlphabet(alphabet, 6);

module.exports = { generatePalId };