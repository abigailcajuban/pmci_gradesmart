const nodemailer = require('nodemailer');

// Create a transporter using SMTP settings
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER, // your email
    pass: process.env.SMTP_PASS  // your password or app-specific password
  }
});

// Email template for OTP verification
const getOTPEmail = (otp, userType) => {
  return {
    subject: 'GradeSmart Registration - Verify Your Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2d3a4b;">Verify Your Email</h2>
        <p>Welcome to GradeSmart!</p>
        <p>You are registering as a ${userType}. Please use the following OTP to verify your email address:</p>
        <div style="text-align: center; margin: 30px 0;">
          <div style="background-color: #f4f6fb;
                      padding: 15px;
                      font-size: 24px;
                      letter-spacing: 5px;
                      font-weight: bold;
                      color: #2d3a4b;
                      border-radius: 4px;">
            ${otp}
          </div>
        </div>
        <p>This OTP will expire in 5 minutes.</p>
        <p>If you didn't request this verification, please ignore this email.</p>
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
          <p>This is an automated message, please do not reply.</p>
        </div>
      </div>
    `
  };
};

// Email template for password reset
const getPasswordResetEmail = (resetLink, username) => {
  return {
    subject: 'Reset Your GradeSmart Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2d3a4b;">Reset Your Password</h2>
        <p>Hello${username ? ' ' + username : ''},</p>
        <p>We received a request to reset your password for your GradeSmart account. Click the button below to reset it:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" 
             style="background-color: #016815; 
                    color: white; 
                    padding: 12px 24px; 
                    text-decoration: none; 
                    border-radius: 4px; 
                    display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>If you didn't request this password reset, you can safely ignore this email - your password won't be changed.</p>
        <p>This link will expire in 1 hour for security reasons.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">
          This is an automated email from GradeSmart. Please do not reply to this email.
        </p>
      </div>
    `
  };
};

// Function to send password reset email
const sendPasswordResetEmail = async (email, resetLink, username) => {
  const { subject, html } = getPasswordResetEmail(resetLink, username);
  
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || '"GradeSmart" <no-reply@gradesmart.com>',
      to: email,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
};

// Function to send OTP verification email
const sendOTPEmail = async (email, otp, userType) => {
  console.log('Attempting to send OTP email to:', email);
  const { subject, html } = getOTPEmail(otp, userType);
  
  try {
    console.log('SMTP Settings:', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
      from: process.env.SMTP_FROM
    });

    await transporter.sendMail({
      from: process.env.SMTP_USER, // Use SMTP_USER as the from address
      to: email,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Error sending OTP email:', error);
    return false;
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendOTPEmail
};
