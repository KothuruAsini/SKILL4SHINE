// Auth API Functions
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

export const loginApi = async (email, password) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    return await response.json();
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

export const registerApi = async (payload) => {
  try {
    const body =
      typeof payload === "object" && payload !== null
        ? payload
        : { username: "", email: "", password: "", otp: "", role: "student" };

    const response = await fetch(`${BACKEND_URL}/api/register/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: body.username,
        email: body.email,
        password: body.password,
        otp: body.otp,
        role: body.role || "student",
      })
    });
    return await response.json();
  } catch (error) {
    console.error("Register error:", error);
    throw error;
  }
};

export const sendOtpApi = async (email) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/send-otp/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    return await response.json();
  } catch (error) {
    console.error("Send OTP error:", error);
    throw error;
  }
};

export const verifyOtpApi = async (email, otp) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/verify-otp/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp })
    });
    return await response.json();
  } catch (error) {
    console.error("Verify OTP error:", error);
    throw error;
  }
};

export const resetPasswordApi = async (email, otp, newPassword) => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/reset-password/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp, new_password: newPassword })
    });
    return await response.json();
  } catch (error) {
    console.error("Reset password error:", error);
    throw error;
  }
};
