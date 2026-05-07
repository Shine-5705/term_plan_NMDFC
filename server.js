const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const twilio = require("twilio");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const websiteLink = process.env.WEBPAGE_LINK || `http://localhost:${PORT}`;

function getSmsClient() {
  const {
    TWILIO_ACCOUNT_SID: accountSid,
    TWILIO_AUTH_TOKEN: authToken,
    TWILIO_PHONE_NUMBER: from,
  } = process.env;

  if (!accountSid || !authToken || !from) {
    return null;
  }

  return {
    client: twilio(accountSid, authToken),
    from,
  };
}

app.post("/api/call-ended", async (req, res) => {
  const { phoneNumber, callId } = req.body;

  if (!phoneNumber) {
    return res.status(400).json({
      success: false,
      message: "phoneNumber is required",
    });
  }

  const smsBody = `Thanks for your call${
    callId ? ` (${callId})` : ""
  }. Please fill this form: ${websiteLink}`;

  const smsService = getSmsClient();

  try {
    if (smsService) {
      const response = await smsService.client.messages.create({
        body: smsBody,
        from: smsService.from,
        to: phoneNumber,
      });

      return res.json({
        success: true,
        mode: "twilio",
        sid: response.sid,
        message: "SMS sent successfully",
      });
    }

    // Local fallback so the API can be tested without SMS provider setup.
    console.log(`[SIMULATED SMS] To: ${phoneNumber} | Message: ${smsBody}`);
    return res.json({
      success: true,
      mode: "simulated",
      message: "SMS simulated (configure Twilio env vars to send real SMS)",
    });
  } catch (error) {
    console.error("SMS send failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send SMS",
      error: error.message,
    });
  }
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Loan webpage running on http://localhost:${PORT}`);
});
