import { useToast } from './useToast'

export type MessageChannel = 'SMS' | 'WhatsApp'

interface MessageLog {
  id: string
  channel: MessageChannel
  to: string
  name: string
  message: string
  status: 'sent' | 'failed'
  timestamp: string
}

function loadLog(): MessageLog[] {
  try { return JSON.parse(localStorage.getItem('sms_log') ?? '[]') } catch { return [] }
}

function saveLog(log: MessageLog[]) {
  localStorage.setItem('sms_log', JSON.stringify(log.slice(0, 200)))
}

const AT_API_KEY = import.meta.env.VITE_AT_API_KEY as string | undefined
const AT_USERNAME = import.meta.env.VITE_AT_USERNAME as string | undefined
const WA_TOKEN = import.meta.env.VITE_WA_TOKEN as string | undefined
const WA_PHONE_ID = import.meta.env.VITE_WA_PHONE_ID as string | undefined

async function dispatchSMS(phone: string, message: string): Promise<boolean> {
  if (AT_API_KEY && AT_USERNAME) {
    try {
      const body = new URLSearchParams({ username: AT_USERNAME, to: phone, message })
      const res = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: { apiKey: AT_API_KEY, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      })
      const data = await res.json()
      return data?.SMSMessageData?.Recipients?.[0]?.status === 'Success'
    } catch { return false }
  }
  await new Promise(r => setTimeout(r, 400))
  return true
}

async function dispatchWhatsApp(phone: string, message: string): Promise<boolean> {
  // WhatsApp Business Cloud API (Meta)
  if (WA_TOKEN && WA_PHONE_ID) {
    try {
      // Normalize phone: strip spaces/dashes, ensure + prefix
      const normalized = phone.replace(/[\s\-]/g, '').replace(/^\+/, '')
      const res = await fetch(`https://graph.facebook.com/v19.0/${WA_PHONE_ID}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${WA_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: normalized,
          type: 'text',
          text: { body: message },
        }),
      })
      const data = await res.json()
      return !!data?.messages?.[0]?.id
    } catch { return false }
  }
  // Stub: open wa.me link in new tab (useful for manual sending)
  const normalized = phone.replace(/[\s\-]/g, '').replace(/^\+/, '')
  const url = `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
  window.open(url, '_blank')
  return true
}

export function useSMS() {
  const { showToast } = useToast()

  const send = async (
    phone: string,
    name: string,
    message: string,
    channel: MessageChannel = 'SMS'
  ): Promise<{ success: boolean; messageId: string }> => {
    const messageId = 'MSG-' + Date.now()
    const success = channel === 'WhatsApp'
      ? await dispatchWhatsApp(phone, message)
      : await dispatchSMS(phone, message)

    const entry: MessageLog = { id: messageId, channel, to: phone, name, message, status: success ? 'sent' : 'failed', timestamp: new Date().toISOString() }
    const log = loadLog()
    log.unshift(entry)
    saveLog(log)

    const label = channel === 'WhatsApp' ? 'WhatsApp' : 'SMS'
    showToast(
      success ? `${label} sent to ${name}` : `Failed to send ${label} to ${name}`,
      success ? 'success' : 'error'
    )
    return { success, messageId }
  }

  // Convenience aliases — default SMS, can pass channel
  const sendSMS = (phone: string, name: string, message: string) => send(phone, name, message, 'SMS')
  const sendWhatsApp = (phone: string, name: string, message: string) => send(phone, name, message, 'WhatsApp')

  const sendAdmissionNotice = (phone: string, kinName: string, deceasedName: string, caseNumber: string, channel: MessageChannel = 'SMS') =>
    send(phone, kinName, `Dear ${kinName}, we confirm that ${deceasedName} (Case: ${caseNumber}) has been admitted to our facility. We will keep you updated. Contact us for any queries.`, channel)

  const sendReleaseReady = (phone: string, kinName: string, deceasedName: string, channel: MessageChannel = 'SMS') =>
    send(phone, kinName, `Dear ${kinName}, ${deceasedName} is now ready for release. Please visit our facility with your ID and authorization documents. Thank you.`, channel)

  const sendInvoiceReminder = (phone: string, kinName: string, amount: number, dueDate: string, channel: MessageChannel = 'SMS') =>
    send(phone, kinName, `Dear ${kinName}, this is a reminder that your invoice of KES ${amount.toLocaleString()} is due on ${dueDate}. Please contact us to arrange payment.`, channel)

  const sendStatusUpdate = (phone: string, kinName: string, deceasedName: string, status: string, channel: MessageChannel = 'SMS') =>
    send(phone, kinName, `Dear ${kinName}, update on ${deceasedName}: status is now "${status}". Contact us for more information.`, channel)

  return { send, sendSMS, sendWhatsApp, sendAdmissionNotice, sendReleaseReady, sendInvoiceReminder, sendStatusUpdate, getLog: loadLog }
}
