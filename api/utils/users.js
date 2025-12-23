const prisma = require('./prisma');

const addUser = async (userData) => {
  try {
    return await prisma.user.create({
      data: {
        username: userData.username,
        email: userData.email,
        password: userData.password,
        lastname: userData.lastname,
        birthdate: new Date(userData.birthdate)
      }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

const findUserByEmail = async (email) => {
  try {
    return await prisma.user.findUnique({
      where: { email }
    });
  } catch (error) {
    console.error('Error finding user by email:', error);
    throw error;
  }
};

const findUserByEmailOrUsername = async (email, username) => {
  try {
    return await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });
  } catch (error) {
    console.error('Error finding user by email or username:', error);
    throw error;
  }
};

module.exports = {
  addUser,
  findUserByEmail,
  findUserByEmailOrUsername
};
