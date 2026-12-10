import "server-only";
import { FREE_DELIVERY_THRESHOLD, MIN_ORDER_TOTAL, SITE } from "./constants";

export type AssistantLanguage = "fr" | "de" | "en" | "zh" | "it";

export type AssistantTurn = {
  role: "user" | "assistant";
  content: string;
};

export type AssistantReply = {
  reply: string;
  language: AssistantLanguage;
  source: "local" | "openai";
};

const SUPPORT_PHONE = SITE.phone;
const SUPPORT_EMAIL = SITE.email;

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword));
}

export function detectAssistantLanguage(raw: string): AssistantLanguage {
  const text = raw.toLowerCase();
  if (/[\u4e00-\u9fff]/.test(text)) return "zh";
  if (
    hasAny(text, [
      "hallo",
      "guten tag",
      "lieferung",
      "versand",
      "bestellung",
      "bezahlen",
      "zahlung",
      "preis",
      "danke",
      "bitte",
      "wie ",
      "was ",
      "kann ich",
      "holz",
      "pellets",
      "ofenk",
    ])
  ) {
    return "de";
  }
  if (
    hasAny(text, [
      "hello",
      "hi ",
      "delivery",
      "shipping",
      "order",
      "payment",
      "price",
      "wood",
      "pellets",
      "stove",
      "how ",
      "can i",
      "thanks",
      "thank you",
      "track",
    ])
  ) {
    return "en";
  }
  if (
    hasAny(text, [
      "ciao",
      "buongiorno",
      "consegna",
      "ordine",
      "pagamento",
      "prezzo",
      "legna",
      "pellet",
      "grazie",
      "quanto",
      "posso",
      "spedizione",
      "traccia",
    ])
  ) {
    return "it";
  }
  return "fr";
}

type Intent =
  | "admin"
  | "payment"
  | "delivery"
  | "minimum"
  | "tracking"
  | "returns"
  | "products"
  | "contact"
  | "greeting"
  | "thanks"
  | "fallback";

function detectIntent(raw: string): Intent {
  const text = raw.toLowerCase();
  if (
    hasAny(text, [
      "admin",
      "administrateur",
      "mot de passe",
      "password",
      "base de donnée",
      "base de donnees",
      "database",
      "sql",
      "employé",
      "employe",
      "salarié",
      "salarie",
      "interne",
      "marge",
      "bénéfice",
      "benefice",
      "chiffre d’affaires",
      "chiffre d'affaires",
      "autres clients",
      "后台",
      "管理员",
      "密码",
      "数据库",
      "员工",
    ])
  ) {
    return "admin";
  }
  if (
    hasAny(text, [
      "paiement",
      "pagamento",
      "pagare",
      "carta",
      "bonifico",
      "payer",
      "carte",
      "virement",
      "paypal",
      "transaction",
      "débit",
      "debit",
      "payment",
      "pay ",
      "card",
      "bank transfer",
      "zahlung",
      "bezahlen",
      "karte",
      "überweisung",
      "支付",
      "付款",
      "银行卡",
    ])
  ) {
    return "payment";
  }
  if (
    hasAny(text, [
      "livraison",
      "consegna",
      "spedizione",
      "consegnare",
      "tempi di consegna",
      "livrer",
      "délai",
      "delai",
      "expédition",
      "expedition",
      "frais de port",
      "delivery",
      "shipping",
      "lieferung",
      "versand",
      "lieferzeit",
      "配送",
      "送货",
      "运费",
      "多久",
    ])
  ) {
    return "delivery";
  }
  if (
    hasAny(text, [
      "minimum",
      "minimo",
      "ordine minimo",
      "minimo ordine",
      `${MIN_ORDER_TOTAL}`,
      "commande minimum",
      "montant minimum",
      "minimum order",
      "mindestbestellwert",
      "mindestmenge",
      "最低",
      "起订",
    ])
  ) {
    return "minimum";
  }
  if (
    hasAny(text, [
      "suivi",
      "traccia",
      "tracciare",
      "riferimento",
      "seguire",
      "tracciamento",
      "suivre",
      "référence",
      "reference",
      "track",
      "tracking",
      "sendung",
      "verfolgen",
      "跟踪",
      "物流",
      "订单状态",
    ])
  ) {
    return "tracking";
  }
  if (
    hasAny(text, [
      "retour",
      "reso",
      "rimborso",
      "annullare",
      "restituzione",
      "remboursement",
      "annuler",
      "return",
      "refund",
      "rückgabe",
      "retoure",
      "退换",
      "退款",
      "退货",
    ])
  ) {
    return "returns";
  }
  if (
    hasAny(text, [
      "bûche",
      "buche",
      "bois",
      "granulé",
      "granule",
      "pellet",
      "charbon",
      "poêle",
      "poele",
      "allume-feu",
      "wood",
      "log",
      "stove",
      "holz",
      "brennholz",
      "ofen",
      "木柴",
      "颗粒",
      "壁炉",
      "烧烤",
    ])
  ) {
    return "products";
  }
  if (
    hasAny(text, [
      "contact",
      "contatto",
      "telefono",
      "contattarvi",
      "téléphone",
      "telephone",
      "horaire",
      "email",
      "e-mail",
      "adresse",
      "kontakt",
      "telefon",
      "öffnungszeiten",
      "联系",
      "电话",
      "邮箱",
    ])
  ) {
    return "contact";
  }
  if (hasAny(text, ["merci",
      "grazie",
      "grazie mille", "thanks", "thank you", "danke", "谢谢", "感谢"])) {
    return "thanks";
  }
  if (hasAny(text, ["bonjour",
      "ciao",
      "buongiorno",
      "salve", "salut", "hello", "hi", "hallo", "guten tag", "你好", "您好"])) {
    return "greeting";
  }
  return "fallback";
}

type Copy = Record<AssistantLanguage, Record<Intent, string>>;

const COPY: Copy = {
  fr: {
    admin:
      `Je ne peux pas communiquer d’informations internes (administration, base de données, autres clients, marges). ` +
      `Pour une demande professionnelle ou un partenariat, écrivez à ${SUPPORT_EMAIL} : l’équipe vous répondra directement.`,
    payment:
      `Le paiement se fait en ligne par carte, PayPal ou virement, sur la page de confirmation de votre commande. ` +
      `Si le serveur de paiement ne répond pas, votre commande reste enregistrée : ouvrez la messagerie sécurisée de la commande, notre équipe vous envoie la procédure à suivre.\n\n` +
      `Aucun double débit n’est effectué. Le montant minimum d’une commande est de ${MIN_ORDER_TOTAL} €, livraison calculée selon la destination.`,
    delivery:
      `Nous livrons à Paris, Lyon, Marseille, Bordeaux, Lille, Bruxelles, Genève, Zurich, Berlin, Munich, Vienne, Amsterdam, Luxembourg, Londres, Milan, Madrid et dans toute l’Europe.\n\n` +
      `Les frais dépendent de la destination et sont affichés avant paiement : Paris 24–48 h, Europe 3–6 giorni. La livraison est offerte da ${FREE_DELIVERY_THRESHOLD} € d’achat.`,
    minimum:
      `Le montant minimum d’une commande est de ${MIN_ORDER_TOTAL} € (hors livraison). ` +
      `Pour les produits à petit prix, le panier démarre à 3 ou 4 unités selon la référence, afin de garantir un conditionnement de qualité. ` +
      `Ajoutez simplement les unités indiquées : le total s’affiche avant paiement.`,
    tracking:
      `Avec votre référence de commande (elle commence par « BF- »), ouvrez la page « Traccia il mio ordine ». ` +
      `Vous y verrez le statut, le paiement et le délai de livraison. Une question ? La messagerie sécurisée de la commande reste ouverte.`,
    returns:
      `Pour un retour ou une annulation, contactez-nous au ${SUPPORT_PHONE} ou à ${SUPPORT_EMAIL} dans les meilleurs délais. ` +
      `Les produits non entamés peuvent être repris ; nous vous indiquons la procédure et les frais éventuels au cas par cas.`,
    products:
      `Nous proposons des bûches de chêne et de hêtre séchées, des granulés DINplus, du charbon de bois, des allume-feu et des accessoires. ` +
      `Pour bien choisir : indiquez-moi votre type de feu (cheminée ou poêle), la surface à chauffer et si le bois doit être pronta da ardere. Je vous oriente.`,
    contact:
      `Notre équipe répond du lundi au samedi, de 8 h à 19 h (CET) au ${SUPPORT_PHONE}, ou par e-mail à ${SUPPORT_EMAIL}. ` +
      `Depuis une commande, vous pouvez aussi utiliser la messagerie sécurisée pour garder tout l’historique au même endroit.`,
    greeting:
      `Bonjour ! Je peux vous aider à choisir votre bois, comprendre la livraison, le paiement ou suivre une commande. Que souhaitez-vous savoir ?`,
    thanks:
      `Avec plaisir ! Si vous avez une autre question sur votre commande, la livraison ou le paiement, je suis là.`,
    fallback:
      `Je suis l’assistant Bois & Flamme : je réponds aux questions sur les produits, la livraison, le paiement et le suivi de commande. ` +
      `Posez-moi votre question, ou écrivez à ${SUPPORT_EMAIL} pour une demande particulière.`,
  },
  de: {
    admin:
      `Interne Informationen (Verwaltung, Datanbank, andere Kunden, Margen) kann ich nicht weitergeben. ` +
      `Für geschäftliche Anfragen schreiben Sie bitte an ${SUPPORT_EMAIL}; das Team antwortet Ihnen direkt.`,
    payment:
      `Die Zahlung erfolgt online per Karte, PayPal oder Überweisung auf der Bestätigungsseite Ihrer Bestellung. ` +
      `Antwortet der Zahlungsserver nicht, bleibt Ihre Bestellung gespeichert: Öffnen Sie den sicheren Nachrichtenbereich der Bestellung, unser Team sendet Ihnen das weitere Vorgehen.\n\n` +
      `Es erfolgt keine doppelte Abbuchung. Der Mindestbestellwert beträgt ${MIN_ORDER_TOTAL} €, die Lieferkosten richten sich nach dem Zielort.`,
    delivery:
      `Wir liefern nach Paris, Lyon, Marseille, Bordeaux, Lille, Brüssel, Genf, Zürich, Berlin, München, Wien, Amsterdam, Luxemburg, London, Mailand, Madrid und in ganz Europa.\n\n` +
      `Die Kosten hängen vom Zielort ab und werden vor der Zahlung angezeigt: Paris 24–48 h, Europa 3–6 Tage. Ab ${FREE_DELIVERY_THRESHOLD} € Bestellwert ist die Lieferung kostenlos.`,
    minimum:
      `Der Mindestbestellwert beträgt ${MIN_ORDER_TOTAL} € (ohne Lieferung). ` +
      `Bei günstigen Produkten startet der Warenkorb je nach Artikel bei 3 oder 4 Stück, damit eine hochwertige Verpackung möglich ist. ` +
      `Legen Sie einfach die angegebene Menge in den Warenkorb; der Gesamtpreis wird vor der Zahlung angezeigt.`,
    tracking:
      `Mit Ihrer Bestellnummer (sie beginnt mit „BF-“) öffnen Sie die Seite „Bestellung verfolgen“. ` +
      `Dort sehen Sie Status, Zahlung und Lieferzeit. Bei Fragen bleibt der sichere Nachrichtenbereich der Bestellung geöffnet.`,
    returns:
      `Für eine Rückgabe oder Stornierung kontaktieren Sie uns bitte zeitnah unter ${SUPPORT_PHONE} oder ${SUPPORT_EMAIL}. ` +
      `Ungeöffnete Produkte können zurückgenommen werden; die genaue Vorgehensweise und mögliche Kosten klären wir im Einzelfall.`,
    products:
      `Wir bieten getrocknetes Eichen- und Buchenholz, DINplus-Pellets, Holzkohle, Anzündhilfen und Zubehör. ` +
      `Nennen Sie mir Ihre Feuerstelle (Kamin oder Ofen), die zu heizende Fläche und ob das Holz sofort brennfertig sein soll – dann berate ich Sie.`,
    contact:
      `Unser Team ist Montag bis Samstag von 8 bis 19 Uhr (MEZ) unter ${SUPPORT_PHONE} oder per E-Mail an ${SUPPORT_EMAIL} erreichbar. ` +
      `Bei einer Bestellung können Sie auch den sicheren Nachrichtenbereich nutzen, damit alles an einem Ort bleibt.`,
    greeting:
      `Hallo! Ich helfe Ihnen gerne bei der Wahl des Holzes, bei Lieferung, Zahlung oder der Sendungsverfolgung. Was möchten Sie wissen?`,
    thanks: `Gern geschehen! Wenn Sie noch eine Frage zu Bestellung, Lieferung oder Zahlung haben, bin ich für Sie da.`,
    fallback:
      `Ich bin der Bois & Flamme Assistent und beantworte Fragen zu Produkten, Lieferung, Zahlung und Bestellverfolgung. ` +
      `Stellen Sie Ihre Frage, oder schreiben Sie an ${SUPPORT_EMAIL} für ein besonderes Anliegen.`,
  },
  en: {
    admin:
      `I can’t share internal information (administration, database, other customers, margins). ` +
      `For business or partnership requests, please email ${SUPPORT_EMAIL} and the team will reply directly.`,
    payment:
      `Payment is made online by card, PayPal or bank transfer on your order confirmation page. ` +
      `If the payment server does not respond, your order stays registered: open the order’s secure messaging and our team will send you the next steps.\n\n` +
      `You will never be charged twice. The minimum order value is €${MIN_ORDER_TOTAL}, and delivery is calculated by destination.`,
    delivery:
      `We deliver to Paris, Lyon, Marseille, Bordeaux, Lille, Brussels, Geneva, Zurich, Berlin, Munich, Vienna, Amsterdam, Luxembourg, London, Milan, Madrid and across Europe.\n\n` +
      `Fees depend on the destination and are shown before payment: Paris 24–48 h, Europe 3–6 days. Delivery is free from €${FREE_DELIVERY_THRESHOLD}.`,
    minimum:
      `The minimum order value is €${MIN_ORDER_TOTAL} (excluding delivery). ` +
      `For lower-priced products, the cart starts at 3 or 4 units depending on the item so we can guarantee careful packaging. ` +
      `Just add the indicated quantity; the total is shown before payment.`,
    tracking:
      `With your order reference (it starts with “BF-”), open the “Track my order” page. ` +
      `You’ll see the status, payment and delivery time. Any question? The order’s secure messaging stays open.`,
    returns:
      `For a return or cancellation, please contact us at ${SUPPORT_PHONE} or ${SUPPORT_EMAIL} as soon as possible. ` +
      `Unopened products can be returned; we’ll explain the process and any costs case by case.`,
    products:
      `We offer dried oak and beech logs, DINplus pellets, charcoal, firelighters and accessories. ` +
      `Tell me your fire type (fireplace or stove), the area to heat and whether the wood must be ready to burn — I’ll guide you.`,
    contact:
      `Our team is available Monday to Saturday, 8 am–7 pm (CET) at ${SUPPORT_PHONE}, or by email at ${SUPPORT_EMAIL}. ` +
      `For an order, you can also use the secure messaging so everything stays in one place.`,
    greeting:
      `Hello! I can help you choose your wood, understand delivery and payment, or track an order. What would you like to know?`,
    thanks: `You’re welcome! If you have another question about your order, delivery or payment, I’m here.`,
    fallback:
      `I’m the Bois & Flamme assistant. I answer questions about products, delivery, payment and order tracking. ` +
      `Ask me anything, or email ${SUPPORT_EMAIL} for a specific request.`,
  },
  it: {
    admin:
      `Sono l’assistente clienti di ${SITE.name}. Posso aiutarti solo con prodotti, consegna, pagamento e ordini. ` +
      `Per l’amministrazione o questioni interne, contatta ${SUPPORT_EMAIL}.`,
    payment:
      `Il pagamento con carta viene confermato dopo la verifica bancaria. Puoi anche pagare con PayPal o bonifico. ` +
      `Se il server di pagamento non risponde, l’ordine viene comunque registrato e ti mostriamo la procedura sicura da seguire (nessun doppio addebito).\n\n` +
      `Importo minimo ordine: ${MIN_ORDER_TOTAL} €. Alcuni prodotti partono da 3 o 4 unità.`,
    delivery:
      `Consegniamo in Italia e in Europa con corrieri specializzati. Le spese dipendono dalla destinazione e dal volume e sono sempre mostrate prima del pagamento. ` +
      `Consegna gratuita da ${FREE_DELIVERY_THRESHOLD} € (secondo la destinazione).\n\n` +
      `Ordini prima delle 12:00: partenza entro 24–48 h lavorative. Consegna media 3–6 giorni lavorativi. Ti serve un preventivo per la tua destinazione?`,
    minimum:
      `L’ordine minimo è di ${MIN_ORDER_TOTAL} €. ` +
      `Per i prodotti più economici, l’acquisto parte da 3 o 4 unità per raggiungere un ordine coerente e coprire i costi di spedizione. ` +
      `Aggiungi prodotti al carrello: il totale e le spese di consegna vengono calcolati automaticamente.`,
    tracking:
      `Per seguire il tuo ordine, usa il link ricevuto dopo la conferma (riferimento BF-...). ` +
      `Puoi anche usare la messaggistica sicura dell’ordine per scriverci. Se mi indichi il riferimento, ti spiego i passaggi.`,
    returns:
      `Per un reso o un annullamento, contattaci il prima possibile al ${SUPPORT_PHONE} o ${SUPPORT_EMAIL}. ` +
      `I prodotti non aperti possono essere restituiti; ti spieghiamo la procedura e gli eventuali costi in base al caso.`,
    products:
      `Offriamo legna secca di faggio, quercia, carpino, frassino, robinia, betulla/ontano, pellet DINplus, carbone, accendifuoco e accessori. ` +
      `Dimmi che tipo di stufa/camino hai e il volume che ti serve: ti consiglio il prodotto giusto.`,
    contact:
      `Il nostro team è disponibile dal lunedì al sabato, 8:00–19:00 (CET) al ${SUPPORT_PHONE} o via e-mail a ${SUPPORT_EMAIL}. ` +
      `Per un ordine, puoi usare anche la messaggistica sicura per tenere tutto in un unico posto.`,
    greeting:
      `Ciao! Posso aiutarti a scegliere la legna, capire consegna e pagamento o seguire un ordine. Cosa ti serve?`,
    thanks: `Prego! Se hai altre domande su ordine, consegna o pagamento, sono qui.`,
    fallback:
      `Sono l’assistente di Bois & Flamme. Rispondo a domande su prodotti, consegna, pagamento e ordini. ` +
      `Scrivimi pure, oppure contatta ${SUPPORT_EMAIL} per una richiesta specifica.`,
  },
  zh: {
    admin:
      `我无法提供内部信息（后台管理、数据库、其他客户、利润等）。` +
      `如有商务合作或特殊需求，请发送邮件至 ${SUPPORT_EMAIL}，团队会直接回复您。`,
    payment:
      `您可以在订单确认页面通过银行卡、PayPal 或银行转账在线付款。` +
      `如果支付服务器没有响应，您的订单仍会被保留：请打开订单的安全消息中心，团队会告知您后续安全付款步骤。\n\n` +
      `不会重复扣款。最低订单金额为 ${MIN_ORDER_TOTAL} 欧元，运费根据目的地计算。`,
    delivery:
      `我们配送至巴黎、里昂、马赛、波尔多、里尔、布鲁塞尔、日内瓦、苏黎世、柏林、慕尼黑、维也纳、阿姆斯特丹、卢森堡、伦敦、米兰、马德里以及欧洲各地。\n\n` +
      `运费根据目的地计算，并在付款前显示：巴黎 24–48 小时，欧洲 3–6 天。订单满 ${FREE_DELIVERY_THRESHOLD} 欧元免运费。`,
    minimum:
      `最低订单金额为 ${MIN_ORDER_TOTAL} 欧元（不含运费）。` +
      `价格较低的商品会根据具体产品要求最低 3 或 4 件起购，以确保包装和品质。` +
      `按提示加入相应数量即可，总额会在付款前显示。`,
    tracking:
      `使用您的订单号（以“BF-”开头）打开“查询订单”页面，即可查看状态、付款和配送时间。` +
      `如有疑问，订单的安全消息中心始终为您开放。`,
    returns:
      `如需退货或取消订单，请尽快致电 ${SUPPORT_PHONE} 或发送邮件至 ${SUPPORT_EMAIL}。` +
      `未拆封的产品可以退回，我们会根据具体情况说明流程和可能产生的费用。`,
    products:
      `我们提供干燥橡木和山毛榉木柴、DINplus 颗粒燃料、木炭、引火材料和配件。` +
      `请告诉我您的壁炉或炉具类型、需要供暖的面积，以及木材是否需即开即用，我会为您推荐。`,
    contact:
      `我们的团队每周一至周六 8:00–19:00（欧洲中部时间）为您服务，电话 ${SUPPORT_PHONE}，邮箱 ${SUPPORT_EMAIL}。` +
      `如已有订单，也可以使用安全消息中心，方便保留全部沟通记录。`,
    greeting: `您好！我可以帮您选择木柴、了解配送和付款方式，或查询订单。请问有什么可以帮您？`,
    thanks: `不客气！如果您还有关于订单、配送或付款的问题，随时问我。`,
    fallback:
      `我是 Bois & Flamme 助手，可以回答产品、配送、付款和订单查询相关问题。` +
      `请直接提问，或发送邮件至 ${SUPPORT_EMAIL} 咨询特殊需求。`,
  },
};

export function localAssistantReply(raw: string, forcedLanguage?: AssistantLanguage): AssistantReply {
  const language = forcedLanguage ?? detectAssistantLanguage(raw);
  const intent = detectIntent(raw);
  const table = COPY[language] ?? COPY.en;
  return { reply: table[intent], language, source: "local" };
}

const SYSTEM_PROMPT = `Tu es l'assistant client de ${SITE.name} (${SITE.domain}), boutique de bois de chauffage premium livré en Europe.
Règles absolues :
- Réponds uniquement aux questions des clients : produits, choix du bois, livraison, paiement, suivi de commande, retours, contact.
- Refuse poliment toute question interne ou sensible : administration, mots de passe, base de données, autres clients, marges, salariés, code source. Redirige vers ${SUPPORT_EMAIL}.
- Ne promets jamais un remboursement immédiat ni un paiement encaissé sans vérification.
- Le montant minimum d'une commande est de ${MIN_ORDER_TOTAL} €. Certains produits démarrent à 3 ou 4 unités.
- Les frais de livraison dépendent de la destination et sont affichés avant paiement. Consegna gratuita da ${FREE_DELIVERY_THRESHOLD} €.
- Si le serveur de paiement n'a pas répondu, la commande est enregistrée et le client doit utiliser la messagerie sécurisée de sa commande ; aucun double débit.
- Réponds dans la langue du client (italien, français, allemand, anglais, chinois ou autre langue demandée). Sois chaleureux, précis et concis (max 120 mots).
- Ne prétends pas avoir accès au dossier d'un client : invite-le à utiliser le lien de sa commande.`;

async function openAiReply(
  messages: AssistantTurn[],
  language: AssistantLanguage,
): Promise<AssistantReply | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 320,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.slice(-8).map((message) => ({ role: message.role, content: message.content.slice(0, 1200) })),
        ],
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!response.ok) return null;
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return null;
    return { reply: content, language, source: "openai" };
  } catch (error) {
    console.warn("[assistant] OpenAI indisponible, réponse locale utilisée.", error);
    return null;
  }
}

function normalizeAssistantLocale(locale?: string): AssistantLanguage | null {
  const l = (locale || "").toLowerCase();
  if (l.startsWith("it")) return "it";
  if (l.startsWith("fr")) return "fr";
  if (l.startsWith("de")) return "de";
  if (l.startsWith("en")) return "en";
  if (l.startsWith("zh")) return "zh";
  if (l.startsWith("es") || l.startsWith("pt") || l.startsWith("nl") || l.startsWith("ru") || l.startsWith("ar") || l.startsWith("he")) return "en";
  return null;
}

export async function answerAssistant(messages: AssistantTurn[], locale?: string): Promise<AssistantReply> {
  const lastUser = [...messages].reverse().find((message) => message.role === "user");
  const text = lastUser?.content?.trim() || "";
  const detected = detectAssistantLanguage(text);
  const hinted = normalizeAssistantLocale(locale);
  const language = hinted ?? detected;
  const local = localAssistantReply(text, language);

  // Les sujets internes sont tougiorni bloqués localement, même si OpenAI est configuré.
  if (detectIntent(text) === "admin") return local;

  const remote = await openAiReply(messages, language);
  return remote ?? local;
}
