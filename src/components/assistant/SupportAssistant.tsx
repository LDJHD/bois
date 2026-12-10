"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquareText, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
};

type Locale = "it" | "fr" | "en" | "pt" | "de" | "es" | "nl" | "zh-CN" | "ru" | "ar" | "he";

const UI: Record<Locale, { welcome: string; suggestions: string[]; title: string; online: string; open: string; close: string; placeholder: string; send: string; note: string; fallbackError: string; rateError: string }> = {
  it: {
    welcome: "Ciao! Sono l’assistente Bois & Flamme. Posso aiutarti a scegliere la legna, capire consegna e pagamento o seguire un ordine. Cosa ti serve?",
    suggestions: ["Quale legna per una stufa?", "Quali sono i tempi di consegna?", "Qual è l’ordine minimo?", "Seguire il mio ordine"],
    title: "Assistente Bois & Flamme",
    online: "Online · risposta immediata",
    open: "Apri l’assistente Bois & Flamme",
    close: "Chiudi l’assistente",
    placeholder: "Fai la tua domanda…",
    send: "Invia la domanda",
    note: "Assistente IA · per un caso specifico usa la messaggistica del tuo ordine.",
    fallbackError: "L’assistente non è disponibile al momento. Riprova tra poco.",
    rateError: "Troppe domande inviate. Attendi un minuto prima di riprovare.",
  },
  fr: {
    welcome: "Bonjour ! Je suis l’assistant Bois & Flamme. Je peux vous aider à choisir votre bois, comprendre la livraison et le paiement, ou suivre une commande. Que souhaitez-vous savoir ?",
    suggestions: ["Quel bois choisir pour un poêle ?", "Quels sont les délais de livraison ?", "Quel est le minimum de commande ?", "Traccia il mio ordine"],
    title: "Assistant Bois & Flamme",
    online: "En ligne · réponse immédiate",
    open: "Ouvrir l’assistant Bois & Flamme",
    close: "Chiudi l’assistant",
    placeholder: "Posez votre question…",
    send: "Invia la question",
    note: "Assistant IA · pour un dossier précis, utilisez la messagerie de votre commande.",
    fallbackError: "L’assistant est momentanément indisponible. Réessayez dans un instant.",
    rateError: "Trop de questions envoyées. Patientez une minute avant de réessayer.",
  },
  en: {
    welcome: "Hello! I’m the Bois & Flamme assistant. I can help you choose wood, understand delivery and payment, or track an order. What would you like to know?",
    suggestions: ["Which wood for a stove?", "What are the delivery times?", "What is the minimum order?", "Track my order"],
    title: "Bois & Flamme Assistant",
    online: "Online · instant reply",
    open: "Open Bois & Flamme assistant",
    close: "Close assistant",
    placeholder: "Ask your question…",
    send: "Send question",
    note: "AI assistant · for a specific case, use your order messaging.",
    fallbackError: "The assistant is temporarily unavailable. Please try again shortly.",
    rateError: "Too many questions sent. Please wait a minute before trying again.",
  },
  pt: {
    welcome: "Olá! Sou o assistente da Bois & Flamme. Posso ajudar a escolher a lenha, entender entrega e pagamento ou acompanhar um pedido. O que precisa?",
    suggestions: ["Que lenha para um fogão?", "Quais são os prazos de entrega?", "Qual é o pedido mínimo?", "Acompanhar meu pedido"],
    title: "Assistente Bois & Flamme",
    online: "Online · resposta imediata",
    open: "Abrir assistente Bois & Flamme",
    close: "Fechar assistente",
    placeholder: "Faça a sua pergunta…",
    send: "Enviar pergunta",
    note: "Assistente IA · para um caso específico, use a mensagem do seu pedido.",
    fallbackError: "O assistente está temporariamente indisponível. Tente novamente em instantes.",
    rateError: "Muitas perguntas enviadas. Aguarde um minuto antes de tentar novamente.",
  },
  de: {
    welcome: "Guten Tag! Ich bin der Bois-&-Flamme-Assistent. Ich helfe Ihnen bei der Holzauswahl, Lieferung, Zahlung oder bei der Sendungsverfolgung. Wobei kann ich helfen?",
    suggestions: ["Welches Holz für einen Ofen?", "Wie sind die Lieferzeiten?", "Was ist der Mindestbestellwert?", "Meine Bestellung verfolgen"],
    title: "Bois & Flamme Assistent",
    online: "Online · sofortige Antwort",
    open: "Bois & Flamme Assistent öffnen",
    close: "Assistent schließen",
    placeholder: "Ihre Frage stellen…",
    send: "Frage senden",
    note: "KI-Assistent · für einen konkreten Fall nutzen Sie die Bestellnachrichten.",
    fallbackError: "Der Assistent ist vorübergehend nicht verfügbar. Bitte versuchen Sie es gleich erneut.",
    rateError: "Zu viele Fragen gesendet. Bitte warten Sie eine Minute.",
  },
  es: {
    welcome: "¡Hola! Soy el asistente de Bois & Flamme. Puedo ayudarte a elegir la leña, entender la entrega y el pago, o seguir un pedido. ¿Qué necesitas?",
    suggestions: ["¿Qué leña para una estufa?", "¿Cuáles son los plazos de entrega?", "¿Cuál es el pedido mínimo?", "Seguir mi pedido"],
    title: "Asistente Bois & Flamme",
    online: "En línea · respuesta inmediata",
    open: "Abrir asistente Bois & Flamme",
    close: "Cerrar asistente",
    placeholder: "Haz tu pregunta…",
    send: "Enviar pregunta",
    note: "Asistente IA · para un caso concreto, usa la mensajería de tu pedido.",
    fallbackError: "El asistente no está disponible temporalmente. Inténtalo de nuevo en un momento.",
    rateError: "Demasiadas preguntas enviadas. Espera un minuto antes de intentarlo de nuevo.",
  },
  nl: {
    welcome: "Hallo! Ik ben de assistent van Bois & Flamme. Ik help u bij het kiezen van hout, levering, betaling of het volgen van een bestelling. Wat wilt u weten?",
    suggestions: ["Welk hout voor een kachel?", "Wat zijn de levertijden?", "Wat is de minimum bestelling?", "Mijn bestelling volgen"],
    title: "Bois & Flamme Assistent",
    online: "Online · direct antwoord",
    open: "Bois & Flamme assistent openen",
    close: "Assistent sluiten",
    placeholder: "Stel uw vraag…",
    send: "Vraag verzenden",
    note: "AI-assistent · voor een specifiek dossier gebruikt u de berichten van uw bestelling.",
    fallbackError: "De assistent is tijdelijk niet beschikbaar. Probeer het zo opnieuw.",
    rateError: "Te veel vragen verzonden. Wacht even voordat u het opnieuw probeert.",
  },
  "zh-CN": {
    welcome: "您好！我是 Bois & Flamme 助手。我可以帮您选择木柴、了解配送和付款，或查询订单。请问有什么可以帮您？",
    suggestions: ["壁炉用什么木柴好？", "配送需要多久？", "最低订单金额是多少？", "查询我的订单"],
    title: "Bois & Flamme 助手",
    online: "在线 · 即时回复",
    open: "打开 Bois & Flamme 助手",
    close: "关闭助手",
    placeholder: "请输入您的问题…",
    send: "发送问题",
    note: "AI 助手 · 如需处理具体订单，请使用订单消息。",
    fallbackError: "助手暂时不可用，请稍后再试。",
    rateError: "发送的问题过多，请稍等一分钟后再试。",
  },
  ru: {
    welcome: "Здравствуйте! Я помощник Bois & Flamme. Помогу выбрать дрова, разобраться с доставкой и оплатой или отследить заказ. Чем могу помочь?",
    suggestions: ["Какие дрова для печи?", "Сроки доставки?", "Какой минимальный заказ?", "Отследить мой заказ"],
    title: "Помощник Bois & Flamme",
    online: "Онлайн · быстрый ответ",
    open: "Открыть помощник Bois & Flamme",
    close: "Закрыть помощника",
    placeholder: "Задайте вопрос…",
    send: "Отправить вопрос",
    note: "ИИ-помощник · для конкретного заказа используйте сообщения заказа.",
    fallbackError: "Помощник временно недоступен. Попробуйте чуть позже.",
    rateError: "Слишком много вопросов. Подождите минуту и попробуйте снова.",
  },
  ar: {
    welcome: "مرحبًا! أنا مساعد Bois & Flamme. يمكنني مساعدتك في اختيار الحطب وفهم التوصيل والدفع أو تتبع الطلب. كيف أساعدك؟",
    suggestions: ["ما الحطب المناسب للموقد؟", "ما هي مدة التوصيل؟", "ما هو الحد الأدنى للطلب؟", "تتبع طلبي"],
    title: "مساعد Bois & Flamme",
    online: "متصل · رد فوري",
    open: "فتح مساعد Bois & Flamme",
    close: "إغلاق المساعد",
    placeholder: "اكتب سؤالك…",
    send: "إرسال السؤال",
    note: "مساعد ذكي · للحالات الخاصة استخدم رسائل الطلب.",
    fallbackError: "المساعد غير متاح مؤقتًا. يرجى المحاولة بعد قليل.",
    rateError: "تم إرسال أسئلة كثيرة. يرجى الانتظار دقيقة ثم المحاولة مجددًا.",
  },
  he: {
    welcome: "שלום! אני העוזר של Bois & Flamme. אוכל לעזור לבחור עצי הסקה, להבין משלוח ותשלום או לעקוב אחרי הזמנה. במה אוכל לעזור?",
    suggestions: ["איזו עצה מתאימה לתנור?", "מהם זמני המשלוח?", "מה ההזמנה המינימלית?", "מעקב אחר ההזמנה שלי"],
    title: "העוזר של Bois & Flamme",
    online: "מקוון · תשובה מיידית",
    open: "פתח את העוזר של Bois & Flamme",
    close: "סגור את העוזר",
    placeholder: "כתוב את השאלה שלך…",
    send: "שלח שאלה",
    note: "עוזר AI · לטיפול אישי השתמש בהודעות ההזמנה.",
    fallbackError: "העוזר אינו זמין כרגע. נסה שוב בעוד רגע.",
    rateError: "נשלחו יותר מדי שאלות. המתן דקה ונסה שוב.",
  },
};

function readLocale(): Locale {
  if (typeof document === "undefined") return "it";
  const friendly = document.cookie.match(/(?:^|;\s*)bf_locale=([^;]+)/);
  const raw = friendly ? decodeURIComponent(friendly[1]) : "";
  const v = (raw || "").toLowerCase();
  if (v === "zh" || v === "zh-cn" || v.startsWith("zh-")) return "zh-CN";
  if (v.startsWith("it")) return "it";
  if (v.startsWith("fr")) return "fr";
  if (v.startsWith("en")) return "en";
  if (v.startsWith("pt")) return "pt";
  if (v.startsWith("de")) return "de";
  if (v.startsWith("es")) return "es";
  if (v.startsWith("nl")) return "nl";
  if (v.startsWith("ru")) return "ru";
  if (v.startsWith("ar")) return "ar";
  if (v.startsWith("he")) return "he";
  return "it";
}

export function SupportAssistant() {
  const [locale, setLocale] = useState<Locale>("it");
  const ui = UI[locale] ?? UI.it;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 1, role: "assistant", content: UI.it.welcome }]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    const l = readLocale();
    setLocale(l);
    setMessages([{ id: 1, role: "assistant", content: (UI[l] ?? UI.it).welcome }]);
  }, []);

  useEffect(() => {
    if (!open) return;
    setUnread(false);
    const previous = document.body.style.overflow;
    if (window.innerWidth < 640) document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(raw: string) {
    const value = raw.trim();
    if (!value || loading) return;
    const userMessage: ChatMessage = { id: nextId.current++, role: "user", content: value };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setText("");
    setLoading(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          messages: nextMessages.map((message) => ({ role: message.role, content: message.content })),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { reply?: string; message?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.message || ui.fallbackError);
      }
      setMessages((current) => [
        ...current,
        { id: nextId.current++, role: "assistant", content: data.reply as string },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          content: error instanceof Error ? error.message : ui.fallbackError,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(text);
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group fixed bottom-[5.4rem] right-4 z-50 flex items-center gap-2 rounded-full border border-brand-400/30 bg-ink px-3.5 py-3 text-white shadow-[0_16px_40px_-12px_rgba(27,25,23,0.6)] transition hover:-translate-y-0.5 hover:bg-brand-700 sm:bottom-[6.8rem] sm:right-7"
          aria-label={ui.open}
          aria-expanded={open}
        >
          <span className="relative grid size-7 place-items-center rounded-full bg-brand-600">
            <Sparkles className="size-3.5" />
            {unread ? (
              <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-ink bg-brand-300" />
            ) : null}
          </span>
          <span className="hidden text-[0.72rem] font-bold sm:inline">{ui.open.replace("Apri l’assistente Bois & Flamme", "Hai bisogno di aiuto?").replace("Ouvrir l’assistant Bois & Flamme", "Besoin d’aide ?").replace("Open Bois & Flamme assistant", "Need help?").replace("Abrir assistente Bois & Flamme", "Precisa de ajuda?").replace("Bois & Flamme Assistent öffnen", "Brauchen Sie Hilfe?").replace("Abrir asistente Bois & Flamme", "¿Necesitas ayuda?").replace("Bois & Flamme assistent openen", "Hulp nodig?").replace("打开 Bois & Flamme 助手", "需要帮助？").replace("Открыть помощник Bois & Flamme", "Нужна помощь?").replace("فتح مساعد Bois & Flamme", "هل تحتاج مساعدة؟").replace("פתח את העוזר של Bois & Flamme", "צריך עזרה?")}</span>
        </button>
      ) : null}

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[60] bg-ink/35 backdrop-blur-[2px] sm:hidden"
            aria-label={ui.close}
            onClick={() => setOpen(false)}
          />
          <section
            id="support-assistant"
            className="fixed inset-x-3 bottom-3 z-[70] flex max-h-[82vh] flex-col overflow-hidden rounded-[1.6rem] border border-sand bg-ivory shadow-[0_30px_80px_-20px_rgba(27,25,23,0.55)] sm:inset-x-auto sm:bottom-24 sm:right-7 sm:max-h-[36rem] sm:w-[24.5rem]"
            aria-label={ui.title}
          >
            <header className="relative overflow-hidden bg-ink px-4 py-3.5 text-white">
              <div className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full bg-brand-600/25 blur-2xl" />
              <div className="relative flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg">
                  <Sparkles className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.82rem] font-bold">{ui.title}</p>
                  <p className="flex items-center gap-1.5 text-[0.6rem] text-stone-300">
                    <span className="size-1.5 rounded-full bg-forest-500 ring-2 ring-forest-500/20" />
                    {ui.online}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid size-8 place-items-center rounded-full border border-white/15 text-stone-300 transition hover:bg-white/10 hover:text-white"
                  aria-label={ui.close}
                >
                  <X className="size-4" />
                </button>
              </div>
            </header>

            <div ref={scrollerRef} className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn("flex items-end gap-2", message.role === "user" ? "flex-row-reverse" : "flex-row")}
                >
                  {message.role === "assistant" ? (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-brand-300">
                      <Sparkles className="size-3.5" />
                    </span>
                  ) : null}
                  <div
                    className={cn(
                      "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.76rem] leading-relaxed shadow-sm",
                      message.role === "user"
                        ? "rounded-br-md bg-gradient-to-br from-brand-600 to-brand-700 text-white"
                        : message.error
                          ? "rounded-bl-md border border-rose-200 bg-rose-50 text-rose-700"
                          : "rounded-bl-md border border-sand bg-white text-ink-soft",
                    )}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex items-end gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-brand-300">
                    <Sparkles className="size-3.5" />
                  </span>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-sand bg-white px-3.5 py-3">
                    <span className="size-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-brand-500" />
                  </div>
                </div>
              ) : null}

              {messages.length === 1 ? (
                <div className="space-y-1.5 pt-1">
                  {ui.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="flex w-full items-center justify-between rounded-xl border border-sand bg-white px-3 py-2 text-left text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand-300 hover:text-brand-700"
                    >
                      {suggestion}
                      <MessageSquareText className="size-3.5 shrink-0 text-brand-500" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-sand bg-white p-3">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  maxLength={1500}
                  placeholder={ui.placeholder}
                  className="field !py-2.5 text-[0.8rem]"
                  aria-label={ui.placeholder}
                />
                <button
                  type="submit"
                  disabled={loading || !text.trim()}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={ui.send}
                >
                  {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                </button>
              </div>
              <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[0.54rem] text-ink-muted">
                <ShieldCheck className="size-3 text-forest-500" />
                {ui.note}
              </p>
            </form>
          </section>
        </>
      ) : null}
    </>
  );
}
