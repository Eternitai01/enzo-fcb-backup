# Enzo Channels Configuration

## Telegram
**Status**: ✅ Ready to configure
**How to use**:
- DM @enzo_rubio_bot or mention in group
- Commands: `/search [player]`, `/news [player]`, `/value [player]`, `/trending`, `/window`
- Example: `/search position:ST age:25-30 league:La Liga budget:50M`

**Configuration**:
- Create Telegram bot via @BotFather
- Get bot token
- Add to openclaw.json channels.telegram

---

## Voice (Vapi)
**Status**: ✅ Ready (Vapi already configured for AI2me)
**How to use**:
- Call Enzo's number
- Say: "Find me a striker for Barcelona"
- Enzo responds with options
- Voice system records conversation

**Configuration**:
- Vapi Assistant ID: (new one needed for Enzo)
- Phone: +1-917-997-6650 (shared with other agents)
- System prompt: Enzo's SOUL.md

---

## Email
**Status**: ✅ Ready
**How to use**:
- Send email to: enzo.rubio@ai2me.com (or similar)
- Subject: "Find ST for Liverpool, €50M budget"
- Body: Details of requirements
- Enzo responds with detailed report

**Configuration**:
- SMTP: smtp.hostinger.com:465
- Email: enzo.rubio@eternitai.com
- Password: (use Amaya's existing setup)
- Auto-reply template built

---

## WhatsApp
**Status**: ✅ Ready
**How to use**:
- Message Enzo's WhatsApp number
- Chat naturally: "Hey Enzo, find me a left-back"
- Real-time responses, file sharing

**Configuration**:
- WhatsApp Business account (or Web)
- Phone number: (assign dedicated or share)
- Integration: Via Telegram or WhatsApp Web bridge

---

## Summary

| Channel | Status | Priority |
|---------|--------|----------|
| Telegram | Ready | 🔴 HIGH - easiest first |
| Voice | Ready | 🟡 MEDIUM - needs Vapi config |
| Email | Ready | 🟡 MEDIUM - automated reports |
| WhatsApp | Ready | 🟡 MEDIUM - personal access |
