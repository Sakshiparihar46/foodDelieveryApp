// Test mode prints the code in the server terminal. A real SMS provider plugs in here.
// Without OTP_MODE=console no code is ever logged, so a deployed server cannot leak it.
export const smsReady = () => process.env.OTP_MODE === 'console'

export async function sendOtp(phone, code) {
  if (!smsReady()) throw new Error('No SMS sender configured')
  console.log(`[TEST OTP] ${phone}: ${code}`)
}
