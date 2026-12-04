/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Public user registration
 *     description: Creates a new user account without requiring admin authentication
 *     tags:
 *       - Users
 *     operationId: registerUser
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 maxLength: 256
 *                 description: Email address for login and notifications
 *                 example: john.doe@example.com
 *               password:
 *                 type: string
 *                 maxLength: 256
 *                 description: Password for user authentication
 *                 example: SecurePassword123!
 *               name:
 *                 type: string
 *                 maxLength: 128
 *                 description: Full display name of the user
 *                 example: John Doe
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 32
 *                 pattern: "^[a-zA-Z0-9]+((_{1}|\\.|){1}[a-zA-Z0-9])*$"
 *                 nullable: true
 *                 description: Unique username for user identification
 *                 example: john_doe
 *     responses:
 *       200:
 *         description: User registered successfully
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *     security: []
 */

const bcrypt = require('bcrypt');
const { isPassword } = require('../../../utils/validators');

const Errors = {
  EMAIL_ALREADY_IN_USE: {
    emailAlreadyInUse: 'Email already in use',
  },
  USERNAME_ALREADY_IN_USE: {
    usernameAlreadyInUse: 'Username already in use',
  },
  ACTIVE_LIMIT_REACHED: {
    activeLimitReached: 'Active users limit reached',
  },
};

module.exports = {
  inputs: {
    email: {
      type: 'string',
      maxLength: 256,
      isEmail: true,
      required: true,
    },
    password: {
      type: 'string',
      maxLength: 256,
      custom: isPassword,
      required: true,
    },
    name: {
      type: 'string',
      maxLength: 128,
      required: true,
    },
    username: {
      type: 'string',
      isNotEmptyString: true,
      minLength: 3,
      maxLength: 32,
      regex: /^[a-zA-Z0-9]+((_|\.)?[a-zA-Z0-9])*$/,
      allowNull: true,
    },
  },

  exits: {
    emailAlreadyInUse: {
      responseType: 'conflict',
    },
    usernameAlreadyInUse: {
      responseType: 'conflict',
    },
    activeLimitReached: {
      responseType: 'conflict',
    },
  },

  async fn(inputs) {
    // Check if email already exists
    const existingUserByEmail = await User.findOne({
      email: inputs.email.toLowerCase(),
    });

    if (existingUserByEmail) {
      throw Errors.EMAIL_ALREADY_IN_USE;
    }

    // Check if username already exists (if provided)
    if (inputs.username) {
      const existingUserByUsername = await User.findOne({
        username: inputs.username,
      });

      if (existingUserByUsername) {
        throw Errors.USERNAME_ALREADY_IN_USE;
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(inputs.password, 10);

    // Create user with 'boardUser' role (least privileged)
    const user = await User.create({
      email: inputs.email.toLowerCase(),
      password: passwordHash,
      name: inputs.name,
      username: inputs.username || null,
      role: User.Roles.BOARD_USER,
      isAdmin: false,
    }).fetch();

    return {
      item: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
      },
    };
  },
};
