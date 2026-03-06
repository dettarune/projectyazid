import argon2 from "argon2";

export const hashPassword = async (pw: string): Promise<string> => {
  return argon2.hash(pw, {
    type: argon2.argon2d,
    memoryCost: 2 ** 15,
    timeCost: 3,
    parallelism: 1,
  });
};

export const verifyHash = async (
  pwFromDb: string,
  pwFromPayload: string,
): Promise<boolean> => {
  return argon2.verify(pwFromDb, pwFromPayload);
};
