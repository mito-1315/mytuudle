'use strict';

const bcrypt = require('bcryptjs');
const { BCRYPT_ROUNDS } = require('../config/constants');

const hash = async (plaintext) => bcrypt.hash(plaintext, BCRYPT_ROUNDS);

const compare = async (plaintext, hashed) => bcrypt.compare(plaintext, hashed);

module.exports = { hash, compare };
