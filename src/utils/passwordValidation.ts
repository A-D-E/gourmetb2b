export interface PasswordRequirement {
  test: boolean;
  text: string;
}

export const getPasswordRequirements = (password: string): PasswordRequirement[] => [
  {
    test: password.length >= 8,
    text: "At least 8 characters"
  },
  {
    test: /[A-Z]/.test(password),
    text: "At least one uppercase letter"
  },
  {
    test: /[a-z]/.test(password),
    text: "At least one lowercase letter"
  },
  {
    test: /\d/.test(password),
    text: "At least one number"
  }
];

export const isPasswordValid = (password: string): boolean => {
  return getPasswordRequirements(password).every(req => req.test);
};

export const doPasswordsMatch = (password: string, confirmPassword: string): boolean => {
  return password && confirmPassword && password === confirmPassword;
};

export const isPasswordFormValid = (password: string, confirmPassword: string): boolean => {
  return isPasswordValid(password) && doPasswordsMatch(password, confirmPassword);
};